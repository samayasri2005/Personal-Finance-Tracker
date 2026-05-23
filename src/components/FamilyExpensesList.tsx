import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  Clock,
  DollarSign,
  Calendar,
  Users,
  AlertCircle,
} from "lucide-react";
import { FamilyExpense, FamilyMember } from "@/types/family";
import { format } from "date-fns";
import { useFamilyContext } from "@/contexts/FamilyContext";

interface FamilyExpensesListProps {
  expenses: FamilyExpense[];
  familyMembers: FamilyMember[];
  canApprove: boolean;
  canSettle: boolean;
}

const FamilyExpensesList: React.FC<FamilyExpensesListProps> = ({
  expenses,
  familyMembers,
  canApprove,
  canSettle,
}) => {
  const { approveFamilyExpense, settleFamilyExpense } = useFamilyContext();

  const getMemberDisplayName = (userId: string) => {
    const member = familyMembers.find((m) => m.user_id === userId);
    return member?.display_name || member?.email.split("@")[0] || "Unknown";
  };

  const getSplitStatusBadge = (split: any) => {
    if (split.is_paid) {
      return (
        <Badge variant="secondary" className="text-xs">
          Paid
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-xs">
        Pending
      </Badge>
    );
  };

  const handleApprove = async (expenseId: string) => {
    await approveFamilyExpense(expenseId);
  };

  const handleSettle = async (expenseId: string, memberId: string) => {
    await settleFamilyExpense(expenseId, memberId);
  };

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No family expenses yet</p>
          <p className="text-sm text-gray-400 mt-2">
            Add your first family expense to get started
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {expenses.map((expense) => (
        <Card key={expense.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">
                    {expense.description}
                  </CardTitle>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(expense.expense_date), "MMM dd, yyyy")}
                    <span>•</span>
                    Paid by {getMemberDisplayName(expense.paid_by)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">
                  ₹{expense.amount.toLocaleString()}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  {expense.is_approved ? (
                    <Badge
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      Approved
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <Clock className="w-3 h-3" />
                      Pending Approval
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {/* Split Details */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">
                  Split Details ({expense.split_type})
                </span>
              </div>

              <div className="grid gap-2">
                {expense.split_details.map((split, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-medium">
                        {getMemberDisplayName(split.member_id)}
                      </span>
                      {getSplitStatusBadge(split)}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">
                        ₹{split.amount.toLocaleString()}
                      </span>
                      {canSettle && !split.is_paid && expense.is_approved && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleSettle(expense.id, split.member_id)
                          }
                        >
                          Mark Paid
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {expense.tags && expense.tags.length > 0 && (
                    <div className="flex items-center gap-1">
                      {expense.tags.slice(0, 3).map((tag, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                      {expense.tags.length > 3 && (
                        <span className="text-xs">
                          +{expense.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!expense.is_approved && canApprove && (
                    <Button
                      size="sm"
                      onClick={() => handleApprove(expense.id)}
                      className="flex items-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </Button>
                  )}

                  {expense.receipt_url && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(expense.receipt_url, "_blank")}
                    >
                      View Receipt
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default FamilyExpensesList;
