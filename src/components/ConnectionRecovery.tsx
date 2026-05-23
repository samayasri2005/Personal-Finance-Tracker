import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  RefreshCw,
  Wifi,
  WifiOff,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import {
  checkSupabaseConnection,
  attemptReconnection,
} from "@/utils/supabaseUtils";

interface ConnectionRecoveryProps {
  onRecoverySuccess?: () => void;
  onRecoveryFailed?: (error: any) => void;
}

const ConnectionRecovery: React.FC<ConnectionRecoveryProps> = ({
  onRecoverySuccess,
  onRecoveryFailed,
}) => {
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStatus, setRecoveryStatus] = useState<
    "idle" | "testing" | "success" | "failed"
  >("idle");
  const [lastAttempt, setLastAttempt] = useState<Date | null>(null);

  const runConnectionTest = async () => {
    setRecoveryStatus("testing");

    try {
      const isConnected = await checkSupabaseConnection();

      if (isConnected) {
        setRecoveryStatus("success");
        onRecoverySuccess?.();
      } else {
        setRecoveryStatus("failed");
      }
    } catch (error) {
      setRecoveryStatus("failed");
      onRecoveryFailed?.(error);
    }

    setLastAttempt(new Date());
  };

  const attemptFullRecovery = async () => {
    setIsRecovering(true);
    setRecoveryStatus("testing");

    try {
      const success = await attemptReconnection(
        () => {
          setRecoveryStatus("success");
          onRecoverySuccess?.();
        },
        (error) => {
          setRecoveryStatus("failed");
          onRecoveryFailed?.(error);
        },
      );

      if (!success) {
        setRecoveryStatus("failed");
      }
    } catch (error) {
      setRecoveryStatus("failed");
      onRecoveryFailed?.(error);
    } finally {
      setIsRecovering(false);
      setLastAttempt(new Date());
    }
  };

  const getStatusIcon = () => {
    switch (recoveryStatus) {
      case "testing":
        return <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />;
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "failed":
        return <WifiOff className="h-5 w-5 text-red-600" />;
      default:
        return <Wifi className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusMessage = () => {
    switch (recoveryStatus) {
      case "testing":
        return "Testing connection...";
      case "success":
        return "Connection restored successfully!";
      case "failed":
        return "Connection is still experiencing issues";
      default:
        return "Check your database connection";
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Connection Recovery
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert
          className={`${
            recoveryStatus === "success"
              ? "border-green-200 bg-green-50"
              : recoveryStatus === "failed"
                ? "border-red-200 bg-red-50"
                : "border-blue-200 bg-blue-50"
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription
            className={
              recoveryStatus === "success"
                ? "text-green-800"
                : recoveryStatus === "failed"
                  ? "text-red-800"
                  : "text-blue-800"
            }
          >
            {getStatusMessage()}
            {lastAttempt && (
              <div className="text-xs mt-1 opacity-75">
                Last attempt: {lastAttempt.toLocaleTimeString()}
              </div>
            )}
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <Button
            onClick={runConnectionTest}
            disabled={recoveryStatus === "testing" || isRecovering}
            variant="outline"
            className="w-full"
          >
            {recoveryStatus === "testing" ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Testing Connection...
              </>
            ) : (
              <>
                <Wifi className="h-4 w-4 mr-2" />
                Test Connection
              </>
            )}
          </Button>

          <Button
            onClick={attemptFullRecovery}
            disabled={recoveryStatus === "testing" || isRecovering}
            className="w-full"
          >
            {isRecovering ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Attempting Recovery...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Attempt Full Recovery
              </>
            )}
          </Button>
        </div>

        <div className="text-xs text-gray-500 space-y-1">
          <p>
            <strong>Quick fixes to try:</strong>
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>Check your internet connection</li>
            <li>Refresh the page (Ctrl+F5 / Cmd+R)</li>
            <li>Clear browser cache and cookies</li>
            <li>Try switching to a different network</li>
            <li>Disable VPN if you're using one</li>
          </ul>
        </div>

        {recoveryStatus === "success" && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription className="text-green-800">
              <strong>Connection restored!</strong> You can now continue using
              the application normally.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default ConnectionRecovery;
