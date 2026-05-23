
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { amount, description, type, category_id, user_id } = await req.json()

    // Validate required fields
    if (!amount || !description || !type || !user_id) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: amount, description, type, user_id' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Validate type
    if (!['credit', 'debit'].includes(type)) {
      return new Response(
        JSON.stringify({ error: 'Type must be either "credit" or "debit"' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Insert the expense directly
    const { data: expense, error: expenseError } = await supabaseClient
      .from('expenses')
      .insert({
        user_id,
        amount: parseFloat(amount),
        description,
        type,
        category_id: category_id || null,
        tags: [],
        is_recurring: false
      })
      .select()
      .single()

    if (expenseError) {
      console.error('Error creating expense:', expenseError)
      return new Response(
        JSON.stringify({ error: 'Failed to create expense' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Update user balance
    const adjustment = type === 'credit' ? parseFloat(amount) : -parseFloat(amount)
    
    const { data: currentBalance, error: balanceError } = await supabaseClient
      .from('user_balance')
      .select('current_balance')
      .eq('user_id', user_id)
      .single()

    if (balanceError && balanceError.code !== 'PGRST116') {
      console.error('Error fetching balance:', balanceError)
    }

    if (currentBalance) {
      // Update existing balance
      const newBalance = parseFloat(currentBalance.current_balance) + adjustment
      
      const { error: updateError } = await supabaseClient
        .from('user_balance')
        .update({ 
          current_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user_id)

      if (updateError) {
        console.error('Error updating balance:', updateError)
      }
    } else {
      // Create initial balance
      const { error: createError } = await supabaseClient
        .from('user_balance')
        .insert({
          user_id,
          current_balance: adjustment,
          initial_balance: 0
        })

      if (createError) {
        console.error('Error creating balance:', createError)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Transaction added successfully',
        expense 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
