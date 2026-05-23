
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Settings, Wallet, Plus } from "lucide-react";
import { MoneySource } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface CollapsibleIncomeSourcesCardProps {
  moneySources: MoneySource[];
  onManageSources: () => void;
}

const CollapsibleIncomeSourcesCard = ({ moneySources, onManageSources }: CollapsibleIncomeSourcesCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalBalance = moneySources
    .filter(source => source.includeInTotal)
    .reduce((sum, source) => sum + source.currentBalance, 0);

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'bank_account': return '🏦';
      case 'credit_card': return '💳';
      case 'digital_wallet': return '📱';
      case 'cash': return '💵';
      case 'investment': return '📈';
      default: return '💰';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Income Sources
            <Badge variant="secondary">{moneySources.length}</Badge>
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onManageSources}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              {!isMobile && "Manage"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <p className="text-sm text-gray-600">Total Available Balance</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalBalance)}</p>
        </div>

        {isExpanded && (
          <div className="space-y-3">
            {moneySources.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Plus className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No income sources added yet</p>
                <Button onClick={onManageSources} className="mt-2">
                  Add Your First Source
                </Button>
              </div>
            ) : (
              moneySources.map((source) => (
                <div
                  key={source.id}
                  className={`flex items-center justify-between p-3 bg-gray-50 rounded-lg ${
                    isMobile ? 'flex-col gap-2' : ''
                  }`}
                >
                  <div className={`flex items-center gap-3 ${isMobile ? 'w-full' : ''}`}>
                    <span className="text-2xl">{getSourceIcon(source.type)}</span>
                    <div>
                      <h4 className="font-medium">{source.name}</h4>
                      <p className="text-sm text-gray-500 capitalize">
                        {source.type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800">
                      {formatCurrency(source.currentBalance)}
                    </p>
                    <Badge
                      variant={source.includeInTotal ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {source.includeInTotal ? "Included" : "Excluded"}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CollapsibleIncomeSourcesCard;
