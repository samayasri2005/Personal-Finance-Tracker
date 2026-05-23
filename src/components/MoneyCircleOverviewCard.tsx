
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingDown, DollarSign, Wallet } from "lucide-react";
import { LendingTransaction } from "@/types/financial";
import { useIsMobile } from "@/hooks/use-mobile";

interface MoneyCircleOverviewCardProps {
  lendingTransactions: LendingTransaction[];
  initialBalance?: number;
}

const MoneyCircleOverviewCard = ({ lendingTransactions, initialBalance = 0 }: MoneyCircleOverviewCardProps) => {
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate Money Circle metrics - only active (pending) transactions count as money lent
  const totalLent = lendingTransactions
    .filter(t => t.type === 'given' && t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);

  // Current balance = Initial balance - Money lent
  const currentBalance = initialBalance - totalLent;

  const activeLendingCount = lendingTransactions.filter(t => t.status === 'pending').length;

  return (
    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
      <CardHeader className={`${isMobile ? 'pb-3' : 'pb-4'}`}>
        <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'} flex items-center gap-2`}>
          <Users className="w-5 h-5 text-green-600" />
          Money Circle Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
              <DollarSign className="w-4 h-4" />
              <span className={`${isMobile ? 'text-xs' : 'text-sm'} font-medium`}>Current Balance</span>
            </div>
            <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold ${currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(currentBalance)}
            </p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
              <Users className="w-4 h-4" />
              <span className={`${isMobile ? 'text-xs' : 'text-sm'} font-medium`}>Active Entries</span>
            </div>
            <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-blue-600`}>
              {activeLendingCount}
            </p>
          </div>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4 pt-2 border-t border-green-200`}>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-red-500 mb-1">
              <TrendingDown className="w-4 h-4" />
              <span className={`${isMobile ? 'text-xs' : 'text-sm'}`}>Money Lent</span>
            </div>
            <p className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-red-500`}>
              {formatCurrency(totalLent)}
            </p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
              <Wallet className="w-4 h-4" />
              <span className={`${isMobile ? 'text-xs' : 'text-sm'}`}>Initial Balance</span>
            </div>
            <p className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-green-500`}>
              {formatCurrency(initialBalance)}
            </p>
          </div>
        </div>

        {currentBalance > 0 && (
          <div className="text-center pt-2 border-t border-green-200">
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Available: {formatCurrency(currentBalance)}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MoneyCircleOverviewCard;
