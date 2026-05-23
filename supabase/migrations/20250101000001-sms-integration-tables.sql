-- SMS Integration Tables

-- SMS logs to store raw incoming SMS messages
CREATE TABLE sms_logs (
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

-- SMS transaction parsing results and pending transactions
CREATE TABLE sms_transactions (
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

-- Update user_preferences to include SMS settings
ALTER TABLE user_preferences 
ADD COLUMN sms_auto_process BOOLEAN DEFAULT FALSE,
ADD COLUMN sms_require_review BOOLEAN DEFAULT TRUE,
ADD COLUMN sms_enabled BOOLEAN DEFAULT FALSE;

-- Create indexes for performance
CREATE INDEX idx_sms_logs_user_id ON sms_logs(user_id);
CREATE INDEX idx_sms_logs_created_at ON sms_logs(created_at);
CREATE INDEX idx_sms_logs_processed ON sms_logs(processed);
CREATE INDEX idx_sms_transactions_user_id ON sms_transactions(user_id);
CREATE INDEX idx_sms_transactions_status ON sms_transactions(status);
CREATE INDEX idx_sms_transactions_created_at ON sms_transactions(created_at);

-- Enable RLS
ALTER TABLE sms_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sms_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sms_logs
CREATE POLICY "Users can only see their own SMS logs" ON sms_logs
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for sms_transactions  
CREATE POLICY "Users can only see their own SMS transactions" ON sms_transactions
  FOR ALL USING (auth.uid() = user_id);
