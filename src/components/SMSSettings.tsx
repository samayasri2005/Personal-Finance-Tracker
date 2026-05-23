import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  MessageSquare,
  Smartphone,
  AlertTriangle,
  CheckCircle,
  Settings,
  Clock,
  Bug,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SMSPendingReview from "./SMSPendingReview";
import SimpleSMSPendingReview from "./SimpleSMSPendingReview";
import SMSDebugPanel from "./SMSDebugPanel";
import SMSDiagnostics from "./SMSDiagnostics";

interface SMSSettingsProps {
  user: User | null;
}

interface UserPreferences {
  sms_enabled: boolean;
  sms_auto_process: boolean;
  sms_require_review: boolean;
  default_sms_source_id: string | null;
}

const SMSSettings = ({ user }: SMSSettingsProps) => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    sms_enabled: false,
    sms_auto_process: false,
    sms_require_review: true,
    default_sms_source_id: null,
  });
  const [moneySources, setMoneySources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserPreferences();
      fetchMoneySources();
    }
  }, [user]);

  const fetchUserPreferences = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("user_preferences")
        .select(
          "sms_enabled, sms_auto_process, sms_require_review, default_sms_source_id",
        )
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching preferences:", {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint,
        });
        toast.error(`Failed to fetch SMS settings: ${error.message}`);
        return;
      }

      // Set preferences with defaults (data might be null if no record exists)
      setPreferences({
        sms_enabled: data?.sms_enabled || false,
        sms_auto_process: data?.sms_auto_process || false,
        sms_require_review: data?.sms_require_review !== false, // Default to true
        default_sms_source_id: data?.default_sms_source_id || null,
      });
    } catch (error) {
      console.error("Unexpected error fetching preferences:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error("Failed to load SMS settings");
    } finally {
      setLoading(false);
    }
  };

  const fetchMoneySources = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("money_sources")
        .select("id, name, type")
        .eq("user_id", user.id)
        .order("name");

      if (error) {
        const errorMessage = error?.message || "Unknown error";
        console.error("Error fetching money sources:", {
          message: errorMessage,
          code: error?.code || "NO_CODE",
          fullError: error,
        });
        toast.error(`Failed to fetch money sources: ${errorMessage}`);
        return;
      }

      setMoneySources(data || []);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error fetching money sources:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
      });
      toast.error(`Unexpected error fetching money sources: ${errorMessage}`);
    }
  };

  const savePreferences = async () => {
    if (!user) return;

    setSaving(true);
    try {
      console.log("Attempting to save preferences:", preferences);

      // Try to save with all SMS columns
      const result = await supabase.from("user_preferences").upsert({
        user_id: user.id,
        sms_enabled: preferences.sms_enabled,
        sms_auto_process: preferences.sms_auto_process,
        sms_require_review: preferences.sms_require_review,
        default_sms_source_id: preferences.default_sms_source_id,
        updated_at: new Date().toISOString(),
      });

      console.log("Upsert result:", result);
      const { error } = result;

      if (error) {
        // Extract error information more carefully
        const errorMessage = error?.message || "Unknown error";
        const errorCode = error?.code || "NO_CODE";
        const errorDetails = error?.details || "No details";
        const errorHint = error?.hint || "No hint";

        // Log with better formatting
        console.error("Error saving preferences - detailed:", {
          message: errorMessage,
          code: errorCode,
          details: errorDetails,
          hint: errorHint,
          fullError: error,
        });

        // Show the actual error message to user instead of [object Object]
        console.error(
          `Error saving preferences - detailed: ${errorMessage} (Code: ${errorCode})`,
        );

        // Check if it's a column doesn't exist error
        if (
          errorCode === "42703" ||
          errorMessage.includes("column") ||
          errorMessage.includes("does not exist") ||
          errorMessage.includes("relation") ||
          errorMessage.includes("table")
        ) {
          toast.error("🔧 Database Migration Required!", {
            description:
              "SMS columns missing from user_preferences table. Go to Diagnostics tab for help.",
            duration: 8000,
          });

          // Try to create a basic user_preferences record without SMS columns
          try {
            console.log(
              "Attempting to create basic user preferences record...",
            );
            const { error: fallbackError } = await supabase
              .from("user_preferences")
              .upsert({
                user_id: user.id,
                updated_at: new Date().toISOString(),
              });

            if (!fallbackError) {
              console.log("Basic user preferences record created successfully");
              toast.info(
                "Basic user record created. Please run the SMS migration to continue.",
                {
                  duration: 5000,
                },
              );
            }
          } catch (fallbackErr) {
            console.log("Fallback also failed:", fallbackErr);
          }
        } else {
          toast.error(`❌ Failed to save SMS settings: ${errorMessage}`, {
            description: "Check browser console for details",
            duration: 5000,
          });
        }
        return;
      }

      toast.success("SMS settings saved successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.error("Unexpected error saving preferences:", {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
        type: typeof error,
        constructor: error?.constructor?.name,
      });

      // Show clearer error message - not [object Object]
      console.error(`Error saving preferences - detailed: ${errorMessage}`);
      toast.error(`❌ SMS Settings Error: ${errorMessage}`, {
        description: "Check the Diagnostics tab for database migration help",
        duration: 8000,
      });
    } finally {
      setSaving(false);
    }
  };

  const updatePreference = (
    key: keyof UserPreferences,
    value: boolean | string | null,
  ) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="h-16 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-100 rounded-lg">
          <MessageSquare className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            SMS Integration
          </h2>
          <p className="text-gray-600">
            Automatically process bank SMS for transactions
          </p>
        </div>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Pending Review
          </TabsTrigger>
          <TabsTrigger value="debug" className="flex items-center gap-2">
            <Bug className="w-4 h-4" />
            Debug Panel
          </TabsTrigger>
          <TabsTrigger
            value="android-setup"
            className="flex items-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            Android Setup
          </TabsTrigger>
          <TabsTrigger value="diagnostics" className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Diagnostics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-6">
          {/* Status Alert */}
          <Alert
            className={
              preferences.sms_enabled
                ? "border-green-200 bg-green-50"
                : "border-yellow-200 bg-yellow-50"
            }
          >
            <div className="flex items-center gap-2">
              {preferences.sms_enabled ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
              )}
              <AlertDescription>
                {preferences.sms_enabled
                  ? "SMS integration is enabled. Your Android app can send SMS data for processing."
                  : "SMS integration is disabled. Enable it to automatically process bank SMS messages."}
              </AlertDescription>
            </div>
          </Alert>

          {/* Main Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                SMS Processing Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Enable SMS Integration */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label
                    htmlFor="sms-enabled"
                    className="text-base font-medium"
                  >
                    Enable SMS Integration
                  </Label>
                  <p className="text-sm text-gray-600">
                    Allow processing of SMS messages from your Android app
                  </p>
                </div>
                <Switch
                  id="sms-enabled"
                  checked={preferences.sms_enabled}
                  onCheckedChange={(checked) =>
                    updatePreference("sms_enabled", checked)
                  }
                />
              </div>

              <Separator />

              {/* Auto Processing */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label
                    htmlFor="auto-process"
                    className="text-base font-medium"
                  >
                    Auto-process Transactions
                    {!preferences.sms_enabled && (
                      <Badge variant="secondary" className="ml-2">
                        Disabled
                      </Badge>
                    )}
                  </Label>
                  <p className="text-sm text-gray-600">
                    Automatically add parsed transactions to your expenses
                  </p>
                </div>
                <Switch
                  id="auto-process"
                  checked={preferences.sms_auto_process}
                  onCheckedChange={(checked) =>
                    updatePreference("sms_auto_process", checked)
                  }
                  disabled={!preferences.sms_enabled}
                />
              </div>

              {/* Require Review */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label
                    htmlFor="require-review"
                    className="text-base font-medium"
                  >
                    Require Manual Review
                    {!preferences.sms_enabled && (
                      <Badge variant="secondary" className="ml-2">
                        Disabled
                      </Badge>
                    )}
                  </Label>
                  <p className="text-sm text-gray-600">
                    {preferences.sms_auto_process
                      ? "Review transactions before automatically adding them"
                      : "All transactions will require manual review (recommended)"}
                  </p>
                </div>
                <Switch
                  id="require-review"
                  checked={preferences.sms_require_review}
                  onCheckedChange={(checked) =>
                    updatePreference("sms_require_review", checked)
                  }
                  disabled={!preferences.sms_enabled}
                />
              </div>

              <Separator />

              {/* Default Source Selection */}
              <div className="space-y-3">
                <Label
                  htmlFor="default-source"
                  className="text-base font-medium"
                >
                  Default Bank/Source for SMS Transactions
                  {!preferences.sms_enabled && (
                    <Badge variant="secondary" className="ml-2">
                      Disabled
                    </Badge>
                  )}
                </Label>
                <p className="text-sm text-gray-600">
                  Choose which money source will be used for SMS transactions by
                  default
                </p>
                <Select
                  value={preferences.default_sms_source_id || "none"}
                  onValueChange={(value) =>
                    updatePreference(
                      "default_sms_source_id",
                      value === "none" ? null : value,
                    )
                  }
                  disabled={!preferences.sms_enabled}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select default source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No default source</SelectItem>
                    {moneySources.map((source) => (
                      <SelectItem key={source.id} value={source.id}>
                        {source.name} ({source.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Save Button */}
              <div className="flex justify-end">
                <Button
                  onClick={savePreferences}
                  disabled={saving}
                  className="flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Settings"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                    1
                  </div>
                  <div>
                    <p className="font-medium">Android App Integration</p>
                    <p className="text-sm text-gray-600">
                      Your Android app sends bank SMS messages to our processing
                      endpoint
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                    2
                  </div>
                  <div>
                    <p className="font-medium">Smart Parsing</p>
                    <p className="text-sm text-gray-600">
                      We extract transaction amount, type (credit/debit), and
                      category from the SMS
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                    3
                  </div>
                  <div>
                    <p className="font-medium">Automatic Processing</p>
                    <p className="text-sm text-gray-600">
                      Based on your settings, transactions are either auto-added
                      or queued for review
                    </p>
                  </div>
                </div>
              </div>

              <Alert>
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>
                  <strong>Note:</strong> SMS parsing works best with standard
                  bank notification formats. Complex or unusual message formats
                  may require manual review.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-6">
          <SimpleSMSPendingReview user={user} />
        </TabsContent>

        <TabsContent value="debug" className="space-y-6">
          <SMSDebugPanel user={user} />
        </TabsContent>

        <TabsContent value="android-setup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                Android App Connection Guide
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className="border-blue-200 bg-blue-50">
                <AlertTriangle className="w-4 h-4 text-blue-600" />
                <AlertDescription>
                  <strong>Your User ID:</strong> {user?.id || "Not logged in"}
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Step 1: Configure Your Android App
                  </h3>
                  <div className="bg-gray-50 p-3 rounded-lg font-mono text-sm">
                    <p>
                      <strong>Server URL:</strong>
                    </p>
                    <p className="text-blue-600 break-all">
                      {import.meta.env.VITE_SUPABASE_URL}
                      /functions/v1/process-sms-improved
                    </p>
                    <br />
                    <p>
                      <strong>User ID:</strong>
                    </p>
                    <p className="text-green-600 break-all">
                      {user?.id || "Please log in to see your User ID"}
                    </p>
                    <br />
                    <p>
                      <strong>Authorization Header:</strong>
                    </p>
                    <p className="text-purple-600">
                      Bearer {import.meta.env.VITE_SUPABASE_ANON_KEY}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Step 2: Required JSON Format
                  </h3>
                  <div className="bg-gray-50 p-3 rounded-lg font-mono text-sm">
                    <pre>{`{
  "user_id": "${user?.id || "YOUR_USER_ID"}",
  "message_text": "Full SMS content here",
  "received_at": "2024-01-15T10:30:00Z",
  "source": "SMS"
}`}</pre>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Step 3: Security & Privacy
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                    <li>
                      Your User ID is unique to your account - never share it
                    </li>
                    <li>
                      Only SMS messages sent with your User ID will appear in
                      your account
                    </li>
                    <li>
                      The Android app should request SMS permission from the
                      user
                    </li>
                    <li>Only bank/payment related SMS should be processed</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Step 4: Test the Connection
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    After configuring your Android app, test it by:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                    <li>Sending a test SMS from your Android app</li>
                    <li>
                      Checking the "Debug Panel" tab for received SMS logs
                    </li>
                    <li>
                      Verifying transactions appear in "Pending Review" tab
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="diagnostics" className="space-y-6">
          <SMSDiagnostics user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SMSSettings;
