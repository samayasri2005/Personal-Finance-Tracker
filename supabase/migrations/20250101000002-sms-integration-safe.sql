-- Safe SMS Integration Migration
-- This migration checks if columns exist before adding them

-- Create SMS logs table if it doesn't exist
CREATE TABLE IF NOT EXISTS sms_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  message_text TEXT NOT NULL,
  received_at TIMESTAMP WITH TIME ZONE NOT NULL,
  source TEXT DEFAULT 'SMS',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed BOOLEAN DEFAULT FALSE,
  parsing_error TEXT NULL,
  parsed_data JSONB NULL
);

-- Create SMS transactions table if it doesn't exist
CREATE TABLE IF NOT EXISTS sms_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  sms_log_id UUID REFERENCES sms_logs(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('credit', 'debit')),
  description TEXT NOT NULL,
  parsed_category TEXT NULL,
  parsed_source TEXT NULL,
  confidence_score DECIMAL(3,2) DEFAULT 0.0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'auto_added')),
  reviewed_at TIMESTAMP WITH TIME ZONE NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expense_id UUID NULL, -- Links to expenses table when auto-added
  rejection_reason TEXT NULL
);

-- Safely add SMS columns to user_preferences if they don't exist
DO $$ 
BEGIN
  -- Add sms_auto_process column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' 
    AND column_name = 'sms_auto_process'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sms_auto_process BOOLEAN DEFAULT FALSE;
  END IF;

  -- Add sms_require_review column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' 
    AND column_name = 'sms_require_review'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sms_require_review BOOLEAN DEFAULT TRUE;
  END IF;

  -- Add sms_enabled column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_preferences' 
    AND column_name = 'sms_enabled'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sms_enabled BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_sms_logs_user_id ON sms_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_sms_logs_created_at ON sms_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_sms_logs_processed ON sms_logs(processed);
CREATE INDEX IF NOT EXISTS idx_sms_transactions_user_id ON sms_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_sms_transactions_status ON sms_transactions(status);
CREATE INDEX IF NOT EXISTS idx_sms_transactions_created_at ON sms_transactions(created_at);

-- Enable RLS if not already enabled
ALTER TABLE sms_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sms_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies if they don't exist
DO $$ 
BEGIN
  -- Check if policy exists for sms_logs
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'sms_logs' 
    AND policyname = 'Users can only see their own SMS logs'
  ) THEN
    CREATE POLICY "Users can only see their own SMS logs" ON sms_logs
      FOR ALL USING (auth.uid() = user_id);
  END IF;

  -- Check if policy exists for sms_transactions
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'sms_transactions' 
    AND policyname = 'Users can only see their own SMS transactions'
  ) THEN
    CREATE POLICY "Users can only see their own SMS transactions" ON sms_transactions
      FOR ALL USING (auth.uid() = user_id);
  END IF;
END $$;
