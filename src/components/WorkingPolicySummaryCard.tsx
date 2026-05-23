import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Calendar,
  AlertCircle,
  TrendingUp,
  Target,
  ArrowRight,
  Clock,
  DollarSign,
  Plus,
} from "lucide-react";
import { usePolicySummary, usePoliciesDueSoon } from "@/hooks/usePolicies";

interface WorkingPolicySummaryCardProps {
  onNavigateToPolicies: () => void;
}

const WorkingPolicySummaryCard = ({
  onNavigateToPolicies,
}: WorkingPolicySummaryCardProps) => {
  const {
    data: summary,
    isLoading: summaryLoading,
    error: summaryError,
  } = usePolicySummary();
  const { data: policiesDue = [], isLoading: policiesDueLoading } =
    usePoliciesDueSoon(30);

  // Handle error case with fallback UI
  if (summaryError) {
    return (
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-800">Policy Manager</h3>
              <p className="text-sm text-purple-600">
                Insurance & Policy Tracking
              </p>
            </div>
          </div>
        </div>

        <div className="text-center py-4">
          <Shield className="h-12 w-12 text-purple-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">Database not set up yet</p>
          <Button
            onClick={onNavigateToPolicies}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          >
            Set Up Policy Manager
          </Button>
        </div>
      </Card>
    );
  }

  if (summaryLoading) {
    return (
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4 w-48"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-32"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="h-4 bg-gray-200 rounded w-40"></div>
          </div>
        </div>
      </Card>
    );
  }

  if (!summary || summary.total_active_policies === 0) {
    return (
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-800">Policy Manager</h3>
              <p className="text-sm text-purple-600">
                Track your insurance policies
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onNavigateToPolicies}
            className="text-purple-600 hover:text-purple-700 hover:bg-purple-100"
          >
            View All <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        <div className="text-center py-4">
          <Shield className="h-12 w-12 text-purple-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">No policies added yet</p>
          <Button
            onClick={onNavigateToPolicies}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Policy
          </Button>
        </div>
      </Card>
    );
  }

  const overduePolicies = policiesDue.filter((p) => p.is_overdue);
  const dueSoonPolicies = policiesDue.filter((p) => !p.is_overdue);

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-600 rounded-lg">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-purple-800">Policy Manager</h3>
            <p className="text-sm text-purple-600">
              {summary.total_active_policies} active policies
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNavigateToPolicies}
          className="text-purple-600 hover:text-purple-700 hover:bg-purple-100"
        >
          View All <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="p-3 bg-white/70 rounded-lg border border-white/50">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="h-4 w-4 text-green-600" />
            <p className="text-xs text-gray-600">This Month Due</p>
          </div>
          <p className="text-lg font-bold text-green-700">
            ₹{summary.premiums_due_this_month.toLocaleString()}
          </p>
        </div>

        <div className="p-3 bg-white/70 rounded-lg border border-white/50">
          <div className="flex items-center gap-2 mb-1">
            <Target className="h-4 w-4 text-purple-600" />
            <p className="text-xs text-gray-600">Upcoming Maturities</p>
          </div>
          <p className="text-lg font-bold text-purple-700">
            {summary.upcoming_maturities}
          </p>
        </div>
      </div>

      {/* Alerts Section */}
      {(overduePolicies.length > 0 || dueSoonPolicies.length > 0) && (
        <div className="space-y-2 mb-4">
          {overduePolicies.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <p className="text-sm font-semibold text-red-800">
                  Overdue Premiums
                </p>
                <Badge variant="destructive" className="text-xs">
                  {overduePolicies.length}
                </Badge>
              </div>
              <div className="space-y-1">
                {overduePolicies.slice(0, 2).map((policy) => (
                  <div
                    key={policy.policy_id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-red-700 font-medium">
                      {policy.policy_name}
                    </span>
                    <span className="text-red-600">
                      ₹{policy.premium_amount.toLocaleString()}
                    </span>
                  </div>
                ))}
                {overduePolicies.length > 2 && (
                  <p className="text-xs text-red-600">
                    +{overduePolicies.length - 2} more overdue
                  </p>
                )}
              </div>
            </div>
          )}

          {dueSoonPolicies.length > 0 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-yellow-600" />
                <p className="text-sm font-semibold text-yellow-800">
                  Due Soon
                </p>
                <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                  {dueSoonPolicies.length}
                </Badge>
              </div>
              <div className="space-y-1">
                {dueSoonPolicies.slice(0, 2).map((policy) => (
                  <div
                    key={policy.policy_id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-yellow-700 font-medium">
                      {policy.policy_name}
                    </span>
                    <div className="text-right">
                      <div className="text-yellow-600">
                        ₹{policy.premium_amount.toLocaleString()}
                      </div>
                      <div className="text-yellow-500">
                        {policy.days_until > 0
                          ? `In ${policy.days_until} days`
                          : "Today"}
                      </div>
                    </div>
                  </div>
                ))}
                {dueSoonPolicies.length > 2 && (
                  <p className="text-xs text-yellow-600">
                    +{dueSoonPolicies.length - 2} more due soon
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* No alerts - show positive summary */}
      {overduePolicies.length === 0 && dueSoonPolicies.length === 0 && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg mb-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <p className="text-sm font-semibold text-green-800">
              All Up to Date
            </p>
          </div>
          <p className="text-xs text-green-700">
            All your policies are current. Total paid this year: ₹
            {summary.total_premiums_paid_this_year.toLocaleString()}
          </p>
        </div>
      )}

      {/* Quick Action */}
      <div className="pt-4 border-t border-white/50">
        <Button
          onClick={onNavigateToPolicies}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          size="sm"
        >
          <Shield className="h-4 w-4 mr-2" />
          Manage Policies
        </Button>
      </div>
    </Card>
  );
};

export default WorkingPolicySummaryCard;
