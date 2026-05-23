
-- Create a completely new lending transactions table with proper structure
DROP TABLE IF EXISTS public.money_circle_transactions CASCADE;

CREATE TABLE public.money_circle_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  person_name TEXT NOT NULL,
  amount NUMERIC NOT NULL CHECK (amount > 0),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('lent', 'borrowed')),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'settled')),
  notes TEXT,
  settled_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_money_circle_user_id ON public.money_circle_transactions(user_id);
CREATE INDEX idx_money_circle_status ON public.money_circle_transactions(status);
CREATE INDEX idx_money_circle_type ON public.money_circle_transactions(transaction_type);

-- Enable RLS
ALTER TABLE public.money_circle_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own money circle transactions" 
  ON public.money_circle_transactions 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own money circle transactions" 
  ON public.money_circle_transactions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own money circle transactions" 
  ON public.money_circle_transactions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own money circle transactions" 
  ON public.money_circle_transactions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_money_circle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update the timestamp
CREATE TRIGGER trigger_update_money_circle_updated_at
  BEFORE UPDATE ON public.money_circle_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_money_circle_updated_at();
