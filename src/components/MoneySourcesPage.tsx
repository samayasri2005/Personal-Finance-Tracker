
import { useState } from "react";
import { Plus, Wallet, Building2, Smartphone, PiggyBank, MoreHorizontal, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { MoneySource } from "@/types/financial";
import AddMoneySourceDialog from "./AddMoneySourceDialog";

interface MoneySourcesPageProps {
  moneySources: MoneySource[];
  onAddSource: (source: Omit<MoneySource, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateSource: (id: string, source: Partial<MoneySource>) => void;
  onDeleteSource: (id: string) => void;
}

const MoneySourcesPage = ({ 
  moneySources, 
  onAddSource, 
  onUpdateSource, 
  onDeleteSource 
}: MoneySourcesPageProps) => {
  const [isAddSourceOpen, setIsAddSourceOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'cash':
        return <Wallet className="w-6 h-6" />;
      case 'bank':
        return <Building2 className="w-6 h-6" />;
      case 'digital_wallet':
        return <Smartphone className="w-6 h-6" />;
      case 'savings':
        return <PiggyBank className="w-6 h-6" />;
      default:
        return <MoreHorizontal className="w-6 h-6" />;
    }
  };

  const totalBalance = moneySources
    .filter(source => source.includeInTotal)
    .reduce((sum, source) => sum + source.currentBalance, 0);

  const handleToggleInclude = (id: string, includeInTotal: boolean) => {
    onUpdateSource(id, { includeInTotal });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Money Sources</h2>
          <p className="text-gray-600">Manage your different money sources</p>
        </div>
        <Button
          onClick={() => setIsAddSourceOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Source
        </Button>
      </div>

      {/* Total Balance Summary */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg text-blue-800">Total Available Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-blue-900">{formatCurrency(totalBalance)}</p>
          <p className="text-sm text-blue-600 mt-1">
            From {moneySources.filter(s => s.includeInTotal).length} sources
          </p>
        </CardContent>
      </Card>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {moneySources.map(source => (
          <Card key={source.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="p-2 rounded-lg text-white"
                    style={{ backgroundColor: source.color }}
                  >
                    {getSourceIcon(source.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{source.name}</h3>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {source.type.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => onDeleteSource(source.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-2xl font-bold text-gray-800">
                    {formatCurrency(source.currentBalance)}
                  </p>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    {source.includeInTotal ? (
                      <>
                        <Eye className="w-4 h-4" />
                        Included in total
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4" />
                        Hidden from total
                      </>
                    )}
                  </span>
                  <Switch
                    checked={source.includeInTotal}
                    onCheckedChange={(checked) => handleToggleInclude(source.id, checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Source Dialog */}
      <AddMoneySourceDialog
        open={isAddSourceOpen}
        onOpenChange={setIsAddSourceOpen}
        onAddSource={onAddSource}
      />
    </div>
  );
};

export default MoneySourcesPage;
