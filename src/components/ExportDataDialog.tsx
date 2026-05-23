import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon, Download, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Expense, MoneySource } from "@/types/financial";

interface ExportDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expenses: Expense[];
  moneySources: MoneySource[];
}

const ExportDataDialog = ({
  open,
  onOpenChange,
  expenses,
  moneySources,
}: ExportDataDialogProps) => {
  const [exportFormat, setExportFormat] = useState<"csv" | "pdf">("csv");
  const [dateRange, setDateRange] = useState<
    "all" | "month" | "week" | "custom"
  >("month");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [smsFilter, setSmsFilter] = useState<"all" | "include" | "exclude">(
    "all",
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getFilteredExpenses = () => {
    let filtered = expenses;
    const now = new Date();

    // Date filtering
    switch (dateRange) {
      case "week":
        const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = expenses.filter((e) => new Date(e.date) >= weekStart);
        break;
      case "month":
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        filtered = expenses.filter((e) => new Date(e.date) >= monthStart);
        break;
      case "custom":
        if (startDate && endDate) {
          filtered = expenses.filter((e) => {
            const expenseDate = new Date(e.date);
            return expenseDate >= startDate && expenseDate <= endDate;
          });
        }
        break;
    }

    // SMS filtering
    switch (smsFilter) {
      case "include":
        filtered = filtered.filter((e) =>
          e.tags?.some(
            (tag) => tag.includes("sms-") || tag.includes("auto-added"),
          ),
        );
        break;
      case "exclude":
        filtered = filtered.filter(
          (e) =>
            !e.tags?.some(
              (tag) => tag.includes("sms-") || tag.includes("auto-added"),
            ),
        );
        break;
      // 'all' case - no additional filtering
    }

    return filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  };

  const exportToCSV = () => {
    const filteredExpenses = getFilteredExpenses();

    // Calculate summary data
    const totalCredits = filteredExpenses
      .filter((e) => e.type === "credit")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalDebits = filteredExpenses
      .filter((e) => e.type === "debit")
      .reduce((sum, e) => sum + e.amount, 0);
    const netBalance = totalCredits - totalDebits;

    // Source balances
    const sourceBalances = moneySources.map((source) => {
      const sourceTransactions = filteredExpenses.filter(
        (e) => e.sourceId === source.id,
      );
      const credits = sourceTransactions
        .filter((e) => e.type === "credit")
        .reduce((sum, e) => sum + e.amount, 0);
      const debits = sourceTransactions
        .filter((e) => e.type === "debit")
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        name: source.name,
        balance: source.currentBalance + credits - debits,
      };
    });

    // Create CSV content
    const csvData = [
      // Header summary
      ["FINANCIAL SUMMARY"],
      ["Export Date", new Date().toLocaleDateString()],
      [
        "Period",
        dateRange === "custom" && startDate && endDate
          ? `${format(startDate, "PPP")} to ${format(endDate, "PPP")}`
          : dateRange.charAt(0).toUpperCase() + dateRange.slice(1),
      ],
      [""],
      ["SOURCE BALANCES"],
      ["Source", "Current Balance"],
      ...sourceBalances.map((s) => [s.name, s.balance]),
      [""],
      ["SUMMARY"],
      ["Total Credits", totalCredits],
      ["Total Debits", totalDebits],
      ["Net Balance", netBalance],
      [""],
      ["TRANSACTION DETAILS"],
      ["Date", "Description", "Category", "Amount", "Type", "Source", "Tags"],
      ...filteredExpenses.map((expense) => [
        new Date(expense.date).toLocaleDateString(),
        expense.description,
        expense.category.name,
        expense.amount,
        expense.type.toUpperCase(),
        moneySources.find((s) => s.id === expense.sourceId)?.name || "",
        expense.tags?.join("; ") || "",
      ]),
    ];

    const csvContent = csvData.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `financial-export-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const exportToPDF = async () => {
    // For PDF export, we'd use a library like jsPDF or react-pdf
    // For now, we'll show a placeholder
    alert("PDF export feature coming soon! Please use CSV for now.");
  };

  const handleExport = () => {
    if (exportFormat === "csv") {
      exportToCSV();
    } else {
      exportToPDF();
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Financial Data
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Export Format</Label>
            <Select
              value={exportFormat}
              onValueChange={(value: any) => setExportFormat(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV (Excel Compatible)</SelectItem>
                <SelectItem value="pdf">PDF Report</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Date Range</Label>
            <Select
              value={dateRange}
              onValueChange={(value: any) => setDateRange(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              SMS Transactions
            </Label>
            <Select
              value={smsFilter}
              onValueChange={(value: any) => setSmsFilter(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Include All Transactions</SelectItem>
                <SelectItem value="include">
                  Only SMS-Added Transactions
                </SelectItem>
                <SelectItem value="exclude">
                  Exclude SMS-Added Transactions
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {dateRange === "custom" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal",
                        !startDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal",
                        !endDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <h4 className="font-medium">Export will include:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Source balance summary</li>
              <li>• Total income and expenses</li>
              <li>• Detailed transaction list</li>
              <li>• Category breakdown</li>
              <li>• Net balance calculation</li>
              {smsFilter !== "exclude" && (
                <li>• SMS transaction tags and metadata</li>
              )}
            </ul>
            {smsFilter === "include" && (
              <p className="text-sm text-blue-600 mt-2">
                ℹ️ Only including transactions added via SMS
              </p>
            )}
            {smsFilter === "exclude" && (
              <p className="text-sm text-orange-600 mt-2">
                ⚠️ Excluding all SMS-added transactions
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              className="flex-1"
              disabled={dateRange === "custom" && (!startDate || !endDate)}
            >
              <Download className="w-4 h-4 mr-2" />
              Export {exportFormat.toUpperCase()}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExportDataDialog;
