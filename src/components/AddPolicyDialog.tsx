import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon } from "lucide-react";
import {
  CreatePolicyInput,
  PolicyType,
  PaymentFrequency,
} from "@/types/policy";

interface AddPolicyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddPolicy: (policy: CreatePolicyInput) => Promise<void>;
  policyTypes: PolicyType[];
}

const AddPolicyDialog = ({
  open,
  onOpenChange,
  onAddPolicy,
  policyTypes,
}: AddPolicyDialogProps) => {
  const [formData, setFormData] = useState({
    name: "",
    company_provider: "",
    policy_type_id: "",
    policy_number: "",
    premium_amount: "",
    payment_frequency: "monthly" as PaymentFrequency,
    start_date: "",
    maturity_date: "",
    total_tenure_months: "",
    nominee_name: "",
    notes: "",
    has_maturity_benefit: false,
    estimated_maturity_amount: "",
    reminder_enabled: true,
  });

  const [selectedPolicyType, setSelectedPolicyType] =
    useState<PolicyType | null>(null);
  const [nextDueDate, setNextDueDate] = useState<string>("");

  // Calculate next due date based on start date and frequency
  useEffect(() => {
    if (formData.start_date && formData.payment_frequency) {
      const startDate = new Date(formData.start_date);
      let nextDue = new Date(startDate);

      switch (formData.payment_frequency) {
        case "monthly":
          nextDue.setMonth(nextDue.getMonth() + 1);
          break;
        case "quarterly":
          nextDue.setMonth(nextDue.getMonth() + 3);
          break;
        case "half_yearly":
          nextDue.setMonth(nextDue.getMonth() + 6);
          break;
        case "twice":
          nextDue.setMonth(nextDue.getMonth() + 6);
          break;
        case "yearly":
          nextDue.setFullYear(nextDue.getFullYear() + 1);
          break;
        case "one_time":
          nextDue = startDate; // For one-time payments, next due is the same as start date
          break;
      }

      setNextDueDate(nextDue.toISOString().split("T")[0]);
    }
  }, [formData.start_date, formData.payment_frequency]);

  // Update selected policy type when policy_type_id changes
  useEffect(() => {
    if (formData.policy_type_id) {
      const policyType = policyTypes.find(
        (pt) => pt.id === formData.policy_type_id,
      );
      setSelectedPolicyType(policyType || null);

      // Auto-enable maturity benefit for applicable policy types
      if (policyType?.is_maturity_applicable) {
        setFormData((prev) => ({ ...prev, has_maturity_benefit: true }));
      }
    }
  }, [formData.policy_type_id, policyTypes]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (
      !formData.name ||
      !formData.company_provider ||
      !formData.policy_type_id ||
      !formData.premium_amount ||
      !formData.start_date
    ) {
      console.error("Validation failed: Missing required fields");
      return;
    }

    // Validate numeric inputs
    const premiumAmount = parseFloat(formData.premium_amount);
    if (isNaN(premiumAmount) || premiumAmount <= 0) {
      console.error("Validation failed: Invalid premium amount");
      return;
    }

    if (formData.estimated_maturity_amount) {
      const maturityAmount = parseFloat(formData.estimated_maturity_amount);
      if (isNaN(maturityAmount) || maturityAmount < 0) {
        console.error("Validation failed: Invalid maturity amount");
        return;
      }
    }

    if (formData.total_tenure_months) {
      const tenure = parseInt(formData.total_tenure_months);
      if (isNaN(tenure) || tenure <= 0) {
        console.error("Validation failed: Invalid tenure");
        return;
      }
    }

    try {
      const policyData: CreatePolicyInput = {
        name: formData.name.trim(),
        company_provider: formData.company_provider.trim(),
        policy_type_id: formData.policy_type_id,
        policy_number: formData.policy_number?.trim() || undefined,
        premium_amount: premiumAmount,
        payment_frequency: formData.payment_frequency,
        start_date: formData.start_date,
        maturity_date: formData.maturity_date || undefined,
        total_tenure_months: formData.total_tenure_months
          ? parseInt(formData.total_tenure_months)
          : undefined,
        nominee_name: formData.nominee_name?.trim() || undefined,
        notes: formData.notes?.trim() || undefined,
        has_maturity_benefit: formData.has_maturity_benefit,
        estimated_maturity_amount: formData.estimated_maturity_amount
          ? parseFloat(formData.estimated_maturity_amount)
          : undefined,
        reminder_enabled: formData.reminder_enabled,
      };

      console.log("Submitting policy data:", policyData);
      await onAddPolicy(policyData);
      resetForm();
      onOpenChange(false);
    } catch (error) {
      console.error("Error in handleSubmit - Raw:", error);
      console.error(
        "Error in handleSubmit - Stringified:",
        JSON.stringify(error, Object.getOwnPropertyNames(error), 2),
      );
      console.error(
        "Error in handleSubmit - Message:",
        error instanceof Error ? error.message : String(error),
      );
      // Error is handled by the mutation's onError callback
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      company_provider: "",
      policy_type_id: "",
      policy_number: "",
      premium_amount: "",
      payment_frequency: "monthly",
      start_date: "",
      maturity_date: "",
      total_tenure_months: "",
      nominee_name: "",
      notes: "",
      has_maturity_benefit: false,
      estimated_maturity_amount: "",
      reminder_enabled: true,
    });
    setSelectedPolicyType(null);
    setNextDueDate("");
  };

  const frequencyOptions = [
    { value: "monthly", label: "Monthly" },
    { value: "quarterly", label: "Quarterly (3 months)" },
    { value: "half_yearly", label: "Half-Yearly (6 months)" },
    { value: "twice", label: "Twice (as needed)" },
    { value: "yearly", label: "Yearly" },
    { value: "one_time", label: "One-Time Payment" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-white/95 backdrop-blur-sm border-white/20 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Add New Policy
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Basic Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Policy Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="e.g., LIC Jeevan Anand"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company/Provider *</Label>
                <Input
                  id="company"
                  value={formData.company_provider}
                  onChange={(e) =>
                    handleInputChange("company_provider", e.target.value)
                  }
                  placeholder="e.g., LIC, SBI Life, HDFC ERGO"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="policy_type">Policy Type *</Label>
                <Select
                  value={formData.policy_type_id}
                  onValueChange={(value) =>
                    handleInputChange("policy_type_id", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select policy type" />
                  </SelectTrigger>
                  <SelectContent>
                    {policyTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div className="flex items-center gap-2">
                          <span>{type.icon}</span>
                          <span>{type.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="policy_number">Policy Number (Optional)</Label>
                <Input
                  id="policy_number"
                  value={formData.policy_number}
                  onChange={(e) =>
                    handleInputChange("policy_number", e.target.value)
                  }
                  placeholder="e.g., 123456789"
                />
              </div>
            </div>
          </div>

          {/* Premium Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Premium Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="premium_amount">Premium Amount (₹) *</Label>
                <Input
                  id="premium_amount"
                  type="number"
                  value={formData.premium_amount}
                  onChange={(e) =>
                    handleInputChange("premium_amount", e.target.value)
                  }
                  placeholder="25000"
                  required
                  min="1"
                  step="0.01"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_frequency">Payment Frequency *</Label>
                <Select
                  value={formData.payment_frequency}
                  onValueChange={(value: PaymentFrequency) =>
                    handleInputChange("payment_frequency", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Dates and Duration */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Dates & Duration
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) =>
                    handleInputChange("start_date", e.target.value)
                  }
                  required
                />
              </div>

              {nextDueDate && (
                <div className="space-y-2">
                  <Label htmlFor="next_due">
                    Next Due Date (Auto-calculated)
                  </Label>
                  <Input
                    id="next_due"
                    type="date"
                    value={nextDueDate}
                    disabled
                    className="bg-gray-50"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="total_tenure">
                  Total Tenure (Months - Optional)
                </Label>
                <Input
                  id="total_tenure"
                  type="number"
                  value={formData.total_tenure_months}
                  onChange={(e) =>
                    handleInputChange("total_tenure_months", e.target.value)
                  }
                  placeholder="240"
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maturity_date">Maturity Date (Optional)</Label>
                <Input
                  id="maturity_date"
                  type="date"
                  value={formData.maturity_date}
                  onChange={(e) =>
                    handleInputChange("maturity_date", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          {/* Maturity Benefits */}
          {selectedPolicyType?.is_maturity_applicable && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="has_maturity_benefit"
                  checked={formData.has_maturity_benefit}
                  onCheckedChange={(checked) =>
                    handleInputChange("has_maturity_benefit", checked)
                  }
                />
                <Label htmlFor="has_maturity_benefit" className="font-medium">
                  Track Maturity Benefit (e.g., "Pay till 2025, receive in
                  2035")
                </Label>
              </div>

              {formData.has_maturity_benefit && (
                <div className="space-y-2">
                  <Label htmlFor="estimated_maturity_amount">
                    Estimated Maturity Amount (₹)
                  </Label>
                  <Input
                    id="estimated_maturity_amount"
                    type="number"
                    value={formData.estimated_maturity_amount}
                    onChange={(e) =>
                      handleInputChange(
                        "estimated_maturity_amount",
                        e.target.value,
                      )
                    }
                    placeholder="500000"
                    min="0"
                    step="0.01"
                  />
                </div>
              )}
            </div>
          )}

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Additional Information
            </h3>

            <div className="space-y-2">
              <Label htmlFor="nominee_name">Nominee Name (Optional)</Label>
              <Input
                id="nominee_name"
                value={formData.nominee_name}
                onChange={(e) =>
                  handleInputChange("nominee_name", e.target.value)
                }
                placeholder="e.g., John Doe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                placeholder="Any additional notes about this policy..."
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="reminder_enabled"
                checked={formData.reminder_enabled}
                onCheckedChange={(checked) =>
                  handleInputChange("reminder_enabled", checked)
                }
              />
              <Label htmlFor="reminder_enabled">Enable Premium Reminders</Label>
            </div>
          </div>

          {/* Summary Card */}
          {formData.premium_amount && formData.payment_frequency && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">
                Policy Summary
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Premium Amount</p>
                  <p className="font-semibold text-blue-600">
                    ₹
                    {parseFloat(
                      formData.premium_amount || "0",
                    ).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Frequency</p>
                  <p className="font-semibold text-purple-600">
                    {
                      frequencyOptions.find(
                        (f) => f.value === formData.payment_frequency,
                      )?.label
                    }
                  </p>
                </div>
                {nextDueDate && (
                  <div>
                    <p className="text-gray-600">Next Due Date</p>
                    <p className="font-semibold text-green-600">
                      {new Date(nextDueDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {formData.has_maturity_benefit &&
                  formData.estimated_maturity_amount && (
                    <div>
                      <p className="text-gray-600">Estimated Maturity</p>
                      <p className="font-semibold text-orange-600">
                        ₹
                        {parseFloat(
                          formData.estimated_maturity_amount,
                        ).toLocaleString()}
                      </p>
                    </div>
                  )}
              </div>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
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
              disabled={
                !formData.name ||
                !formData.company_provider ||
                !formData.policy_type_id ||
                !formData.premium_amount
              }
            >
              Add Policy
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddPolicyDialog;
