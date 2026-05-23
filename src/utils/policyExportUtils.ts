import {
  Policy,
  PolicyTransaction,
  PolicyExportData,
  PolicyTransactionExportData,
} from "@/types/policy";

export const exportPoliciesToCSV = (policies: Policy[]) => {
  const csvData: PolicyExportData[] = policies.map((policy) => ({
    policy_name: policy.name,
    company_provider: policy.company_provider,
    policy_type: policy.policy_type?.name || "",
    policy_number: policy.policy_number || "",
    premium_amount: policy.premium_amount,
    payment_frequency: policy.payment_frequency.replace("_", " "),
    start_date: policy.start_date,
    next_due_date: policy.next_due_date,
    maturity_date: policy.maturity_date || "",
    nominee_name: policy.nominee_name || "",
    status: policy.status,
    total_premiums_paid: policy.total_premiums_paid,
    has_maturity_benefit: policy.has_maturity_benefit,
    estimated_maturity_amount: policy.estimated_maturity_amount || 0,
  }));

  const headers = [
    "Policy Name",
    "Company/Provider",
    "Type",
    "Policy Number",
    "Premium Amount (₹)",
    "Payment Frequency",
    "Start Date",
    "Next Due Date",
    "Maturity Date",
    "Nominee Name",
    "Status",
    "Total Paid (₹)",
    "Has Maturity Benefit",
    "Estimated Maturity Amount (₹)",
  ];

  const csvContent = [
    headers.join(","),
    ...csvData.map((row) =>
      [
        `"${row.policy_name}"`,
        `"${row.company_provider}"`,
        `"${row.policy_type}"`,
        `"${row.policy_number}"`,
        row.premium_amount,
        `"${row.payment_frequency}"`,
        row.start_date,
        row.next_due_date,
        row.maturity_date,
        `"${row.nominee_name}"`,
        `"${row.status}"`,
        row.total_premiums_paid,
        row.has_maturity_benefit,
        row.estimated_maturity_amount,
      ].join(","),
    ),
  ].join("\n");

  downloadFile(csvContent, `policies-${getCurrentDate()}.csv`, "text/csv");
};

export const exportPolicyTransactionsToCSV = (
  transactions: PolicyTransaction[],
  policies: Policy[],
) => {
  const csvData: PolicyTransactionExportData[] = transactions.map(
    (transaction) => {
      const policy = policies.find((p) => p.id === transaction.policy_id);
      return {
        policy_name: policy?.name || "Unknown Policy",
        transaction_date: transaction.transaction_date,
        amount: transaction.amount,
        transaction_type: transaction.transaction_type.replace("_", " "),
        payment_status: transaction.payment_status,
        payment_method: transaction.payment_method || "",
        receipt_number: transaction.receipt_number || "",
        notes: transaction.notes || "",
      };
    },
  );

  const headers = [
    "Policy Name",
    "Transaction Date",
    "Amount (₹)",
    "Transaction Type",
    "Payment Status",
    "Payment Method",
    "Receipt Number",
    "Notes",
  ];

  const csvContent = [
    headers.join(","),
    ...csvData.map((row) =>
      [
        `"${row.policy_name}"`,
        row.transaction_date,
        row.amount,
        `"${row.transaction_type}"`,
        `"${row.payment_status}"`,
        `"${row.payment_method}"`,
        `"${row.receipt_number}"`,
        `"${row.notes}"`,
      ].join(","),
    ),
  ].join("\n");

  downloadFile(
    csvContent,
    `policy-transactions-${getCurrentDate()}.csv`,
    "text/csv",
  );
};

export const generatePolicyPDF = (
  policy: Policy,
  transactions: PolicyTransaction[] = [],
) => {
  const content = `
    <html>
      <head>
        <title>Policy Report - ${policy.name}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .section { margin-bottom: 20px; }
          .section h2 { color: #3B82F6; border-bottom: 2px solid #3B82F6; padding-bottom: 5px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
          .info-item { padding: 5px 0; border-bottom: 1px solid #eee; }
          .info-label { font-weight: bold; color: #666; }
          .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .table th { background-color: #f5f5f5; font-weight: bold; }
          .amount { text-align: right; font-family: monospace; }
          .status-active { color: #10B981; font-weight: bold; }
          .status-matured { color: #8B5CF6; font-weight: bold; }
          .status-cancelled { color: #EF4444; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Policy Report</h1>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="section">
          <h2>Policy Information</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Policy Name:</span> ${policy.name}
            </div>
            <div class="info-item">
              <span class="info-label">Company:</span> ${policy.company_provider}
            </div>
            <div class="info-item">
              <span class="info-label">Type:</span> ${policy.policy_type?.name || "N/A"}
            </div>
            <div class="info-item">
              <span class="info-label">Policy Number:</span> ${policy.policy_number || "N/A"}
            </div>
            <div class="info-item">
              <span class="info-label">Premium Amount:</span> ₹${policy.premium_amount.toLocaleString()}
            </div>
            <div class="info-item">
              <span class="info-label">Payment Frequency:</span> ${policy.payment_frequency.replace("_", " ")}
            </div>
            <div class="info-item">
              <span class="info-label">Start Date:</span> ${new Date(policy.start_date).toLocaleDateString()}
            </div>
            <div class="info-item">
              <span class="info-label">Next Due Date:</span> ${new Date(policy.next_due_date).toLocaleDateString()}
            </div>
            <div class="info-item">
              <span class="info-label">Status:</span> 
              <span class="status-${policy.status}">${policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Nominee:</span> ${policy.nominee_name || "N/A"}
            </div>
          </div>
        </div>

        ${
          policy.has_maturity_benefit
            ? `
        <div class="section">
          <h2>Maturity Benefits</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Maturity Date:</span> ${policy.maturity_date ? new Date(policy.maturity_date).toLocaleDateString() : "N/A"}
            </div>
            <div class="info-item">
              <span class="info-label">Estimated Maturity Amount:</span> ₹${(policy.estimated_maturity_amount || 0).toLocaleString()}
            </div>
          </div>
        </div>
        `
            : ""
        }

        <div class="section">
          <h2>Payment Summary</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Total Premiums Paid:</span> ₹${policy.total_premiums_paid.toLocaleString()}
            </div>
            <div class="info-item">
              <span class="info-label">Number of Payments:</span> ${transactions.filter((t) => t.transaction_type === "premium" && t.payment_status === "paid").length}
            </div>
          </div>
        </div>

        ${
          transactions.length > 0
            ? `
        <div class="section">
          <h2>Transaction History</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment Method</th>
                <th>Receipt No.</th>
              </tr>
            </thead>
            <tbody>
              ${transactions
                .map(
                  (transaction) => `
                <tr>
                  <td>${new Date(transaction.transaction_date).toLocaleDateString()}</td>
                  <td>${transaction.transaction_type.replace("_", " ")}</td>
                  <td class="amount">₹${transaction.amount.toLocaleString()}</td>
                  <td>${transaction.payment_status}</td>
                  <td>${transaction.payment_method || "-"}</td>
                  <td>${transaction.receipt_number || "-"}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
        `
            : ""
        }

        ${
          policy.notes
            ? `
        <div class="section">
          <h2>Notes</h2>
          <p>${policy.notes}</p>
        </div>
        `
            : ""
        }
      </body>
    </html>
  `;

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }
};

export const generatePolicyListPDF = (policies: Policy[]) => {
  const content = `
    <html>
      <head>
        <title>Policy List Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .table { width: 100%; border-collapse: collapse; }
          .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
          .table th { background-color: #f5f5f5; font-weight: bold; }
          .amount { text-align: right; font-family: monospace; }
          .status-active { color: #10B981; font-weight: bold; }
          .status-matured { color: #8B5CF6; font-weight: bold; }
          .status-cancelled { color: #EF4444; font-weight: bold; }
          .summary { margin-bottom: 20px; background: #f9f9f9; padding: 15px; border-radius: 5px; }
          .summary-item { display: inline-block; margin-right: 30px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Policy List Report</h1>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="summary">
          <div class="summary-item">
            <strong>Total Policies:</strong> ${policies.length}
          </div>
          <div class="summary-item">
            <strong>Active:</strong> ${policies.filter((p) => p.status === "active").length}
          </div>
          <div class="summary-item">
            <strong>Matured:</strong> ${policies.filter((p) => p.status === "matured").length}
          </div>
          <div class="summary-item">
            <strong>Total Premiums Paid:</strong> ₹${policies.reduce((sum, p) => sum + p.total_premiums_paid, 0).toLocaleString()}
          </div>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Policy Name</th>
              <th>Company</th>
              <th>Type</th>
              <th>Premium (₹)</th>
              <th>Frequency</th>
              <th>Next Due</th>
              <th>Status</th>
              <th>Total Paid (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${policies
              .map(
                (policy) => `
              <tr>
                <td>${policy.name}</td>
                <td>${policy.company_provider}</td>
                <td>${policy.policy_type?.name || ""}</td>
                <td class="amount">${policy.premium_amount.toLocaleString()}</td>
                <td>${policy.payment_frequency.replace("_", " ")}</td>
                <td>${new Date(policy.next_due_date).toLocaleDateString()}</td>
                <td class="status-${policy.status}">${policy.status}</td>
                <td class="amount">${policy.total_premiums_paid.toLocaleString()}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }
};

// Helper functions
const getCurrentDate = () => {
  return new Date().toISOString().split("T")[0];
};

const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
