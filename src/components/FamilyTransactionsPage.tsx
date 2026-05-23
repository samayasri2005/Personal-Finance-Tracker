import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRightLeft,
  Send,
  Receive,
  User,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  Users,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { useToast } from "@/hooks/use-toast";
import { User as UserType } from "@supabase/supabase-js";
import { format } from "date-fns";

interface FamilyTransactionsPageProps {
  user: UserType;
}

interface FamilyTransfer {
  id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  note?: string;
  status: "completed";
  created_at: string;
}

const FamilyTransactionsPage: React.FC<FamilyTransactionsPageProps> = ({
  user,
}) => {
  const { familyMembers, currentFamily } = useFamilyContext();
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [transfers, setTransfers] = useState<FamilyTransfer[]>([]);
  const { toast } = useToast();

  // Mock data for demonstration - in real app this would come from the database
  React.useEffect(() => {
    // Simulate some transfer history
    const mockTransfers: FamilyTransfer[] = [
      {
        id: "1",
        from_user_id: user.id,
        to_user_id: familyMembers[0]?.user_id || "user2",
        amount: 500,
        note: "Lunch money",
        status: "completed",
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "2",
        from_user_id: familyMembers[0]?.user_id || "user2",
        to_user_id: user.id,
        amount: 1000,
        note: "Grocery reimbursement",
        status: "completed",
        created_at: new Date(
          Date.now() - 2 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      },
    ];
    setTransfers(mockTransfers);
  }, [user.id, familyMembers]);

  const otherMembers = familyMembers.filter(
    (member) => member.user_id !== user.id,
  );

  const getMemberDisplayName = (userId: string) => {
    const member = familyMembers.find((m) => m.user_id === userId);
    return member?.display_name || member?.email.split("@")[0] || "Unknown";
  };

  const getMemberAvatar = (userId: string) => {
    const member = familyMembers.find((m) => m.user_id === userId);
    return member?.display_name?.[0] || member?.email[0].toUpperCase() || "?";
  };

  const handleSendMoney = async () => {
    if (!selectedRecipient || !transferAmount) {
      toast({
        title: "Invalid Input",
        description: "Please select a recipient and enter an amount.",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(transferAmount);
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount.",
        variant: "destructive",
      });
      return;
    }

    try {
      // In a real app, this would make an API call to create the transfer
      const newTransfer: FamilyTransfer = {
        id: Date.now().toString(),
        from_user_id: user.id,
        to_user_id: selectedRecipient,
        amount: amount,
        note: transferNote || undefined,
        status: "completed",
        created_at: new Date().toISOString(),
      };

      setTransfers((prev) => [newTransfer, ...prev]);

      toast({
        title: "Money Sent",
        description: `₹${amount.toLocaleString()} sent to ${getMemberDisplayName(selectedRecipient)}`,
      });

      // Reset form
      setSelectedRecipient("");
      setTransferAmount("");
      setTransferNote("");
      setShowSendDialog(false);
    } catch (error) {
      console.error("Error sending money:", error);
      toast({
        title: "Error",
        description: "Failed to send money. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Calculate statistics
  const totalSent = transfers
    .filter((t) => t.from_user_id === user.id)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = transfers
    .filter((t) => t.to_user_id === user.id)
    .reduce((sum, t) => sum + t.amount, 0);

  const netTransfer = totalReceived - totalSent;

  const renderTransferCard = (transfer: FamilyTransfer) => {
    const isSent = transfer.from_user_id === user.id;
    const otherUserId = isSent ? transfer.to_user_id : transfer.from_user_id;
    const otherUserName = getMemberDisplayName(otherUserId);
    const otherUserAvatar = getMemberAvatar(otherUserId);

    return (
      <Card key={transfer.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                  {otherUserAvatar}
                </div>
                <div
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${
                    isSent ? "bg-red-500" : "bg-green-500"
                  }`}
                >
                  {isSent ? (
                    <TrendingUp className="w-3 h-3 text-white" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-white" />
                  )}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {isSent ? `To ${otherUserName}` : `From ${otherUserName}`}
                  </span>
                  <Badge
                    variant={isSent ? "outline" : "secondary"}
                    className="text-xs"
                  >
                    {isSent ? "Sent" : "Received"}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(
                    new Date(transfer.created_at),
                    "MMM dd, yyyy • hh:mm a",
                  )}
                </p>
                {transfer.note && (
                  <p className="text-sm text-gray-500 mt-1">
                    "{transfer.note}"
                  </p>
                )}
              </div>
            </div>

            <div className="text-right">
              <p
                className={`text-lg font-semibold ${isSent ? "text-red-600" : "text-green-600"}`}
              >
                {isSent ? "-" : "+"}₹{transfer.amount.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <CheckCircle className="w-3 h-3 text-green-500" />
                Completed
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Family Transactions</h2>
          <p className="text-gray-600">
            Send money to family members instantly
          </p>
        </div>
        <Button
          onClick={() => setShowSendDialog(true)}
          className="flex items-center gap-2"
          disabled={otherMembers.length === 0}
        >
          <Send className="w-4 h-4" />
          Send Money
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Transfers
            </CardTitle>
            <ArrowRightLeft className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transfers.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Money Sent</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₹{totalSent.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">To family members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Money Received
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{totalReceived.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">From family members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Transfer</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${netTransfer >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {netTransfer >= 0 ? "+" : ""}₹
              {Math.abs(netTransfer).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {netTransfer >= 0 ? "Net received" : "Net sent"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transfers.length > 0 ? (
            <div className="space-y-3">{transfers.map(renderTransferCard)}</div>
          ) : (
            <div className="text-center py-8">
              <ArrowRightLeft className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No transactions yet</p>
              <p className="text-sm text-gray-400 mb-4">
                Send money to family members to see transaction history here
              </p>
              {otherMembers.length > 0 && (
                <Button onClick={() => setShowSendDialog(true)}>
                  Send First Transfer
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Send Money Dialog */}
      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Send Money to Family Member
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>From</Label>
              <div className="p-3 bg-gray-50 rounded-lg flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">
                  {user.email?.[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">You</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="recipient">To</Label>
              <Select
                value={selectedRecipient}
                onValueChange={setSelectedRecipient}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select family member" />
                </SelectTrigger>
                <SelectContent>
                  {otherMembers.map((member) => (
                    <SelectItem key={member.user_id} value={member.user_id}>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                          {getMemberAvatar(member.user_id)}
                        </div>
                        <span>{getMemberDisplayName(member.user_id)}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Enter amount"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="note">Note (Optional)</Label>
              <Textarea
                id="note"
                placeholder="What's this for?"
                value={transferNote}
                onChange={(e) => setTransferNote(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowSendDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendMoney}
                disabled={!selectedRecipient || !transferAmount}
                className="flex-1"
              >
                <Send className="w-4 h-4 mr-1" />
                Send Money
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FamilyTransactionsPage;
