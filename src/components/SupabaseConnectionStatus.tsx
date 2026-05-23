import React, { useState, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  checkSupabaseConnection,
  attemptReconnection,
} from "@/utils/supabaseUtils";

interface SupabaseConnectionStatusProps {
  onConnectionChange?: (isConnected: boolean) => void;
}

const SupabaseConnectionStatus: React.FC<SupabaseConnectionStatusProps> = ({
  onConnectionChange,
}) => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [showStatus, setShowStatus] = useState(false);

  const checkConnection = async () => {
    try {
      const connected = await checkSupabaseConnection();
      setIsConnected(connected);
      setLastChecked(new Date());
      onConnectionChange?.(connected);

      // Show status for a few seconds if there's an issue
      if (!connected) {
        setShowStatus(true);
      } else if (showStatus) {
        // Hide status after successful reconnection
        setTimeout(() => setShowStatus(false), 3000);
      }
    } catch (error) {
      setIsConnected(false);
      setLastChecked(new Date());
      onConnectionChange?.(false);
      setShowStatus(true);
    }
  };

  const handleReconnect = async () => {
    setIsReconnecting(true);

    const success = await attemptReconnection(
      () => {
        setIsConnected(true);
        setLastChecked(new Date());
        onConnectionChange?.(true);
        setTimeout(() => setShowStatus(false), 2000);
      },
      () => {
        setIsConnected(false);
        setLastChecked(new Date());
        onConnectionChange?.(false);
      },
    );

    setIsReconnecting(false);
  };

  // Initial connection check
  useEffect(() => {
    checkConnection();
  }, []);

  // Periodic connection check (every 30 seconds)
  useEffect(() => {
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      console.log(
        "🌐 Network came back online, checking Supabase connection...",
      );
      setTimeout(checkConnection, 1000);
    };

    const handleOffline = () => {
      console.log("🌐 Network went offline");
      setIsConnected(false);
      setShowStatus(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Don't show anything if connection is good and we haven't had issues
  if (isConnected === true && !showStatus) {
    return null;
  }

  // Don't render until we've done the initial check
  if (isConnected === null) {
    return null;
  }

  return (
    <Alert
      className={`mb-4 ${
        isConnected === false
          ? "border-red-200 bg-red-50"
          : "border-green-200 bg-green-50"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isConnected === false ? (
            <WifiOff className="h-4 w-4 text-red-600" />
          ) : (
            <CheckCircle className="h-4 w-4 text-green-600" />
          )}

          <AlertDescription
            className={
              isConnected === false ? "text-red-800" : "text-green-800"
            }
          >
            {isConnected === false ? (
              <>
                <strong>Connection Issue:</strong> Unable to connect to the
                database. Some features may not work properly.
              </>
            ) : (
              <>
                <strong>Connection Restored:</strong> Database connection is
                working normally.
              </>
            )}

            {lastChecked && (
              <div className="text-xs mt-1 opacity-75">
                Last checked: {lastChecked.toLocaleTimeString()}
              </div>
            )}
          </AlertDescription>
        </div>

        {isConnected === false && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleReconnect}
            disabled={isReconnecting}
            className="ml-4"
          >
            {isReconnecting ? (
              <>
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                Reconnecting...
              </>
            ) : (
              <>
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry
              </>
            )}
          </Button>
        )}
      </div>
    </Alert>
  );
};

export default SupabaseConnectionStatus;
