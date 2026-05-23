
import { useState } from "react";
import { CheckCircle, AlertCircle, Eye, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalTransaction } from "@/types/financial";

interface ReviewLogsSectionProps {
  externalTransactions: ExternalTransaction[];
  onMarkAsReviewed: (id: string) => Promise<void>;
}

const ReviewLogsSection = ({ externalTransactions, onMarkAsReviewed }: ReviewLogsSectionProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const unreviewed = externalTransactions.filter(t => !t.reviewed);
  const reviewed = externalTransactions.filter(t => t.reviewed);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (externalTransactions.length === 0) {
    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Review Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-gray-600">✅ No external entries to review</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {unreviewed.length > 0 ? (
            <>
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Review Logs
              <Badge variant="destructive" className="ml-2">
                {unreviewed.length} pending
              </Badge>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5 text-green-600" />
              Review Logs
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {unreviewed.length > 0 && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-orange-800 font-medium">
              🔔 {unreviewed.length} new API entries added. Review below
            </p>
          </div>
        )}

        <div className="space-y-3">
          {/* Unreviewed transactions first */}
          {unreviewed.map(transaction => (
            <div key={transaction.id} className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-800">{transaction.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {transaction.source || 'API'}
                      </Badge>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${
                          transaction.type === 'credit' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {transaction.type === 'credit' ? 'Income' : 'Expense'}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex items-center gap-3">
                  <p className={`font-bold ${
                    transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                  <Button
                    size="sm"
                    onClick={() => onMarkAsReviewed(transaction.id)}
                    className="flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    Mark Reviewed
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {/* Reviewed transactions */}
          {reviewed.length > 0 && (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpandedId(expandedId ? null : 'reviewed')}
                className="mb-2 text-gray-600"
              >
                {expandedId === 'reviewed' ? 'Hide' : 'Show'} {reviewed.length} reviewed entries
              </Button>
              
              {expandedId === 'reviewed' && (
                <div className="space-y-2">
                  {reviewed.map(transaction => (
                    <div key={transaction.id} className="p-3 border border-gray-200 bg-gray-50 rounded-lg opacity-75">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">{transaction.description}</p>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {transaction.source || 'API'}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {new Date(transaction.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className={`text-sm font-medium ${
                          transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReviewLogsSection;
