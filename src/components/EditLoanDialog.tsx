import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, DollarSign, Calendar, Edit3 } from "lucide-react";
import { Loan, MoneySource } from "@/types/financial";
import { useToast } from "@/hooks/use-toast";

interface EditLoanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loan: Loan;
  moneySources: MoneySource[];
  onUpdateLoan: (id: string, updates: Partial<Loan>) => Promise<void>;
}

const EditLoanDialog = ({
  open,
  onOpenChange,
  loan,
  moneySources,
  onUpdateLoan,
}: EditLoanDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    principalAmount: "",
    downPayment: "",
    interestRate: "",
    startDate: "",
    emiAmount: "",
    emiDate: "",
    tenureMonths: "",
    emiType: "reducing_interest" as "no_cost" | "reducing_interest",
    status: "active" as "active" | "closed" | "paused",
    sourceId: "",
    reminderEnabled: true,
    remainingPrincipal: "",
  });

  const { toast } = useToast();

  // Initialize form with loan data
  useEffect(() => {
    if (loan) {
      setFormData({
        name: loan.name,
        principalAmount: loan.principalAmount.toString(),
        downPayment: (loan.downPayment || 0).toString(),
        interestRate: loan.interestRate.toString(),
        startDate: loan.startDate,
        emiAmount: loan.emiAmount.toString(),
        emiDate: loan.emiDate.toString(),
        tenureMonths: loan.tenureMonths.toString(),
        emiType: loan.emiType,
        status: loan.status,
        sourceId: loan.sourceId || "",
        reminderEnabled: loan.reminderEnabled || true,
        remainingPrincipal: (
          loan.remainingPrincipal || loan.principalAmount
        ).toString(),
      });
    }
  }, [loan]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateEMI = (
    principal: number,
    annualRate: number,
    tenureMonths: number,
    emiType: "no_cost" | "reducing_interest",
  ): number => {
    if (emiType === "no_cost") {
      return principal / tenureMonths;
    }

    if (annualRate === 0) {
      return principal / tenureMonths;
    }

    const monthlyRate = annualRate / (12 * 100);
    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1);

    return Math.round(emi * 100) / 100;
  };

  const handleRecalculateEMI = () => {
    const principal = parseFloat(formData.principalAmount) || 0;
    const downPayment = parseFloat(formData.downPayment) || 0;
    const rate = parseFloat(formData.interestRate) || 0;
    const tenure = parseInt(formData.tenureMonths) || 1;

    const finalPrincipal = principal - downPayment;
    const calculatedEMI = calculateEMI(
      finalPrincipal,
      rate,
      tenure,
      formData.emiType,
    );

    setFormData((prev) => ({
      ...prev,
      emiAmount: calculatedEMI.toString(),
    }));

    toast({
      title: "EMI Recalculated",
      description: `New EMI: ${formatCurrency(calculatedEMI)}`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a loan name",
        variant: "destructive",
      });
      return;
    }

    if (
      !formData.principalAmount ||
      parseFloat(formData.principalAmount) <= 0
    ) {
      toast({
        title: "Error",
        description: "Please enter a valid principal amount",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const principal = parseFloat(formData.principalAmount);
      const downPayment = parseFloat(formData.downPayment) || 0;

      if (downPayment >= principal) {
        throw new Error(
          "Down payment cannot be greater than or equal to principal amount",
        );
      }

      const updates: Partial<Loan> = {
        name: formData.name.trim(),
        principalAmount: principal,
        downPayment: downPayment,
        interestRate: parseFloat(formData.interestRate) || 0,
        startDate: formData.startDate,
        emiAmount: parseFloat(formData.emiAmount) || 0,
        emiDate: parseInt(formData.emiDate) || 1,
        tenureMonths: parseInt(formData.tenureMonths) || 1,
        emiType: formData.emiType,
        status: formData.status,
        sourceId: formData.sourceId || null,
        reminderEnabled: formData.reminderEnabled,
        remainingPrincipal:
          parseFloat(formData.remainingPrincipal) || principal,
      };

      await onUpdateLoan(loan.id, updates);

      toast({
        title: "Success",
        description: "Loan updated successfully",
      });

      onOpenChange(false);
    } catch (error: any) {
      console.error("Error updating loan:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update loan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const totalInterest =
    formData.emiType === "no_cost"
      ? 0
      : (parseFloat(formData.emiAmount) || 0) *
          (parseInt(formData.tenureMonths) || 1) -
        ((parseFloat(formData.principalAmount) || 0) -
          (parseFloat(formData.downPayment) || 0));

  const totalPayable =
    formData.emiType === "no_cost"
      ? (parseFloat(formData.principalAmount) || 0) -
        (parseFloat(formData.downPayment) || 0)
      : (parseFloat(formData.emiAmount) || 0) *
        (parseInt(formData.tenureMonths) || 1);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="w-5 h-5" />
            Edit Loan - {loan.name}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Loan Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                Current Loan Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Current Remaining</p>
                <p className="font-semibold text-red-600">
                  {formatCurrency(
                    loan.remainingPrincipal || loan.principalAmount,
                  )}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Paid So Far</p>
                <p className="font-semibold text-green-600">
                  {formatCurrency(
                    loan.principalAmount -
                      (loan.remainingPrincipal || loan.principalAmount),
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Loan Name *</Label>
              <Input
                id="name"
                placeholder="Enter loan name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) =>
                  setFormData((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Financial Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="principalAmount">Principal Amount *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="principalAmount"
                  type="number"
                  placeholder="Enter principal amount"
                  value={formData.principalAmount}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      principalAmount: e.target.value,
                    }))
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="downPayment">Down Payment</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="downPayment"
                  type="number"
                  placeholder="Enter down payment"
                  value={formData.downPayment}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      downPayment: e.target.value,
                    }))
                  }
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remainingPrincipal">Remaining Principal *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="remainingPrincipal"
                  type="number"
                  placeholder="Enter remaining principal"
                  value={formData.remainingPrincipal}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      remainingPrincipal: e.target.value,
                    }))
                  }
                  className="pl-10"
                  required
                />
              </div>
              <p className="text-xs text-gray-500">
                Update this to correct remaining balance
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interestRate">Interest Rate (% p.a.)</Label>
              <Input
                id="interestRate"
                type="number"
                step="0.01"
                placeholder="Enter interest rate"
                value={formData.interestRate}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    interestRate: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          {/* EMI Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="emiAmount">EMI Amount *</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="emiAmount"
                    type="number"
                    placeholder="Enter EMI amount"
                    value={formData.emiAmount}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        emiAmount: e.target.value,
                      }))
                    }
                    className="pl-10"
                    required
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRecalculateEMI}
                  className="shrink-0"
                >
                  <Calculator className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emiDate">EMI Date</Label>
              <Select
                value={formData.emiDate}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, emiDate: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 31 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tenureMonths">Tenure (Months) *</Label>
              <Input
                id="tenureMonths"
                type="number"
                placeholder="Enter tenure"
                value={formData.tenureMonths}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    tenureMonths: e.target.value,
                  }))
                }
                required
              />
            </div>
          </div>

          {/* Loan Type and Source */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="emiType">EMI Type</Label>
              <Select
                value={formData.emiType}
                onValueChange={(value: any) =>
                  setFormData((prev) => ({ ...prev, emiType: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reducing_interest">
                    Reducing Interest
                  </SelectItem>
                  <SelectItem value="no_cost">No Cost EMI</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sourceId">Money Source</Label>
              <Select
                value={formData.sourceId}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, sourceId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select money source" />
                </SelectTrigger>
                <SelectContent>
                  {moneySources.map((source) => (
                    <SelectItem key={source.id} value={source.id}>
                      {source.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.reminderEnabled}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      reminderEnabled: e.target.checked,
                    }))
                  }
                />
                Enable EMI Reminders
              </Label>
            </div>
          </div>

          {/* Calculated Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Updated Loan Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">Principal</p>
                <p className="text-lg font-bold text-blue-600">
                  {formatCurrency(parseFloat(formData.principalAmount) || 0)}
                </p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700">EMI Amount</p>
                <p className="text-lg font-bold text-green-600">
                  {formatCurrency(parseFloat(formData.emiAmount) || 0)}
                </p>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <p className="text-sm text-orange-700">Total Interest</p>
                <p className="text-lg font-bold text-orange-600">
                  {formatCurrency(Math.max(0, totalInterest))}
                </p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-700">Total Payable</p>
                <p className="text-lg font-bold text-purple-600">
                  {formatCurrency(totalPayable)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Updating..." : "Update Loan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditLoanDialog;
