
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MoneySource } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

interface DefaultIncomeSourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moneySources: MoneySource[];
  currentDefaultId?: string;
  onSetDefault: (sourceId: string) => void;
}

const DefaultIncomeSourceDialog = ({
  open,
  onOpenChange,
  moneySources,
  currentDefaultId,
  onSetDefault
}: DefaultIncomeSourceDialogProps) => {
  const [selectedSourceId, setSelectedSourceId] = useState(currentDefaultId || "");
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!selectedSourceId) {
      toast({
        title: "Error",
        description: "Please select a default income source.",
        variant: "destructive",
      });
      return;
    }

    onSetDefault(selectedSourceId);
    onOpenChange(false);
    
    toast({
      title: "Success",
      description: "Default income source updated successfully!",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Default Income Source</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will be used as the default source for expense shortcuts.
          </p>
          
          <div>
            <Select value={selectedSourceId} onValueChange={setSelectedSourceId}>
              <SelectTrigger>
                <SelectValue placeholder="Select default income source" />
              </SelectTrigger>
              <SelectContent>
                {moneySources.map(source => (
                  <SelectItem key={source.id} value={source.id}>
                    <div className="flex items-center gap-2">
                      <span>{source.icon}</span>
                      <span>{source.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1"
              disabled={!selectedSourceId}
            >
              Set Default
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DefaultIncomeSourceDialog;
