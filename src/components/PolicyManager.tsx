import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Search,
  Filter,
  Download,
  AlertCircle,
  TrendingUp,
  Calendar,
  Target,
  FileText,
  DollarSign,
  FileDown,
  Printer,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import AddPolicyDialog from "@/components/AddPolicyDialog";
import PolicyPaymentDialog from "@/components/PolicyPaymentDialog";
import EditPolicyDialog from "@/components/EditPolicyDialog";
import PolicyTransactionDialog from "@/components/PolicyTransactionDialog";
import PolicyProgressCard from "@/components/PolicyProgressCard";
import {
  usePolicies,
  usePolicyTypes,
  usePolicySummary,
  usePolicyMutations,
} from "@/hooks/usePolicies";
import { Policy, PolicyFilters, PolicySearchParams } from "@/types/policy";
import {
  exportPoliciesToCSV,
  generatePolicyListPDF,
} from "@/utils/policyExportUtils";

const PolicyManager = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<PolicyFilters>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [policyToDelete, setPolicyToDelete] = useState<Policy | null>(null);

  const searchParams: PolicySearchParams = {
    query: searchQuery || undefined,
    filters: Object.keys(filters).length > 0 ? filters : undefined,
    sort_by: "next_due_date",
    sort_order: "asc",
  };

  const {
    data: policies = [],
    isLoading: policiesLoading,
    error: policiesError,
  } = usePolicies(searchParams);
  const { data: policyTypes = [], error: policyTypesError } = usePolicyTypes();
  const { data: summary } = usePolicySummary();
  const { createPolicy, updatePolicy, addPolicyTransaction, deletePolicy } =
    usePolicyMutations();

  const handleAddPolicy = async (policyData: any) => {
    try {
      console.log("PolicyManager: Adding policy", policyData);
      await createPolicy.mutateAsync(policyData);
    } catch (error) {
      console.error("PolicyManager: Error adding policy - Raw:", error);
      console.error(
        "PolicyManager: Error adding policy - Stringified:",
        JSON.stringify(error, Object.getOwnPropertyNames(error), 2),
      );
      console.error(
        "PolicyManager: Error adding policy - Message:",
        error instanceof Error ? error.message : String(error),
      );
      // Error is handled by the mutation's onError callback
    }
  };

  const handleAddPayment = async (paymentData: any) => {
    try {
      console.log("PolicyManager: Adding payment", paymentData);
      await addPolicyTransaction.mutateAsync(paymentData);
    } catch (error) {
      console.error("PolicyManager: Error adding payment - Raw:", error);
      console.error(
        "PolicyManager: Error adding payment - Stringified:",
        JSON.stringify(error, Object.getOwnPropertyNames(error), 2),
      );
      console.error(
        "PolicyManager: Error adding payment - Message:",
        error instanceof Error ? error.message : String(error),
      );
      // Error is handled by the mutation's onError callback
    }
  };

  const handleUpdatePolicy = async (policyData: any) => {
    try {
      console.log("PolicyManager: Updating policy", policyData);
      await updatePolicy.mutateAsync(policyData);
      setIsEditDialogOpen(false);
      setEditingPolicy(null);
    } catch (error) {
      console.error("PolicyManager: Error updating policy", error);
      // Error is handled by the mutation's onError callback
    }
  };

  const handleDeletePolicy = async () => {
    if (policyToDelete) {
      await deletePolicy.mutateAsync(policyToDelete.id);
      setDeleteDialogOpen(false);
      setPolicyToDelete(null);
    }
  };

  const openPaymentDialog = (policy: Policy) => {
    setSelectedPolicy(policy);
    setIsPaymentDialogOpen(true);
  };

  const openEditDialog = (policy: Policy) => {
    setEditingPolicy(policy);
    setIsEditDialogOpen(true);
  };

  const openTransactionDialog = (policy: Policy) => {
    setSelectedPolicy(policy);
    setIsTransactionDialogOpen(true);
  };

  const openDeleteDialog = (policy: Policy) => {
    setPolicyToDelete(policy);
    setDeleteDialogOpen(true);
  };

  // Filter policies by status
  const activePolicies = policies.filter((p) => p.status === "active");
  const overduePolicies = activePolicies.filter(
    (p) => new Date(p.next_due_date) < new Date(),
  );
  const dueSoonPolicies = activePolicies.filter((p) => {
    const dueDate = new Date(p.next_due_date);
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return dueDate >= now && dueDate <= weekFromNow;
  });
  const maturedPolicies = policies.filter((p) => p.status === "matured");

  const exportPoliciesToCSVHandler = () => {
    exportPoliciesToCSV(policies);
  };

  const exportPoliciesToPDF = () => {
    generatePolicyListPDF(policies);
  };

  if (policiesError || policyTypesError) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Database Not Set Up
        </h3>
        <p className="text-gray-600 mb-4">
          The policy tables haven't been created yet. Please run the database
          migration first.
        </p>
        <div className="bg-gray-100 rounded-lg p-4 text-left max-w-2xl mx-auto">
          <p className="text-sm text-gray-700 mb-2">
            <strong>To fix this:</strong>
          </p>
          <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
            <li>Open your Supabase dashboard</li>
            <li>Go to the SQL Editor</li>
            <li>Run the policy_management_schema.sql file</li>
            <li>Refresh this page</li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Policy & Insurance Manager
          </h1>
          <p className="text-gray-600 mt-1">
            Track all your policies, premiums, and maturity benefits
          </p>
        </div>

        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={exportPoliciesToCSVHandler}>
                <FileDown className="h-4 w-4 mr-2" />
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportPoliciesToPDF}>
                <Printer className="h-4 w-4 mr-2" />
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600"
          >
            <Plus className="h-4 w-4" />
            Add Policy
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-blue-700">Active Policies</p>
                <p className="text-2xl font-bold text-blue-800">
                  {summary.total_active_policies}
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
                <p className="text-sm text-green-700">Due This Month</p>
                <p className="text-2xl font-bold text-green-800">
                  ₹{summary.premiums_due_this_month.toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Target className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-purple-700">Upcoming Maturities</p>
                <p className="text-2xl font-bold text-purple-800">
                  {summary.upcoming_maturities}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-r from-red-50 to-red-100 border-red-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600 rounded-lg">
                <AlertCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-red-700">Overdue</p>
                <p className="text-2xl font-bold text-red-800">
                  {summary.overdue_premiums}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search policies by name or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          <Select
            value={filters.status?.[0] || "all"}
            onValueChange={(value) =>
              setFilters({
                ...filters,
                status: value && value !== "all" ? [value as any] : undefined,
              })
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="matured">Matured</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="lapsed">Lapsed</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.payment_frequency?.[0] || "all"}
            onValueChange={(value) =>
              setFilters({
                ...filters,
                payment_frequency:
                  value && value !== "all" ? [value as any] : undefined,
              })
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Frequencies</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="half_yearly">Half-Yearly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
              <SelectItem value="one_time">One-Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Policy Lists */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">
            All Policies ({policies.length})
          </TabsTrigger>
          <TabsTrigger value="overdue" className="text-red-600">
            Overdue ({overduePolicies.length})
          </TabsTrigger>
          <TabsTrigger value="due-soon" className="text-yellow-600">
            Due Soon ({dueSoonPolicies.length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Active ({activePolicies.length})
          </TabsTrigger>
          <TabsTrigger value="matured">
            Matured ({maturedPolicies.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <PolicyGrid
            policies={policies}
            isLoading={policiesLoading}
            onPaymentClick={openPaymentDialog}
            onEditClick={openEditDialog}
            onViewTransactions={openTransactionDialog}
            onDeleteClick={openDeleteDialog}
          />
        </TabsContent>

        <TabsContent value="overdue">
          <PolicyGrid
            policies={overduePolicies}
            isLoading={policiesLoading}
            onPaymentClick={openPaymentDialog}
            onEditClick={openEditDialog}
            onViewTransactions={openTransactionDialog}
            onDeleteClick={openDeleteDialog}
          />
        </TabsContent>

        <TabsContent value="due-soon">
          <PolicyGrid
            policies={dueSoonPolicies}
            isLoading={policiesLoading}
            onPaymentClick={openPaymentDialog}
            onEditClick={openEditDialog}
            onViewTransactions={openTransactionDialog}
            onDeleteClick={openDeleteDialog}
          />
        </TabsContent>

        <TabsContent value="active">
          <PolicyGrid
            policies={activePolicies}
            isLoading={policiesLoading}
            onPaymentClick={openPaymentDialog}
            onEditClick={openEditDialog}
            onViewTransactions={openTransactionDialog}
            onDeleteClick={openDeleteDialog}
          />
        </TabsContent>

        <TabsContent value="matured">
          <PolicyGrid
            policies={maturedPolicies}
            isLoading={policiesLoading}
            onPaymentClick={openPaymentDialog}
            onEditClick={openEditDialog}
            onViewTransactions={openTransactionDialog}
            onDeleteClick={openDeleteDialog}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AddPolicyDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddPolicy={handleAddPolicy}
        policyTypes={policyTypes}
      />

      {selectedPolicy && (
        <PolicyPaymentDialog
          open={isPaymentDialogOpen}
          onOpenChange={setIsPaymentDialogOpen}
          onAddPayment={handleAddPayment}
          policy={selectedPolicy}
        />
      )}

      <EditPolicyDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onUpdatePolicy={handleUpdatePolicy}
        policy={editingPolicy}
        policyTypes={policyTypes}
      />

      {selectedPolicy && (
        <PolicyTransactionDialog
          open={isTransactionDialogOpen}
          onOpenChange={setIsTransactionDialogOpen}
          onAddTransaction={handleAddPayment}
          policy={selectedPolicy}
          transactions={selectedPolicy.transactions || []}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Policy</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{policyToDelete?.name}"? This
              action cannot be undone and will remove all associated
              transactions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePolicy}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

interface PolicyGridProps {
  policies: Policy[];
  isLoading: boolean;
  onPaymentClick: (policy: Policy) => void;
  onEditClick: (policy: Policy) => void;
  onViewTransactions: (policy: Policy) => void;
  onDeleteClick: (policy: Policy) => void;
}

const PolicyGrid = ({
  policies,
  isLoading,
  onPaymentClick,
  onEditClick,
  onViewTransactions,
  onDeleteClick,
}: PolicyGridProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 bg-gray-200 rounded mb-4 w-2/3"></div>
            <div className="h-2 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 bg-gray-200 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (policies.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          No policies found
        </h3>
        <p className="text-gray-600">Start by adding your first policy.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {policies.map((policy) => (
        <PolicyProgressCard
          key={policy.id}
          policy={policy}
          onPaymentClick={() => onPaymentClick(policy)}
          onEditClick={() => onEditClick(policy)}
          onViewTransactions={() => onViewTransactions(policy)}
          onDeleteClick={() => onDeleteClick(policy)}
        />
      ))}
    </div>
  );
};

export default PolicyManager;
