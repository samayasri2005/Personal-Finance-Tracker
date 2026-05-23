import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCreditCards } from "@/hooks/useCreditCards";
import { User } from "@supabase/supabase-js";
import AddCreditCardDialog from "./AddCreditCardDialog";
import CreditCardSummaryCard from "./CreditCardSummaryCard";
import {
  Plus,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Edit,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface CreditCardManagementProps {
  user: User | null;
}

const CreditCardManagement = ({ user }: CreditCardManagementProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const { toast } = useToast();

  const {
    creditCards,
    alerts,
    creditCardSummary,
    loading,
    createCreditCard,
    updateCreditCard,
    deleteCreditCard,
    makePayment,
    markAlertAsRead,
  } = useCreditCards(user);

  const handleMakePayment = async (cardId: string, amount: number) => {
    try {
      await makePayment(cardId, amount);
    } catch (error) {
      console.error("Error making payment:", error);
    }
  };

  const handleAddTransaction = (cardId: string) => {
    // TODO: Implement add transaction dialog
    console.log("Add transaction for card:", cardId);
  };

  const handleEditCard = (card: any) => {
    setEditingCard(card);
    setShowEditDialog(true);
  };

  const handleDeleteCard = async (cardId: string, cardName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${cardName}"? This action cannot be undone.`,
      )
    ) {
      try {
        if (deleteCreditCard) {
          await deleteCreditCard(cardId);
          toast({
            title: "Credit Card Deleted",
            description: `${cardName} has been deleted successfully.`,
          });
        }
      } catch (error) {
        console.error("Error deleting credit card:", error);
        toast({
          title: "Error",
          description: "Failed to delete credit card. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleUpdateCard = async (cardId: string, updates: any) => {
    try {
      if (updateCreditCard) {
        await updateCreditCard(cardId, updates);
        setShowEditDialog(false);
        setEditingCard(null);
        toast({
          title: "Credit Card Updated",
          description: "Credit card details have been updated successfully.",
        });
      }
    } catch (error) {
      console.error("Error updating credit card:", error);
      toast({
        title: "Error",
        description: "Failed to update credit card. Please try again.",
        variant: "destructive",
      });
    }
  };

  const totalCreditLimit = creditCards.reduce(
    (sum, card) => sum + card.credit_limit,
    0,
  );
  const totalCurrentBalance = creditCards.reduce(
    (sum, card) => sum + card.current_balance,
    0,
  );
  const totalAvailableCredit = totalCreditLimit - totalCurrentBalance;
  const overallUtilization =
    totalCreditLimit > 0 ? (totalCurrentBalance / totalCreditLimit) * 100 : 0;

  const cardsNearLimit = creditCardSummary.filter(
    (s) => s.currentUtilization >= 80,
  );
  const cardsDueSoon = creditCardSummary.filter(
    (s) => s.status === "due_soon" || s.status === "overdue",
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading credit cards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Credit Cards</h1>
          <p className="text-gray-600 mt-1">
            Manage your credit cards, track spending, and schedule payments
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Credit Card
        </Button>
      </div>

      {/* Credit Card Alerts */}
      {alerts.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <CardTitle className="text-orange-800">
                Credit Card Alerts
              </CardTitle>
              <Badge variant="destructive" className="ml-2">
                {alerts.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between p-3 bg-white rounded-lg border"
              >
                <div>
                  <p className="font-medium text-sm">{alert.message}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(alert.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markAlertAsRead(alert.id)}
                >
                  Dismiss
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Credit Limit
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalCreditLimit)}
                </p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Available Credit
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalAvailableCredit)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Current Balance
                </p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(totalCurrentBalance)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            overallUtilization >= 80
              ? "border-red-200 bg-red-50"
              : overallUtilization >= 60
                ? "border-yellow-200 bg-yellow-50"
                : "border-green-200 bg-green-50",
          )}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Overall Utilization
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold",
                    overallUtilization >= 80
                      ? "text-red-600"
                      : overallUtilization >= 60
                        ? "text-yellow-600"
                        : "text-green-600",
                  )}
                >
                  {overallUtilization.toFixed(1)}%
                </p>
              </div>
              <AlertTriangle
                className={cn(
                  "w-8 h-8",
                  overallUtilization >= 80
                    ? "text-red-600"
                    : overallUtilization >= 60
                      ? "text-yellow-600"
                      : "text-green-600",
                )}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Alerts */}
      {(cardsNearLimit.length > 0 || cardsDueSoon.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cardsNearLimit.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <span className="font-medium text-yellow-800">
                    High Utilization
                  </span>
                </div>
                <p className="text-sm text-yellow-700">
                  {cardsNearLimit.length} card
                  {cardsNearLimit.length > 1 ? "s" : ""} above 80% utilization
                </p>
              </CardContent>
            </Card>
          )}

          {cardsDueSoon.length > 0 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-orange-600" />
                  <span className="font-medium text-orange-800">
                    Payments Due
                  </span>
                </div>
                <p className="text-sm text-orange-700">
                  {cardsDueSoon.length} payment
                  {cardsDueSoon.length > 1 ? "s" : ""} due soon
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Credit Cards Grid */}
      {creditCards.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Credit Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creditCardSummary.map((summary) => (
              <CreditCardSummaryCard
                key={summary.card.id}
                summary={summary}
                onMakePayment={handleMakePayment}
                onAddTransaction={handleAddTransaction}
                onEdit={() => handleEditCard(summary.card)}
                onDelete={() =>
                  handleDeleteCard(summary.card.id, summary.card.name)
                }
              />
            ))}
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CreditCard className="w-16 h-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Credit Cards Yet
            </h3>
            <p className="text-gray-600 text-center mb-6 max-w-md">
              Add your credit cards to track spending, monitor limits, and get
              payment reminders.
            </p>
            <Button onClick={() => setShowAddDialog(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Your First Credit Card
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Credit Card Dialog */}
      <AddCreditCardDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onCreateCard={createCreditCard}
      />
    </div>
  );
};

export default CreditCardManagement;
