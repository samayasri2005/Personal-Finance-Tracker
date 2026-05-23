
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Wallet, Building2, Smartphone, PiggyBank, DollarSign } from "lucide-react";
import { MoneySource } from "@/types/financial";
import AddMoneySourceDialog from "./AddMoneySourceDialog";
import EditMoneySourceDialog from "./EditMoneySourceDialog";

interface IncomeSourceManagerProps {
  moneySources: MoneySource[];
  expenses: any[];
  onAddSource: (source: Omit<MoneySource, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateSource: (id: string, source: Partial<MoneySource>) => void;
  onDeleteSource: (id: string) => void;
}

const IncomeSourceManager = ({
  moneySources,
  expenses,
  onAddSource,
  onUpdateSource,
  onDeleteSource
}: IncomeSourceManagerProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<MoneySource | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'bank': return Building2;
      case 'cash': return Wallet;
      case 'digital_wallet': return Smartphone;
      case 'savings': return PiggyBank;
      default: return DollarSign;
    }
  };

  const getSourceTypeLabel = (type: string) => {
    switch (type) {
      case 'bank': return 'Bank Account';
      case 'cash': return 'Cash';
      case 'digital_wallet': return 'Digital Wallet';
      case 'savings': return 'Savings Account';
      default: return 'Other';
    }
  };

  const calculateSourceStats = (source: MoneySource) => {
    const sourceTransactions = expenses.filter(exp => exp.sourceId === source.id);
    const totalCredits = sourceTransactions
      .filter(t => t.type === 'credit')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalDebits = sourceTransactions
      .filter(t => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      totalCredits,
      totalDebits,
      currentBalance: source.currentBalance + totalCredits - totalDebits
    };
  };

  const handleEditSource = (source: MoneySource) => {
    setEditingSource(source);
    setIsEditDialogOpen(true);
  };

  const handleDeleteSource = (source: MoneySource) => {
    if (window.confirm(`Are you sure you want to delete "${source.name}"? This action cannot be undone.`)) {
      onDeleteSource(source.id);
    }
  };

  const totalIncludedBalance = moneySources
    .filter(source => source.includeInTotal)
    .reduce((sum, source) => {
      const stats = calculateSourceStats(source);
      return sum + stats.currentBalance;
    }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Income Sources</h2>
          <p className="text-gray-600">Manage your money sources and track balances</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Source
        </Button>
      </div>

      {/* Total Balance Summary */}
      <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold opacity-90">Total Available Balance</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalIncludedBalance)}</p>
              <p className="text-sm opacity-75 mt-1">
                From {moneySources.filter(s => s.includeInTotal).length} included sources
              </p>
            </div>
            <Wallet className="w-12 h-12 opacity-75" />
          </div>
        </CardContent>
      </Card>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {moneySources.map((source) => {
          const stats = calculateSourceStats(source);
          const IconComponent = getSourceIcon(source.type);

          return (
            <Card key={source.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div 
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${source.color}20`, color: source.color }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{source.name}</CardTitle>
                      <p className="text-sm text-gray-500">{getSourceTypeLabel(source.type)}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditSource(source)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSource(source)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Current Balance</span>
                    <span className="text-lg font-bold" style={{ color: source.color }}>
                      {formatCurrency(stats.currentBalance)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Total Credits</p>
                      <p className="font-semibold text-green-600">+{formatCurrency(stats.totalCredits)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Total Debits</p>
                      <p className="font-semibold text-red-600">-{formatCurrency(stats.totalDebits)}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-sm text-gray-500">Include in Total</span>
                    <Badge variant={source.includeInTotal ? "default" : "secondary"}>
                      {source.includeInTotal ? "Included" : "Excluded"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Add Source Card */}
        <Card 
          className="border-dashed border-2 border-gray-300 hover:border-gray-400 cursor-pointer transition-colors"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <CardContent className="flex flex-col items-center justify-center p-8 text-gray-500 hover:text-gray-700">
            <Plus className="w-12 h-12 mb-2" />
            <p className="font-medium">Add New Source</p>
            <p className="text-sm">Bank, Cash, Wallet, etc.</p>
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <AddMoneySourceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddSource={onAddSource}
      />

      <EditMoneySourceDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        source={editingSource}
        onUpdateSource={onUpdateSource}
      />
    </div>
  );
};

export default IncomeSourceManager;
