import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Database, ExternalLink, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FamilySetupAlert: React.FC = () => {
  const { toast } = useToast();

  const copyMigrationInstructions = () => {
    const instructions = `
# Family Mode Database Setup

## Step 1: Download Migration Script
Download the file: cleanup_and_recreate_family_schema_fixed.sql

## Step 2: Run in Supabase
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Create a new query
4. Copy and paste the entire migration script
5. Run the migration

## Step 3: Verify Setup
Run this query to verify tables were created:

SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'fm_%';

You should see tables like: fm_households, fm_members, fm_budgets, fm_goals, etc.

## Step 4: Refresh the Page
After running the migration, refresh this page to enable Family Mode.
    `.trim();

    navigator.clipboard.writeText(instructions);
    toast({
      title: "Instructions Copied",
      description: "Setup instructions copied to clipboard",
    });
  };

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <AlertTriangle className="w-5 h-5" />
          Family Mode Setup Required
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-orange-200 bg-orange-100">
          <Database className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Database tables are missing.</strong> Family Mode requires
            specific database tables to be created first.
          </AlertDescription>
        </Alert>

        <div className="bg-white p-4 rounded-lg border border-orange-200">
          <h4 className="font-medium text-orange-800 mb-3">Quick Setup:</h4>
          <ol className="text-sm text-orange-700 space-y-2 list-decimal list-inside">
            <li>
              Download the migration script:{" "}
              <code className="bg-orange-100 px-1 rounded">
                cleanup_and_recreate_family_schema_fixed.sql
              </code>
            </li>
            <li>Go to your Supabase project → SQL Editor</li>
            <li>Copy and paste the entire script</li>
            <li>Run the migration</li>
            <li>Refresh this page</li>
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() =>
              window.open(
                "/cleanup_and_recreate_family_schema_fixed.sql",
                "_blank",
              )
            }
            className="flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Download Migration Script
          </Button>

          <Button
            onClick={copyMigrationInstructions}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            Copy Instructions
          </Button>

          <Button
            onClick={() =>
              window.open(
                "https://supabase.com/docs/guides/database/overview",
                "_blank",
              )
            }
            variant="outline"
            className="flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Supabase Docs
          </Button>
        </div>

        <div className="text-xs text-orange-600 bg-orange-100 p-3 rounded">
          <strong>Note:</strong> This migration will clean up any existing
          family tables and create new ones with improved naming (fm_ prefix).
          Your personal finance data will not be affected.
        </div>
      </CardContent>
    </Card>
  );
};

export default FamilySetupAlert;
