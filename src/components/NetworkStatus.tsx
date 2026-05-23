import React, { useState, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { WifiOff, Wifi, RefreshCw } from "lucide-react";
import {
  addNetworkStatusListener,
  checkNetworkStatus,
} from "@/utils/networkUtils";

interface NetworkStatusProps {
  onRetry?: () => void;
}

const NetworkStatus: React.FC<NetworkStatusProps> = ({ onRetry }) => {
  const [isOnline, setIsOnline] = useState(checkNetworkStatus());
  const [showOfflineAlert, setShowOfflineAlert] = useState(false);

  useEffect(() => {
    const cleanup = addNetworkStatusListener((online) => {
      setIsOnline(online);
      if (!online) {
        setShowOfflineAlert(true);
      } else if (online && showOfflineAlert) {
        // Coming back online - hide alert after a delay
        setTimeout(() => setShowOfflineAlert(false), 3000);
      }
    });

    // Initial check
    setIsOnline(checkNetworkStatus());

    return cleanup;
  }, [showOfflineAlert]);

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    }
    setShowOfflineAlert(false);
  };

  if (!showOfflineAlert && isOnline) {
    return null;
  }

  return (
    <Alert
      className={`mb-4 ${isOnline ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi className="h-4 w-4 text-green-600" />
          ) : (
            <WifiOff className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription
            className={isOnline ? "text-green-800" : "text-red-800"}
          >
            {isOnline
              ? "Connection restored! Your data should sync automatically."
              : "You appear to be offline. Some features may not work properly."}
          </AlertDescription>
        </div>

        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleRetry}
            className="ml-4"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Retry
          </Button>
        )}
      </div>
    </Alert>
  );
};

export default NetworkStatus;
