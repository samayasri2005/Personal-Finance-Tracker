
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface RecentActivityItem {
  id: string;
  type: 'credit' | 'debit';
  description: string;
  amount: number;
  date: string;
  category: string;
  icon: string;
}

interface RecentActivityCardProps {
  recentActivity: RecentActivityItem[];
  filteredSourceId: string | null;
}

const RecentActivityCard = ({ recentActivity, filteredSourceId }: RecentActivityCardProps) => {
  const isMobile = useIsMobile();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (recentActivity.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Recent Activity
          {filteredSourceId && (
            <span className="text-sm font-normal text-gray-600">
              (filtered)
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentActivity.map((activity) => (
            <div key={activity.id} className={`flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors ${isMobile ? 'flex-col gap-2' : ''}`}>
              <div className="text-2xl">{activity.icon}</div>
              <div className={`flex-1 ${isMobile ? 'text-center' : ''}`}>
                <p className="font-medium text-gray-800">{activity.description}</p>
                <p className="text-sm text-gray-500">{activity.category} • {new Date(activity.date).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className={`font-bold ${activity.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                  {activity.type === 'credit' ? '+' : '-'}{formatCurrency(activity.amount)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivityCard;
