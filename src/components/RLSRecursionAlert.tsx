import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Database,
  ExternalLink,
  Copy,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RLSRecursionAlert: React.FC = () => {
  const { toast } = useToast();

  const copyFixInstructions = () => {
    const instructions = `
# URGENT: Fix RLS Recursion Error

## Problem Detected
Your database has infinite recursion in Row Level Security (RLS) policies.
Error Code: 42P17 - "infinite recursion detected in policy for relation fm_members"

## Solution: Run the FIXED Migration Script

### Step 1: Download the FIXED Script
File: cleanup_and_recreate_family_schema_fixed.sql

### Step 2: Run in Supabase SQL Editor
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Create a new query
4. Copy and paste the ENTIRE fixed migration script
5. Run the migration (this will fix the recursion)

### Step 3: Verify Fix
After running the script, refresh this page.
The recursion error should be resolved.

## Why This Happened
The original migration script had circular references in RLS policies.
The fixed script uses simplified policies without recursion.

## This Will Fix
- Remove infinite recursion in policies
- Enable family mode functionality
- Resolve the 42P17 error
- Allow proper table access
    `.trim();

    navigator.clipboard.writeText(instructions);
    toast({
      title: "Fix Instructions Copied",
      description: "RLS recursion fix instructions copied to clipboard",
    });
  };

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-800">
          <AlertTriangle className="w-5 h-5" />
          URGENT: Database RLS Recursion Error
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-red-300 bg-red-100">
          <Database className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>Error Code 42P17:</strong> Infinite recursion detected in
            database policies. This prevents family mode from working properly.
          </AlertDescription>
        </Alert>

        <div className="bg-white p-4 rounded-lg border border-red-200">
          <h4 className="font-medium text-red-800 mb-3 flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Quick Fix Required:
          </h4>
          <ol className="text-sm text-red-700 space-y-2 list-decimal list-inside">
            <li>
              <strong>Download:</strong>{" "}
              <code className="bg-red-100 px-1 rounded">
                cleanup_and_recreate_family_schema_fixed.sql
              </code>
            </li>
            <li>
              <strong>Go to:</strong> Supabase project → SQL Editor
            </li>
            <li>
              <strong>Run:</strong> The entire fixed migration script
            </li>
            <li>
              <strong>Refresh:</strong> This page after migration completes
            </li>
          </ol>
        </div>

        <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
          <h5 className="font-medium text-yellow-800 mb-2">What went wrong?</h5>
          <p className="text-sm text-yellow-700">
            The original migration script created circular references in
            database policies. The fixed version uses simplified policies
            without recursion.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() =>
              window.open(
                "/cleanup_and_recreate_family_schema_fixed.sql",
                "_blank",
              )
            }
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
          >
            <ExternalLink className="w-4 h-4" />
            Download FIXED Migration
          </Button>

          <Button
            onClick={copyFixInstructions}
            variant="outline"
            className="flex items-center gap-2 border-red-300 text-red-700 hover:bg-red-50"
          >
            <Copy className="w-4 h-4" />
            Copy Fix Instructions
          </Button>
        </div>

        <div className="text-xs text-red-600 bg-red-100 p-3 rounded">
          <strong>Important:</strong> You must use the FIXED migration script.
          The original script has known RLS recursion issues. The fixed version
          resolves these problems and enables family mode functionality.
        </div>
      </CardContent>
    </Card>
  );
};

export default RLSRecursionAlert;
