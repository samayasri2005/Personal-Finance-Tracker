
import { useEffect, useState } from "react";
import { Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface UndoSnackbarProps {
  show: boolean;
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  duration?: number;
}

const UndoSnackbar = ({ 
  show, 
  message, 
  onUndo, 
  onDismiss, 
  duration = 5000 
}: UndoSnackbarProps) => {
  const [timeLeft, setTimeLeft] = useState(duration / 1000);

  useEffect(() => {
    if (show) {
      setTimeLeft(duration / 1000);
      const interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            onDismiss();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [show, duration, onDismiss]);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom-2">
      <Card className="p-4 bg-gray-900 text-white border-gray-700 shadow-lg">
        <div className="flex items-center gap-3">
          <p className="text-sm">{message}</p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={onUndo}
              className="flex items-center gap-1 h-8"
            >
              <Undo2 className="w-3 h-3" />
              Undo ({timeLeft}s)
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDismiss}
              className="h-8 w-8 p-0 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default UndoSnackbar;
