import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Plus,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Calendar,
  Trash2,
} from "lucide-react";
import { User } from "@supabase/supabase-js";

interface SimpleCreditCardManagementProps {
  user: User | null;
}

const SimpleCreditCardManagement = ({
  user,
}: SimpleCreditCardManagementProps) => {
  const [creditCards, setCreditCards] = useState([
    {
      id: "1",
      name: "HDFC Regalia",
      creditLimit: 200000,
      currentBalance: 45000,
      paymentDueDate: 15,
      minimumPayment: 4500,
      lastPaymentDate: "2024-01-10",
    },
    {
      id: "2",
      name: "SBI SimplyCLICK",
      creditLimit: 150000,
      currentBalance: 28000,
      paymentDueDate: 5,
      minimumPayment: 2800,
      lastPaymentDate: "2024-01-08",
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  const [newCard, setNewCard] = useState({
    name: "",
    creditLimit: "",
    currentBalance: "",
    paymentDueDate: "",
    minimumPayment: "",
  });

  const addCard = () => {
    if (newCard.name && newCard.creditLimit) {
      const card = {
        id: Date.now().toString(),
        name: newCard.name,
        creditLimit: parseFloat(newCard.creditLimit),
        currentBalance: parseFloat(newCard.currentBalance) || 0,
        paymentDueDate: parseInt(newCard.paymentDueDate) || 15,
        minimumPayment: parseFloat(newCard.minimumPayment) || 0,
        lastPaymentDate: null,
      };

      setCreditCards([...creditCards, card]);
      setNewCard({
        name: "",
        creditLimit: "",
        currentBalance: "",
        paymentDueDate: "",
        minimumPayment: "",
      });
      setShowAddForm(false);
    }
  };

  const makePayment = () => {
    if (selectedCard && paymentAmount) {
      const updatedCards = creditCards.map((card) => {
        if (card.id === selectedCard.id) {
          return {
            ...card,
            currentBalance: Math.max(
              0,
              card.currentBalance - parseFloat(paymentAmount),
            ),
            lastPaymentDate: new Date().toISOString().split("T")[0],
          };
        }
        return card;
      });

      setCreditCards(updatedCards);
      setShowPaymentForm(false);
      setSelectedCard(null);
      setPaymentAmount("");
    }
  };

  const deleteCard = (cardId: string) => {
    setCreditCards(creditCards.filter((card) => card.id !== cardId));
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return "text-red-600";
    if (utilization >= 60) return "text-yellow-600";
    return "text-green-600";
  };

  const totalCreditLimit = creditCards.reduce(
    (sum, card) => sum + card.creditLimit,
    0,
  );
  const totalCurrentBalance = creditCards.reduce(
    (sum, card) => sum + card.currentBalance,
    0,
  );
  const totalAvailable = totalCreditLimit - totalCurrentBalance;
  const overallUtilization =
    totalCreditLimit > 0 ? (totalCurrentBalance / totalCreditLimit) * 100 : 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Credit Card Management
          </h1>
          <p className="text-gray-600 mt-1">
            Track spending, payments, and credit utilization
          </p>
        </div>

        <Button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600"
        >
          <Plus className="h-4 w-4" />
          Add Credit Card
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <CreditCard className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-blue-700">Total Cards</p>
              <p className="text-2xl font-bold text-blue-800">
                {creditCards.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-600 rounded-lg">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-green-700">Total Limit</p>
              <p className="text-2xl font-bold text-green-800">
                ₹{totalCreditLimit.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-purple-700">Current Balance</p>
              <p className="text-2xl font-bold text-purple-800">
                ₹{totalCurrentBalance.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-600 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-orange-700">Utilization</p>
              <p
                className={`text-2xl font-bold ${getUtilizationColor(overallUtilization)}`}
              >
                {overallUtilization.toFixed(1)}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Add Card Form */}
      {showAddForm && (
        <Card className="p-6 bg-white border-2 border-blue-200">
          <h3 className="text-lg font-semibold mb-4">Add New Credit Card</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cardName">Card Name</Label>
              <Input
                id="cardName"
                value={newCard.name}
                onChange={(e) =>
                  setNewCard({ ...newCard, name: e.target.value })
                }
                placeholder="e.g., HDFC Regalia"
              />
            </div>
            <div>
              <Label htmlFor="creditLimit">Credit Limit (₹)</Label>
              <Input
                id="creditLimit"
                type="number"
                value={newCard.creditLimit}
                onChange={(e) =>
                  setNewCard({ ...newCard, creditLimit: e.target.value })
                }
                placeholder="200000"
              />
            </div>
            <div>
              <Label htmlFor="currentBalance">Current Balance (₹)</Label>
              <Input
                id="currentBalance"
                type="number"
                value={newCard.currentBalance}
                onChange={(e) =>
                  setNewCard({ ...newCard, currentBalance: e.target.value })
                }
                placeholder="45000"
              />
            </div>
            <div>
              <Label htmlFor="dueDate">Payment Due Date</Label>
              <Input
                id="dueDate"
                type="number"
                min="1"
                max="31"
                value={newCard.paymentDueDate}
                onChange={(e) =>
                  setNewCard({ ...newCard, paymentDueDate: e.target.value })
                }
                placeholder="15"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button onClick={addCard} className="bg-blue-600 hover:bg-blue-700">
              Add Card
            </Button>
            <Button onClick={() => setShowAddForm(false)} variant="outline">
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Payment Form */}
      {showPaymentForm && selectedCard && (
        <Card className="p-6 bg-white border-2 border-green-200">
          <h3 className="text-lg font-semibold mb-4">
            Make Payment - {selectedCard.name}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="paymentAmount">Payment Amount (₹)</Label>
              <Input
                id="paymentAmount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder={`Min: ₹${selectedCard.minimumPayment}`}
              />
              <p className="text-sm text-gray-500 mt-1">
                Current Balance: ₹{selectedCard.currentBalance.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              onClick={makePayment}
              className="bg-green-600 hover:bg-green-700"
            >
              Make Payment
            </Button>
            <Button onClick={() => setShowPaymentForm(false)} variant="outline">
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Credit Cards List */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Your Credit Cards</h3>
        {creditCards.length === 0 ? (
          <Card className="p-8 text-center">
            <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              No credit cards found
            </h3>
            <p className="text-gray-600">
              Start by adding your first credit card.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {creditCards.map((card) => {
              const utilization =
                (card.currentBalance / card.creditLimit) * 100;
              const availableLimit = card.creditLimit - card.currentBalance;

              return (
                <Card
                  key={card.id}
                  className="p-4 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CreditCard className="h-4 w-4 text-blue-600" />
                        <h4 className="font-semibold text-gray-800">
                          {card.name}
                        </h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Due: {card.paymentDueDate}th of month
                      </p>
                    </div>
                    <Button
                      onClick={() => deleteCard(card.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Credit Limit:
                      </span>
                      <span className="font-semibold">
                        ₹{card.creditLimit.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Current Balance:
                      </span>
                      <span className="font-semibold text-red-600">
                        ₹{card.currentBalance.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Available:</span>
                      <span className="font-semibold text-green-600">
                        ₹{availableLimit.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Utilization:
                      </span>
                      <span
                        className={`font-semibold ${getUtilizationColor(utilization)}`}
                      >
                        {utilization.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {utilization >= 80 && (
                    <Alert className="mb-3 border-red-200 bg-red-50">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-700">
                        High utilization! Consider making a payment.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setSelectedCard(card);
                        setShowPaymentForm(true);
                      }}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      size="sm"
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Pay Bill
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleCreditCardManagement;
