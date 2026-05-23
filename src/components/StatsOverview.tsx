
import { TrendingUp, Target, History, PiggyBank } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsOverviewProps {
  totalSaved: number;
  totalTarget: number;
  totalTransactions: number;
  goalsCount: number;
}

const StatsOverview = ({ totalSaved, totalTarget, totalTransactions, goalsCount }: StatsOverviewProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const stats = [
    {
      title: "Total Saved",
      value: formatCurrency(totalSaved),
      icon: PiggyBank,
      color: "from-green-500 to-emerald-600",
      bgColor: "from-green-50 to-emerald-50"
    },
    {
      title: "Total Target",
      value: formatCurrency(totalTarget),
      icon: Target,
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-50"
    },
    {
      title: "Overall Progress",
      value: `${Math.round(overallProgress)}%`,
      icon: TrendingUp,
      color: "from-purple-500 to-purple-600",
      bgColor: "from-purple-50 to-purple-50"
    },
    {
      title: "Total Transactions",
      value: totalTransactions.toString(),
      icon: History,
      color: "from-orange-500 to-orange-600",
      bgColor: "from-orange-50 to-orange-50"
    }
  ];

  if (goalsCount === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-white/20">
            <CardContent className="p-6">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <Icon className={`w-6 h-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsOverview;
