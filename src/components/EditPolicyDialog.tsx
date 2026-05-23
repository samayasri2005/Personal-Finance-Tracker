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
import {
  UpdatePolicyInput,
  Policy,
  PolicyType,
  PaymentFrequency,
} from "@/types/policy";

interface EditPolicyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdatePolicy: (policy: UpdatePolicyInput) => Promise<void>;
  policy: Policy | null;
  policyTypes: PolicyType[];
}

const EditPolicyDialog = ({
  open,
  onOpenChange,
  onUpdatePolicy,
  policy,
  policyTypes,
}: EditPolicyDialogProps) => {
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

  // Initialize form with policy data when dialog opens
  useEffect(() => {
    if (policy && open) {
      setFormData({
        name: policy.name,
        company_provider: policy.company_provider,
        policy_type_id: policy.policy_type_id,
        policy_number: policy.policy_number || "",
        premium_amount: policy.premium_amount.toString(),
        payment_frequency: policy.payment_frequency,
        start_date: policy.start_date,
        maturity_date: policy.maturity_date || "",
        total_tenure_months: policy.total_tenure_months?.toString() || "",
        nominee_name: policy.nominee_name || "",
        notes: policy.notes || "",
        has_maturity_benefit: policy.has_maturity_benefit,
        estimated_maturity_amount:
          policy.estimated_maturity_amount?.toString() || "",
        reminder_enabled: policy.reminder_enabled,
      });

      const policyType = policyTypes.find(
        (pt) => pt.id === policy.policy_type_id,
      );
      setSelectedPolicyType(policyType || null);
    }
  }, [policy, open, policyTypes]);

  // Update selected policy type when policy_type_id changes
  useEffect(() => {
    if (formData.policy_type_id) {
      const policyType = policyTypes.find(
        (pt) => pt.id === formData.policy_type_id,
      );
      setSelectedPolicyType(policyType || null);
    }
  }, [formData.policy_type_id, policyTypes]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !policy ||
      !formData.name ||
      !formData.company_provider ||
      !formData.policy_type_id ||
      !formData.premium_amount ||
      !formData.start_date
    ) {
      return;
    }

    const updateData: UpdatePolicyInput = {
      id: policy.id,
      name: formData.name,
      company_provider: formData.company_provider,
      policy_type_id: formData.policy_type_id,
      policy_number: formData.policy_number || undefined,
      premium_amount: parseFloat(formData.premium_amount),
      payment_frequency: formData.payment_frequency,
      start_date: formData.start_date,
      maturity_date: formData.maturity_date || undefined,
      total_tenure_months: formData.total_tenure_months
        ? parseInt(formData.total_tenure_months)
        : undefined,
      nominee_name: formData.nominee_name || undefined,
      notes: formData.notes || undefined,
      has_maturity_benefit: formData.has_maturity_benefit,
      estimated_maturity_amount: formData.estimated_maturity_amount
        ? parseFloat(formData.estimated_maturity_amount)
        : undefined,
      reminder_enabled: formData.reminder_enabled,
    };

    await onUpdatePolicy(updateData);
    onOpenChange(false);
  };

  const frequencyOptions = [
    { value: "monthly", label: "Monthly" },
    { value: "quarterly", label: "Quarterly (3 months)" },
    { value: "half_yearly", label: "Half-Yearly (6 months)" },
    { value: "yearly", label: "Yearly" },
    { value: "one_time", label: "One-Time Payment" },
  ];

  if (!policy) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-white/95 backdrop-blur-sm border-white/20 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Edit Policy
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
                <Label htmlFor="policy_number">Policy Number</Label>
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

              <div className="space-y-2">
                <Label htmlFor="maturity_date">Maturity Date</Label>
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

            <div className="space-y-2">
              <Label htmlFor="total_tenure">Total Tenure (Months)</Label>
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
                  Track Maturity Benefit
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
              <Label htmlFor="nominee_name">Nominee Name</Label>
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
              <Label htmlFor="notes">Notes</Label>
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
              Update Policy
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPolicyDialog;
