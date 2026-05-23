import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Database,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Copy,
  ExternalLink,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface DatabaseStatusCheckerProps {
  onStatusChange?: (hasFamilyTables: boolean) => void;
}

const DatabaseStatusChecker: React.FC<DatabaseStatusCheckerProps> = ({
  onStatusChange,
}) => {
  const [checking, setChecking] = useState(false);
  const [familyTablesExist, setFamilyTablesExist] = useState<boolean | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const checkFamilyTables = async () => {
    setChecking(true);
    setError(null);

    try {
      // Try to query the fm_households table
      const { error: familyGroupsError } = await supabase
        .from("fm_households")
        .select("id")
        .limit(1);

      if (familyGroupsError) {
        console.log("Family tables check result:", familyGroupsError);
        if (
          familyGroupsError.code === "42P01" ||
          familyGroupsError.message?.includes("relation")
        ) {
          setFamilyTablesExist(false);
          onStatusChange?.(false);
        } else {
          setError(familyGroupsError.message);
        }
      } else {
        setFamilyTablesExist(true);
        onStatusChange?.(true);
      }
    } catch (err: any) {
      const errorMessage =
        err?.message || err?.toString() || "Failed to check database status";
      console.error("Error checking family tables:", errorMessage);
      console.error("Full error object:", err);
      setError(errorMessage);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkFamilyTables();
  }, []);

  const copyMigrationScript = () => {
    const migrationURL =
      window.location.origin + "/cleanup_and_recreate_family_schema_fixed.sql";
    navigator.clipboard.writeText(`
-- Family Mode Database Migration
-- Copy and run this script in your Supabase SQL editor

-- You can also download the full migration file from:
-- ${migrationURL}

-- Quick check: Run this first to see if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'fm_%';
    `);

    toast({
      title: "Migration info copied",
      description: "SQL check script copied to clipboard",
    });
  };

  if (familyTablesExist === null && !checking && !error) {
    return null; // Still loading initial check
  }

  if (familyTablesExist === true) {
    return (
      <Alert className="bg-green-50 border-green-200">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          Family Mode database tables are properly configured.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <Database className="w-5 h-5" />
          Family Mode Setup Required
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-orange-800 font-medium mb-2">
              Family Mode database tables are not set up yet.
            </p>
            <p className="text-orange-700 text-sm">
              To enable Family Mode features, you need to run the updated
              database migration script. This will create new tables with
              improved naming.
            </p>
          </div>
        </div>

        {error && (
          <Alert className="bg-red-50 border-red-200">
            <XCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              Error: {error}
            </AlertDescription>
          </Alert>
        )}

        <div className="bg-white p-4 rounded-lg border border-orange-200">
          <h4 className="font-medium text-orange-800 mb-3">
            Setup Instructions:
          </h4>
          <ol className="list-decimal list-inside space-y-2 text-sm text-orange-700">
            <li>Go to your Supabase project dashboard</li>
            <li>Navigate to the SQL Editor</li>
            <li>Copy and paste the Family Mode migration script</li>
            <li>Run the migration to create the required tables</li>
            <li>Refresh this page to activate Family Mode</li>
          </ol>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={copyMigrationScript}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            Copy Migration Info
          </Button>

          <Button
            onClick={() =>
              window.open(
                "/cleanup_and_recreate_family_schema_fixed.sql",
                "_blank",
              )
            }
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            View Migration File
          </Button>

          <Button
            onClick={checkFamilyTables}
            disabled={checking}
            size="sm"
            className="flex items-center gap-2"
          >
            <Database className="w-4 h-4" />
            {checking ? "Checking..." : "Recheck Status"}
          </Button>
        </div>

        <div className="pt-2 border-t border-orange-200">
          <p className="text-xs text-orange-600">
            <strong>Note:</strong> Family Mode features will be disabled until
            the migration is completed. All personal finance features remain
            fully functional.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default DatabaseStatusChecker;
