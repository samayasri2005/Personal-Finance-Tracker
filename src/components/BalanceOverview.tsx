
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Wallet, Plus, Minus, Settings } from "lucide-react";
import { UserBalance } from "@/types/financial";

interface BalanceOverviewProps {
  balance: UserBalance | null;
  loading: boolean;
  onInitializeBalance: (amount: number) => void;
  onUpdateBalance: (amount: number) => void;
  onAdjustBalance: (amount: number, type: 'credit' | 'debit') => void;
}

const BalanceOverview = ({ 
  balance, 
  loading, 
  onInitializeBalance, 
  onUpdateBalance, 
  onAdjustBalance 
}: BalanceOverviewProps) => {
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [setupAmount, setSetupAmount] = useState("");
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState<'credit' | 'debit'>('credit');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleSetupBalance = () => {
    const amount = parseFloat(setupAmount) || 0;
    onInitializeBalance(amount);
    setSetupAmount("");
    setIsSetupOpen(false);
  };

  const handleAdjustBalance = () => {
    const amount = parseFloat(adjustAmount);
    if (amount > 0) {
      onAdjustBalance(amount, adjustType);
      setAdjustAmount("");
      setIsAdjustOpen(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!balance) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardContent className="p-6">
          <div className="text-center">
            <Wallet className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Set Up Your Balance</h3>
            <p className="text-gray-600 mb-4">Start tracking your money by setting your initial balance</p>
            <Dialog open={isSetupOpen} onOpenChange={setIsSetupOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Set Initial Balance
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Set Your Initial Balance</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="initial-balance">Initial Amount (₹)</Label>
                    <Input
                      id="initial-balance"
                      type="number"
                      value={setupAmount}
                      onChange={(e) => setSetupAmount(e.target.value)}
                      placeholder="10000"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsSetupOpen(false)} className="flex-1">
                      Cancel
                    </Button>
                    <Button onClick={handleSetupBalance} className="flex-1">
                      Set Balance
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-6 h-6 text-blue-600" />
            <span className="text-lg text-gray-800">Total Balance</span>
          </div>
          <Dialog open={isAdjustOpen} onOpenChange={setIsAdjustOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adjust Balance</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={adjustType === 'credit' ? 'default' : 'outline'}
                    onClick={() => setAdjustType('credit')}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Money
                  </Button>
                  <Button
                    variant={adjustType === 'debit' ? 'default' : 'outline'}
                    onClick={() => setAdjustType('debit')}
                    className="flex items-center gap-2"
                  >
                    <Minus className="w-4 h-4" />
                    Subtract Money
                  </Button>
                </div>
                <div>
                  <Label htmlFor="adjust-amount">Amount (₹)</Label>
                  <Input
                    id="adjust-amount"
                    type="number"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    placeholder="1000"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsAdjustOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button onClick={handleAdjustBalance} className="flex-1">
                    {adjustType === 'credit' ? 'Add' : 'Subtract'} Money
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-3xl font-bold text-gray-800">
            {formatCurrency(balance.currentBalance)}
          </div>
          <div className="text-sm text-gray-600">
            Started with {formatCurrency(balance.initialBalance)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BalanceOverview;
