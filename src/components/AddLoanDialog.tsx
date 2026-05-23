import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loan } from "@/types/financial";

interface AddLoanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddLoan: (loan: Omit<Loan, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'savedAmount' | 'color' | 'icon' | 'transactions'>) => Promise<void>;
  moneySources: any[];
}

const AddLoanDialog = ({ open, onOpenChange, onAddLoan, moneySources }: AddLoanDialogProps) => {
  const [name, setName] = useState("");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [tenureMonths, setTenureMonths] = useState("");
  const [startDate, setStartDate] = useState("");
  const [emiDate, setEmiDate] = useState("5");
  const [emiType, setEmiType] = useState<'no_cost' | 'reducing_interest'>('no_cost');
  const [sourceId, setSourceId] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [calculatedEMI, setCalculatedEMI] = useState<number | null>(null);
  const [totalInterest, setTotalInterest] = useState<number | null>(null);
  const [totalPayable, setTotalPayable] = useState<number | null>(null);
  const [loanType, setLoanType] = useState<'emi' | 'normal'>('emi');

  useEffect(() => {
    if (principalAmount && tenureMonths) {
      const P = parseFloat(principalAmount) - (parseFloat(downPayment) || 0);
      const n = parseInt(tenureMonths);

      if (P > 0 && n > 0) {
        let emi: number;
        let totalPayableAmount: number;
        let totalInterestAmount: number;

        if (emiType === 'no_cost') {
          // No-Cost EMI: EMI = (Principal - Down Payment) / Tenure
          emi = P / n;
          totalPayableAmount = P;
          totalInterestAmount = 0;
        } else {
          // Reducing Interest EMI
          const r = parseFloat(interestRate || "0") / (12 * 100); // Monthly interest rate
          
          if (r === 0) {
            emi = P / n;
            totalPayableAmount = P;
            totalInterestAmount = 0;
          } else {
            emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
            totalPayableAmount = emi * n;
            totalInterestAmount = totalPayableAmount - P;
          }
        }
        
        setCalculatedEMI(Math.round(emi * 100) / 100);
        setTotalInterest(Math.round(totalInterestAmount * 100) / 100);
        setTotalPayable(Math.round(totalPayableAmount * 100) / 100);
      } else {
        setCalculatedEMI(null);
        setTotalInterest(null);
        setTotalPayable(null);
      }
    } else {
      setCalculatedEMI(null);
      setTotalInterest(null);
      setTotalPayable(null);
    }
  }, [principalAmount, downPayment, interestRate, tenureMonths, emiType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !principalAmount || !startDate) {
      return;
    }

    if (loanType === 'emi') {
      if (!tenureMonths) return;
      if (emiType === 'reducing_interest' && (!interestRate || parseFloat(interestRate) < 0)) {
        return;
      }

      await onAddLoan({
        name,
        principalAmount: parseFloat(principalAmount),
        downPayment: parseFloat(downPayment) || 0,
        interestRate: parseFloat(interestRate || "0"),
        emiAmount: calculatedEMI || 0,
        startDate,
        emiDate: parseInt(emiDate),
        tenureMonths: parseInt(tenureMonths),
        emiType,
        status: 'active',
        sourceId: sourceId || undefined,
        reminderEnabled,
        totalPayableAmount: totalPayable || 0,
        totalInterestAmount: totalInterest || 0,
        remainingPrincipal: (parseFloat(principalAmount) - (parseFloat(downPayment) || 0))
      });
    } else {
      // Normal loan - no EMI structure
      await onAddLoan({
        name,
        principalAmount: parseFloat(principalAmount),
        downPayment: parseFloat(downPayment) || 0,
        interestRate: parseFloat(interestRate || "0"),
        emiAmount: 0,
        startDate,
        emiDate: 0,
        tenureMonths: 0,
        emiType: 'no_cost',
        status: 'active',
        sourceId: sourceId || undefined,
        reminderEnabled: false,
        totalPayableAmount: parseFloat(principalAmount),
        totalInterestAmount: 0,
        remainingPrincipal: parseFloat(principalAmount)
      });
    }

    // Reset form
    setName("");
    setPrincipalAmount("");
    setDownPayment("");
    setInterestRate("");
    setTenureMonths("");
    setStartDate("");
    setEmiDate("5");
    setEmiType('no_cost');
    setSourceId("");
    setReminderEnabled(false);
    setCalculatedEMI(null);
    setTotalInterest(null);
    setTotalPayable(null);
    setLoanType('emi');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-sm border-white/20 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Add New Loan
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="loanType">Loan Type</Label>
            <Select value={loanType} onValueChange={(value: 'emi' | 'normal') => setLoanType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="emi">EMI Loan (Structured Payments)</SelectItem>
                <SelectItem value="normal">Normal Loan (Flexible Repayment)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Loan Title</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Personal Loan, Car Loan"
              required
            />
          </div>

          {loanType === 'emi' && (
            <div className="space-y-2">
              <Label htmlFor="emiType">EMI Type</Label>
              <Select value={emiType} onValueChange={(value: 'no_cost' | 'reducing_interest') => setEmiType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no_cost">No-Cost EMI (0% Interest)</SelectItem>
                  <SelectItem value="reducing_interest">Reducing Interest EMI</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="principal">Principal Amount (₹)</Label>
            <Input
              id="principal"
              type="number"
              value={principalAmount}
              onChange={(e) => setPrincipalAmount(e.target.value)}
              placeholder="500000"
              required
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="downPayment">Down Payment (₹) - Optional</Label>
            <Input
              id="downPayment"
              type="number"
              value={downPayment}
              onChange={(e) => setDownPayment(e.target.value)}
              placeholder="50000"
              min="0"
            />
          </div>

          {((loanType === 'emi' && emiType === 'reducing_interest') || loanType === 'normal') && (
            <div className="space-y-2">
              <Label htmlFor="interest">Interest Rate (% per annum)</Label>
              <Input
                id="interest"
                type="number"
                step="0.01"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="12.5"
                required={loanType === 'normal'}
                min="0"
              />
            </div>
          )}

          {loanType === 'emi' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="tenure">Loan Tenure (Months)</Label>
                <Input
                  id="tenure"
                  type="number"
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(e.target.value)}
                  placeholder="60"
                  required
                  min="1"
                />
              </div>

              {calculatedEMI && (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-blue-700 font-medium">Monthly EMI</p>
                      <p className="text-lg font-bold text-blue-600">₹{calculatedEMI.toLocaleString()}</p>
                    </div>
                    {emiType === 'reducing_interest' && (
                      <div>
                        <p className="text-purple-700 font-medium">Total Interest</p>
                        <p className="text-lg font-bold text-purple-600">₹{totalInterest?.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                  <div className="pt-2 border-t border-blue-200">
                    <p className="text-gray-700 font-medium">Total Payable Amount</p>
                    <p className="text-xl font-bold text-gray-800">₹{totalPayable?.toLocaleString()}</p>
                  </div>
                  <p className="text-xs text-gray-600 italic">
                    * {emiType === 'no_cost' ? 'No-Cost EMI (0% Interest)' : 'Calculated using Reducing Balance Method'}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emiDate">EMI Date (Day of Month)</Label>
                <Select value={emiDate} onValueChange={setEmiDate}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                      <SelectItem key={day} value={day.toString()}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {loanType === 'normal' && (
            <div className="space-y-2">
              <Label htmlFor="startDate">Loan Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
          )}

          {moneySources.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="source">Source to Deduct EMI From (Optional)</Label>
              <Select value={sourceId} onValueChange={setSourceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select income source" />
                </SelectTrigger>
                <SelectContent>
                  {moneySources.map(source => (
                    <SelectItem key={source.id} value={source.id}>
                      {source.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Switch
              id="reminder"
              checked={reminderEnabled}
              onCheckedChange={setReminderEnabled}
            />
            <Label htmlFor="reminder">Enable EMI Reminders</Label>
          </div>

          <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              disabled={loanType === 'emi' && !calculatedEMI}
            >
              Add Loan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddLoanDialog;
