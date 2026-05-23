import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertCircle, Clock, CreditCard, Bell, X } from "lucide-react";
import { usePoliciesDueSoon } from "@/hooks/usePolicies";

interface PolicyReminderCardProps {
  onNavigateToPolicies: () => void;
  onMarkAsPaid?: (policyId: string) => void;
}

const PolicyReminderCard = ({
  onNavigateToPolicies,
  onMarkAsPaid,
}: PolicyReminderCardProps) => {
  const { data: policiesDue = [], isLoading } = usePoliciesDueSoon(7); // Next 7 days

  if (isLoading || policiesDue.length === 0) {
    return null;
  }

  const overduePolicies = policiesDue.filter((p) => p.is_overdue);
  const todayPolicies = policiesDue.filter(
    (p) => p.days_until === 0 && !p.is_overdue,
  );
  const upcomingPolicies = policiesDue.filter(
    (p) => p.days_until > 0 && p.days_until <= 7,
  );

  // Prioritize showing overdue first, then today, then upcoming
  const policiesToShow = [
    ...overduePolicies,
    ...todayPolicies,
    ...upcomingPolicies,
  ];

  if (policiesToShow.length === 0) {
    return null;
  }

  const getCardStyle = () => {
    if (overduePolicies.length > 0) {
      return "bg-gradient-to-r from-red-50 to-red-100 border-red-200";
    }
    if (todayPolicies.length > 0) {
      return "bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200";
    }
    return "bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200";
  };

  const getHeaderIcon = () => {
    if (overduePolicies.length > 0) {
      return <AlertCircle className="h-5 w-5 text-red-600" />;
    }
    if (todayPolicies.length > 0) {
      return <Bell className="h-5 w-5 text-orange-600" />;
    }
    return <Clock className="h-5 w-5 text-yellow-600" />;
  };

  const getHeaderText = () => {
    if (overduePolicies.length > 0) {
      return {
        title: "Overdue Premiums",
        subtitle: `${overduePolicies.length} policy${overduePolicies.length > 1 ? "ies" : ""} overdue`,
        color: "text-red-800",
      };
    }
    if (todayPolicies.length > 0) {
      return {
        title: "Premiums Due Today",
        subtitle: `${todayPolicies.length} payment${todayPolicies.length > 1 ? "s" : ""} due`,
        color: "text-orange-800",
      };
    }
    return {
      title: "Upcoming Premiums",
      subtitle: `${upcomingPolicies.length} payment${upcomingPolicies.length > 1 ? "s" : ""} due this week`,
      color: "text-yellow-800",
    };
  };

  const headerInfo = getHeaderText();

  return (
    <Card className={`p-4 ${getCardStyle()}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/70 rounded-lg">{getHeaderIcon()}</div>
          <div>
            <h3 className={`font-semibold ${headerInfo.color}`}>
              {headerInfo.title}
            </h3>
            <p className={`text-sm ${headerInfo.color.replace("800", "600")}`}>
              {headerInfo.subtitle}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNavigateToPolicies}
          className={`${headerInfo.color.replace("800", "600")} hover:bg-white/50`}
        >
          View All
        </Button>
      </div>

      {/* Policy List */}
      <div className="space-y-2">
        {policiesToShow.slice(0, 3).map((policy) => (
          <div
            key={policy.policy_id}
            className="flex items-center justify-between p-3 bg-white/70 rounded-lg border border-white/50"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-gray-800 text-sm">
                  {policy.policy_name}
                </span>
                {policy.is_overdue && (
                  <Badge variant="destructive" className="text-xs">
                    Overdue
                  </Badge>
                )}
                {policy.days_until === 0 && !policy.is_overdue && (
                  <Badge className="bg-orange-100 text-orange-800 text-xs">
                    Due Today
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-600">
                <span>{policy.company_provider}</span>
                <span>₹{policy.premium_amount.toLocaleString()}</span>
                <span>
                  {policy.is_overdue
                    ? `${Math.abs(policy.days_until)} days overdue`
                    : policy.days_until === 0
                      ? "Due today"
                      : `Due in ${policy.days_until} days`}
                </span>
              </div>
            </div>

            {onMarkAsPaid && (
              <Button
                size="sm"
                onClick={() => onMarkAsPaid(policy.policy_id)}
                className="ml-3 bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1"
              >
                <CreditCard className="h-3 w-3 mr-1" />
                Pay
              </Button>
            )}
          </div>
        ))}

        {policiesToShow.length > 3 && (
          <div className="text-center pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onNavigateToPolicies}
              className={`text-xs ${headerInfo.color.replace("800", "600")}`}
            >
              Show {policiesToShow.length - 3} more policies
            </Button>
          </div>
        )}
      </div>

      {/* Quick Action */}
      <div className="mt-3 pt-3 border-t border-white/50">
        <Button
          onClick={onNavigateToPolicies}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          size="sm"
        >
          <Shield className="h-4 w-4 mr-2" />
          Manage All Policies
        </Button>
      </div>
    </Card>
  );
};

export default PolicyReminderCard;
