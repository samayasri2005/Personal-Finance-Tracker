import { useState } from "react";
import { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Stethoscope, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SMSDiagnosticsProps {
  user: User | null;
}

const SMSDiagnostics = ({ user }: SMSDiagnosticsProps) => {
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<any>(null);

  const runDiagnostics = async () => {
    if (!user) return;

    setChecking(true);
    const diagnostics: any = {
      userPreferencesTable: { exists: false, hasRecord: false, smsColumns: [] },
      externalTransactionsTable: { exists: false },
      errorLogs: [],
    };

    try {
      // Check user_preferences table structure
      try {
        const { data: columns, error: columnsError } = await supabase.rpc(
          "get_table_columns",
          {
            table_name: "user_preferences",
          },
        );

        if (columnsError) {
          // Alternative method
          const { data: testData, error: testError } = await supabase
            .from("user_preferences")
            .select("*")
            .limit(1);

          diagnostics.userPreferencesTable.exists = !testError;
          if (testError) {
            diagnostics.errorLogs.push(
              `user_preferences error: ${testError.message}`,
            );
          }
        } else {
          diagnostics.userPreferencesTable.exists = true;
        }
      } catch (err) {
        diagnostics.errorLogs.push(`Table check error: ${err}`);
      }

      // Check if user has a preferences record
      try {
        const { data: userPrefs, error: prefsError } = await supabase
          .from("user_preferences")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (prefsError) {
          diagnostics.errorLogs.push(
            `User preferences error: ${prefsError.message} (Code: ${prefsError.code})`,
          );
        } else {
          diagnostics.userPreferencesTable.hasRecord = !!userPrefs;
          if (userPrefs) {
            // Check which SMS columns exist
            const smsColumns = [
              "sms_enabled",
              "sms_auto_process",
              "sms_require_review",
              "default_sms_source_id",
            ];
            diagnostics.userPreferencesTable.smsColumns = smsColumns.filter(
              (col) => col in userPrefs,
            );
          }
        }
      } catch (err) {
        diagnostics.errorLogs.push(`User record check error: ${err}`);
      }

      // Check external_transactions table
      try {
        const { data: extData, error: extError } = await supabase
          .from("external_transactions")
          .select("*")
          .limit(1);

        diagnostics.externalTransactionsTable.exists = !extError;
        if (extError) {
          diagnostics.errorLogs.push(
            `external_transactions error: ${extError.message}`,
          );
        }
      } catch (err) {
        diagnostics.errorLogs.push(`External transactions check error: ${err}`);
      }

      // Test SMS settings save (only if SMS columns exist)
      try {
        if (diagnostics.userPreferencesTable.smsColumns.length > 0) {
          const testResult = await supabase.from("user_preferences").upsert({
            user_id: user.id,
            sms_enabled: false,
            updated_at: new Date().toISOString(),
          });

          if (testResult.error) {
            diagnostics.errorLogs.push(
              `SMS save test error: ${testResult.error.message} (Code: ${testResult.error.code})`,
            );
          } else {
            diagnostics.errorLogs.push("✅ SMS save test: SUCCESS");
          }
        } else {
          diagnostics.errorLogs.push(
            "⚠️ SMS save test: SKIPPED (columns missing)",
          );
        }
      } catch (err) {
        diagnostics.errorLogs.push(`SMS save test exception: ${err}`);
      }

      setResults(diagnostics);
      toast.success("Diagnostics completed!");
    } catch (error) {
      toast.error(`Diagnostics failed: ${error}`);
      console.error("Diagnostics error:", error);
    } finally {
      setChecking(false);
    }
  };

  const getStatusIcon = (condition: boolean) => {
    return condition ? (
      <CheckCircle className="w-4 h-4 text-green-600" />
    ) : (
      <XCircle className="w-4 h-4 text-red-600" />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Stethoscope className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            SMS Diagnostics
          </h2>
          <p className="text-gray-600">
            Debug database and configuration issues
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Database Health Check</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={runDiagnostics}
            disabled={checking || !user}
            className="w-full"
          >
            {checking ? "Running Diagnostics..." : "🔍 Run Full Diagnostics"}
          </Button>

          {results && (
            <div className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(results.userPreferencesTable.exists)}
                    <span className="font-medium">user_preferences table</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(results.userPreferencesTable.hasRecord)}
                    <span className="font-medium">Your preferences record</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(
                      results.userPreferencesTable.smsColumns.length > 0,
                    )}
                    <span className="font-medium">SMS columns</span>
                    <Badge variant="outline">
                      {results.userPreferencesTable.smsColumns.length}/4
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(results.externalTransactionsTable.exists)}
                    <span className="font-medium">
                      external_transactions table
                    </span>
                  </div>
                </div>
              </div>

              {results.userPreferencesTable.smsColumns.length > 0 && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <AlertDescription>
                    <strong>SMS columns found:</strong>{" "}
                    {results.userPreferencesTable.smsColumns.join(", ")}
                  </AlertDescription>
                </Alert>
              )}

              {results.errorLogs.length > 0 && (
                <Alert className="border-orange-200 bg-orange-50">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  <AlertDescription>
                    <strong>Issues found:</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      {results.errorLogs.map((log: string, index: number) => (
                        <li key={index} className="text-sm font-mono">
                          {log}
                        </li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {results.userPreferencesTable.smsColumns.length === 0 && (
                <Alert className="border-red-200 bg-red-50">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription>
                    <strong>🔧 Database Migration Required!</strong>
                    <br />
                    <br />
                    Your database is missing SMS columns. Run this SQL in your
                    Supabase SQL Editor:
                    <div className="mt-3 p-3 bg-gray-800 text-green-400 rounded font-mono text-xs overflow-x-auto">
                      {`-- Add SMS columns to user_preferences
DO $$
BEGIN
  -- Add sms_enabled column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences'
    AND column_name = 'sms_enabled'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sms_enabled BOOLEAN DEFAULT FALSE;
  END IF;

  -- Add sms_auto_process column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences'
    AND column_name = 'sms_auto_process'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sms_auto_process BOOLEAN DEFAULT FALSE;
  END IF;

  -- Add sms_require_review column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences'
    AND column_name = 'sms_require_review'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN sms_require_review BOOLEAN DEFAULT TRUE;
  END IF;

  -- Add default_sms_source_id column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences'
    AND column_name = 'default_sms_source_id'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN default_sms_source_id UUID REFERENCES money_sources(id) ON DELETE SET NULL;
  END IF;
END $$;`}
                    </div>
                    <br />
                    After running this SQL, click "Run Full Diagnostics" again
                    to verify.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SMSDiagnostics;
