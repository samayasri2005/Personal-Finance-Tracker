
-- Add missing columns to loans table
ALTER TABLE public.loans 
ADD COLUMN IF NOT EXISTS down_payment numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS emi_type text DEFAULT 'reducing_interest';
