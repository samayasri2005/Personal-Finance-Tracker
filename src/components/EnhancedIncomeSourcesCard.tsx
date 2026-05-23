
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit, Plus, Trash2, Eye, EyeOff, Filter } from "lucide-react";
import { MoneySource, Expense } from "@/types/financial";
import AddMoneySourceDialog from "./AddMoneySourceDialog";
import EditMoneySourceDialog from "./EditMoneySourceDialog";
import TransferMoneyDialog from "./TransferMoneyDialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";

interface EnhancedIncomeSourcesCardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moneySources: MoneySource[];
  expenses: Expense[];
  onAddSource: (source: Omit<MoneySource, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateSource: (id: string, source: Partial<MoneySource>) => Promise<void>;
  onDeleteSource: (id: string) => Promise<void>;
  onFilterBySource?: (sourceId: string | null) => void;
}

const EnhancedIncomeSourcesCard = ({
  open,
  onOpenChange,
  moneySources,
  expenses,
  onAddSource,
  onUpdateSource,
  onDeleteSource,
  onFilterBySource
}: EnhancedIncomeSourcesCardProps) => {
  const [isAddSourceOpen, setIsAddSourceOpen] = useState(false);
  const [isEditSourceOpen, setIsEditSourceOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<MoneySource | null>(null);
  const [selectedFilterSource, setSelectedFilterSource] = useState<string>("all");
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleEditSource = (source: MoneySource) => {
    setEditingSource(source);
    setIsEditSourceOpen(true);
  };

  const handleDeleteSource = async (sourceId: string) => {
    if (window.confirm("Are you sure you want to delete this money source? This action cannot be undone.")) {
      try {
        await onDeleteSource(sourceId);
        toast({
          title: "Success",
          description: "Money source deleted successfully.",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete money source.",
          variant: "destructive",
        });
      }
    }
  };

  const handleToggleVisibility = async (source: MoneySource) => {
    try {
      await onUpdateSource(source.id, {
        includeInTotal: !source.includeInTotal
      });
      toast({
        title: "Success",
        description: `${source.name} ${source.includeInTotal ? 'excluded from' : 'included in'} total balance.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update source visibility.",
        variant: "destructive",
      });
    }
  };

  const handleFilterChange = (sourceId: string) => {
    setSelectedFilterSource(sourceId);
    if (onFilterBySource) {
      onFilterBySource(sourceId === "all" ? null : sourceId);
    }
  };

  const getSourceTransactionCount = (sourceId: string) => {
    return expenses.filter(expense => expense.sourceId === sourceId).length;
  };

  const getSourceTransactionTotal = (sourceId: string) => {
    return expenses
      .filter(expense => expense.sourceId === sourceId)
      .reduce((sum, expense) => {
        return sum + (expense.type === 'credit' ? expense.amount : -expense.amount);
      }, 0);
  };

  const totalBalance = moneySources
    .filter(source => source.includeInTotal)
    .reduce((sum, source) => sum + source.currentBalance, 0);

  const excludedBalance = moneySources
    .filter(source => !source.includeInTotal)
    .reduce((sum, source) => sum + source.currentBalance, 0);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className={`${isMobile ? 'max-w-[95vw] h-[90vh]' : 'max-w-4xl max-h-[80vh]'} overflow-y-auto`}>
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Money Sources Management</span>
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsTransferOpen(true)}
                  variant="outline"
                  size="sm"
                  disabled={moneySources.length < 2}
                >
                  Transfer
                </Button>
                <Button
                  onClick={() => setIsAddSourceOpen(true)}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Source
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Balance Summary */}
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
              <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-sm text-green-700">Total Balance (Included)</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(totalBalance)}</p>
                  </div>
                </CardContent>
              </Card>
              {excludedBalance > 0 && (
                <Card className="bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-700">Excluded Balance</p>
                      <p className="text-2xl font-bold text-gray-600">{formatCurrency(excludedBalance)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Transaction Filter */}
            {onFilterBySource && (
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={selectedFilterSource} onValueChange={handleFilterChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter transactions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    {moneySources.map(source => (
                      <SelectItem key={source.id} value={source.id}>
                        {source.icon} {source.name} ({getSourceTransactionCount(source.id)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Money Sources List */}
            <div className="space-y-3">
              {moneySources.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No money sources added yet</p>
                  <p className="text-sm text-gray-500">Add your first money source to get started!</p>
                </div>
              ) : (
                moneySources.map(source => {
                  const transactionCount = getSourceTransactionCount(source.id);
                  const transactionTotal = getSourceTransactionTotal(source.id);
                  
                  return (
                    <Card key={source.id} className={`${isMobile ? '' : 'hover:shadow-md'} transition-shadow`}>
                      <CardContent className="p-4">
                        <div className={`flex items-center justify-between ${isMobile ? 'flex-col gap-4' : ''}`}>
                          <div className={`flex items-center gap-4 ${isMobile ? 'w-full' : ''}`}>
                            <div 
                              className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold"
                              style={{ backgroundColor: source.color }}
                            >
                              {source.icon}
                            </div>
                            <div className={`${isMobile ? 'flex-1' : ''}`}>
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-gray-800">{source.name}</h3>
                                <Badge variant="secondary" className="text-xs">
                                  {source.type.replace('_', ' ')}
                                </Badge>
                                {!source.includeInTotal && (
                                  <Badge variant="outline" className="text-xs text-gray-500">
                                    Excluded
                                  </Badge>
                                )}
                              </div>
                              <p className="text-2xl font-bold text-gray-800">
                                {formatCurrency(source.currentBalance)}
                              </p>
                              {transactionCount > 0 && (
                                <p className="text-sm text-gray-600">
                                  {transactionCount} transactions • Net: {formatCurrency(transactionTotal)}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className={`flex items-center gap-2 ${isMobile ? 'w-full justify-center' : ''}`}>
                            <Button
                              onClick={() => handleToggleVisibility(source)}
                              size="sm"
                              variant="outline"
                              className={`${source.includeInTotal ? 'text-green-600' : 'text-gray-400'}`}
                            >
                              {source.includeInTotal ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </Button>
                            <Button
                              onClick={() => handleEditSource(source)}
                              size="sm"
                              variant="outline"
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => handleDeleteSource(source.id)}
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Source Dialog */}
      <AddMoneySourceDialog
        open={isAddSourceOpen}
        onOpenChange={setIsAddSourceOpen}
        onAddSource={onAddSource}
      />

      {/* Edit Source Dialog */}
      <EditMoneySourceDialog
        open={isEditSourceOpen}
        onOpenChange={setIsEditSourceOpen}
        source={editingSource}
        onUpdateSource={onUpdateSource}
      />

      {/* Transfer Money Dialog */}
      <TransferMoneyDialog
        open={isTransferOpen}
        onOpenChange={setIsTransferOpen}
        moneySources={moneySources}
        onTransfer={async (fromId, toId, amount, note) => {
          // This would need to be implemented in the parent component
          console.log('Transfer:', { fromId, toId, amount, note });
          setIsTransferOpen(false);
        }}
      />
    </>
  );
};

export default EnhancedIncomeSourcesCard;
