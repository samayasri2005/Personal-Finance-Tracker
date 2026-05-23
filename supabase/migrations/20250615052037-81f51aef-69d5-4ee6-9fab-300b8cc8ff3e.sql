
-- First, let's check if there are any unique constraints or indexes on the lending_transactions table
-- and add proper RLS policies if they're missing

-- Enable RLS on lending_transactions table if not already enabled
ALTER TABLE public.lending_transactions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to recreate them properly
DROP POLICY IF EXISTS "Users can view their own lending transactions" ON public.lending_transactions;
DROP POLICY IF EXISTS "Users can create their own lending transactions" ON public.lending_transactions;
DROP POLICY IF EXISTS "Users can update their own lending transactions" ON public.lending_transactions;
DROP POLICY IF EXISTS "Users can delete their own lending transactions" ON public.lending_transactions;

-- Create proper RLS policies for lending_transactions
CREATE POLICY "Users can view their own lending transactions" 
  ON public.lending_transactions 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own lending transactions" 
  ON public.lending_transactions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lending transactions" 
  ON public.lending_transactions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own lending transactions" 
  ON public.lending_transactions 
  FOR DELETE 
  USING (auth.uid() = user_id);
