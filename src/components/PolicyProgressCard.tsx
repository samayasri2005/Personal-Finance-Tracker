import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  MoreVertical,
  Calendar,
  CreditCard,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Target,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Policy } from "@/types/policy";
import { usePolicyProgress } from "@/hooks/usePolicies";

interface PolicyProgressCardProps {
  policy: Policy;
  onPaymentClick: () => void;
  onEditClick: () => void;
  onViewTransactions: () => void;
  onDeleteClick: () => void;
}

const PolicyProgressCard = ({
  policy,
  onPaymentClick,
  onEditClick,
  onViewTransactions,
  onDeleteClick,
}: PolicyProgressCardProps) => {
  const progress = usePolicyProgress(policy);
  const [isExpanded, setIsExpanded] = useState(false);

  const isOverdue = new Date(policy.next_due_date) < new Date();
  const isDueSoon =
    !isOverdue &&
    new Date(policy.next_due_date) <=
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const nextDueDate = new Date(policy.next_due_date);
  const daysUntilDue = Math.ceil(
    (nextDueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
  );

  const getStatusColor = () => {
    if (policy.status === "matured") return "bg-green-100 text-green-800";
    if (policy.status === "cancelled") return "bg-red-100 text-red-800";
    if (policy.status === "lapsed") return "bg-gray-100 text-gray-800";
    if (isOverdue) return "bg-red-100 text-red-800";
    if (isDueSoon) return "bg-yellow-100 text-yellow-800";
    return "bg-green-100 text-green-800";
  };

  const getStatusIcon = () => {
    if (policy.status === "matured")
      return <CheckCircle2 className="h-3 w-3" />;
    if (policy.status === "cancelled" || policy.status === "lapsed")
      return <AlertCircle className="h-3 w-3" />;
    if (isOverdue) return <AlertCircle className="h-3 w-3" />;
    if (isDueSoon) return <Clock className="h-3 w-3" />;
    return <CheckCircle2 className="h-3 w-3" />;
  };

  const getStatusText = () => {
    if (policy.status === "matured") return "Matured";
    if (policy.status === "cancelled") return "Cancelled";
    if (policy.status === "lapsed") return "Lapsed";
    if (isOverdue) return `Overdue by ${Math.abs(daysUntilDue)} days`;
    if (isDueSoon) return `Due in ${daysUntilDue} days`;
    return "Active";
  };

  const calculateMaturityInfo = () => {
    if (!policy.maturity_date) return null;

    const maturityDate = new Date(policy.maturity_date);
    const monthsUntilMaturity = Math.ceil(
      (maturityDate.getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24 * 30),
    );

    return {
      monthsUntilMaturity,
      maturityDate: maturityDate.toLocaleDateString(),
      estimatedAmount: policy.estimated_maturity_amount || 0,
    };
  };

  const maturityInfo = calculateMaturityInfo();

  return (
    <Card className="p-4 bg-white/90 backdrop-blur-sm border-white/20 hover:shadow-lg transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{policy.policy_type?.icon || "📋"}</span>
            <h3 className="font-semibold text-gray-800 text-sm">
              {policy.name}
            </h3>
          </div>
          <p className="text-xs text-gray-600">{policy.company_provider}</p>
          {policy.policy_number && (
            <p className="text-xs text-gray-500">
              Policy: {policy.policy_number}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Badge className={getStatusColor()}>
            {getStatusIcon()}
            <span className="ml-1 text-xs">{getStatusText()}</span>
          </Badge>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onPaymentClick}>
                <CreditCard className="h-4 w-4 mr-2" />
                Record Payment
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onViewTransactions}>
                <TrendingUp className="h-4 w-4 mr-2" />
                View Transactions
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onEditClick}>
                Edit Policy
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={onDeleteClick}
                className="text-red-600"
              >
                Delete Policy
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Premium and Due Date Info */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-gray-600">Premium Amount</p>
          <p className="font-bold text-blue-600">
            ₹{policy.premium_amount.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {policy.payment_frequency.replace("_", " ")}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Next Due</p>
          <p
            className={`font-bold ${isOverdue ? "text-red-600" : isDueSoon ? "text-yellow-600" : "text-green-600"}`}
          >
            {nextDueDate.toLocaleDateString()}
          </p>
          <p className="text-xs text-gray-500">
            {daysUntilDue > 0
              ? `In ${daysUntilDue} days`
              : `${Math.abs(daysUntilDue)} days ago`}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      {progress > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-600">Progress</p>
            <p className="text-xs font-medium text-gray-800">
              {Math.round(progress)}%
            </p>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      {/* Payment Summary */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-gray-600">Total Paid</p>
          <p className="font-semibold text-gray-800">
            ₹{policy.total_premiums_paid.toLocaleString()}
          </p>
        </div>
        {policy.has_maturity_benefit && policy.estimated_maturity_amount && (
          <div>
            <p className="text-xs text-gray-600">Est. Maturity</p>
            <p className="font-semibold text-green-600">
              ₹{policy.estimated_maturity_amount.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {/* Maturity Information */}
      {maturityInfo && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-3 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-purple-600" />
            <p className="text-sm font-medium text-purple-800">
              Maturity Benefits
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-gray-600">Maturity Date</p>
              <p className="font-semibold text-purple-600">
                {maturityInfo.maturityDate}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Expected Amount</p>
              <p className="font-semibold text-purple-600">
                ₹{maturityInfo.estimatedAmount.toLocaleString()}
              </p>
            </div>
          </div>
          {maturityInfo.monthsUntilMaturity > 0 && (
            <p className="text-xs text-gray-600 mt-1">
              {maturityInfo.monthsUntilMaturity} months until maturity
            </p>
          )}
        </div>
      )}

      {/* Expand/Collapse for additional details */}
      {(policy.nominee_name || policy.notes) && (
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full text-xs h-8"
          >
            {isExpanded ? "Show Less" : "Show More Details"}
          </Button>

          {isExpanded && (
            <div className="mt-2 space-y-2 text-xs">
              {policy.nominee_name && (
                <div>
                  <p className="text-gray-600">Nominee</p>
                  <p className="font-medium text-gray-800">
                    {policy.nominee_name}
                  </p>
                </div>
              )}
              {policy.notes && (
                <div>
                  <p className="text-gray-600">Notes</p>
                  <p className="text-gray-800">{policy.notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 mt-3">
        <Button
          onClick={onPaymentClick}
          size="sm"
          className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white text-xs h-8"
          disabled={policy.status !== "active"}
        >
          <CreditCard className="h-3 w-3 mr-1" />
          Pay Premium
        </Button>
        <Button
          onClick={onViewTransactions}
          variant="outline"
          size="sm"
          className="flex-1 text-xs h-8"
        >
          <TrendingUp className="h-3 w-3 mr-1" />
          History
        </Button>
      </div>
    </Card>
  );
};

export default PolicyProgressCard;
