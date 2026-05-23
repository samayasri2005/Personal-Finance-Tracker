
-- Add columns to loans table for better EMI calculation tracking
ALTER TABLE loans ADD COLUMN IF NOT EXISTS total_payable_amount numeric DEFAULT 0;
ALTER TABLE loans ADD COLUMN IF NOT EXISTS total_interest_amount numeric DEFAULT 0;
ALTER TABLE loans ADD COLUMN IF NOT EXISTS remaining_principal numeric DEFAULT 0;
ALTER TABLE loans ADD COLUMN IF NOT EXISTS last_payment_date date;

-- Update loan_transactions table to support different payment types
ALTER TABLE loan_transactions ADD COLUMN IF NOT EXISTS remaining_balance numeric DEFAULT 0;
ALTER TABLE loan_transactions ADD COLUMN IF NOT EXISTS recalculated_emi numeric;
ALTER TABLE loan_transactions ADD COLUMN IF NOT EXISTS updated_tenure integer;

-- Create function to calculate EMI using reducing balance method
CREATE OR REPLACE FUNCTION calculate_reducing_balance_emi(
  principal_amount numeric,
  annual_interest_rate numeric,
  tenure_months integer
) RETURNS numeric
LANGUAGE plpgsql
AS $$
DECLARE
  monthly_rate numeric;
  emi_amount numeric;
BEGIN
  -- Handle zero interest rate case
  IF annual_interest_rate = 0 THEN
    RETURN principal_amount / tenure_months;
  END IF;
  
  -- Convert annual rate to monthly rate
  monthly_rate := annual_interest_rate / (12 * 100);
  
  -- EMI formula: [P × R × (1+R)^N] / [(1+R)^N – 1]
  emi_amount := (principal_amount * monthly_rate * POWER(1 + monthly_rate, tenure_months)) / 
                (POWER(1 + monthly_rate, tenure_months) - 1);
  
  RETURN ROUND(emi_amount, 2);
END;
$$;

-- Create function to calculate total interest for reducing balance method
CREATE OR REPLACE FUNCTION calculate_total_interest(
  principal_amount numeric,
  emi_amount numeric,
  tenure_months integer
) RETURNS numeric
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN ROUND((emi_amount * tenure_months) - principal_amount, 2);
END;
$$;

-- Create function to recalculate loan after prepayment
CREATE OR REPLACE FUNCTION recalculate_loan_after_prepayment(
  loan_id_param uuid,
  prepayment_amount numeric,
  recalculation_type text DEFAULT 'reduce_tenure' -- 'reduce_tenure' or 'reduce_emi'
) RETURNS TABLE (
  new_emi numeric,
  new_tenure integer,
  new_total_interest numeric
)
LANGUAGE plpgsql
AS $$
DECLARE
  loan_record record;
  remaining_principal numeric;
  paid_emis integer;
  remaining_months integer;
  monthly_rate numeric;
  new_emi_amount numeric;
  new_tenure_months integer;
BEGIN
  -- Get loan details
  SELECT * INTO loan_record FROM loans WHERE id = loan_id_param;
  
  -- Calculate remaining principal
  SELECT 
    loan_record.principal_amount - COALESCE(SUM(principal_paid), 0) - prepayment_amount,
    COUNT(CASE WHEN type = 'emi' THEN 1 END)
  INTO remaining_principal, paid_emis
  FROM loan_transactions 
  WHERE loan_id = loan_id_param;
  
  remaining_months := loan_record.tenure_months - paid_emis;
  monthly_rate := loan_record.interest_rate / (12 * 100);
  
  -- Recalculate based on type
  IF recalculation_type = 'reduce_emi' THEN
    -- Keep same tenure, reduce EMI
    new_tenure_months := remaining_months;
    new_emi_amount := calculate_reducing_balance_emi(remaining_principal, loan_record.interest_rate, remaining_months);
  ELSE
    -- Keep same EMI, reduce tenure
    new_emi_amount := loan_record.emi_amount;
    -- Calculate new tenure with existing EMI
    IF monthly_rate > 0 THEN
      new_tenure_months := CEIL(LOG(1 + (remaining_principal * monthly_rate / new_emi_amount)) / LOG(1 + monthly_rate));
    ELSE
      new_tenure_months := CEIL(remaining_principal / new_emi_amount);
    END IF;
  END IF;
  
  RETURN QUERY SELECT 
    new_emi_amount,
    new_tenure_months,
    calculate_total_interest(remaining_principal, new_emi_amount, new_tenure_months);
END;
$$;

-- Update existing loans to use reducing balance calculation
UPDATE loans 
SET 
  emi_amount = calculate_reducing_balance_emi(principal_amount, interest_rate, tenure_months),
  total_payable_amount = calculate_reducing_balance_emi(principal_amount, interest_rate, tenure_months) * tenure_months,
  total_interest_amount = (calculate_reducing_balance_emi(principal_amount, interest_rate, tenure_months) * tenure_months) - principal_amount,
  remaining_principal = principal_amount
WHERE status = 'active';
