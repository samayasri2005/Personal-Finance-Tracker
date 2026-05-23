// Beautiful PDF generator for loans and expenses

interface LoanReportData {
  loanName: string;
  principalAmount: number;
  totalPayable: number;
  totalInterest: number;
  totalAmountPaid: number;
  remainingAmount: number;
  emiAmount: number;
  interestRate: number;
  tenureMonths: number;
  startDate: string;
  emiDate: number;
  status: string;
  progressPercentage: number;
  emisPaid: number;
  remainingEmis: number;
  transactions: any[];
  totalPrepayments: number;
}

interface ExpenseReportData {
  totalIncome: number;
  totalExpenses: number;
  netFlow: number;
  categoryBreakdown: Array<{
    category: string;
    total: number;
    count: number;
  }>;
  expenses: any[];
  dateRange: string;
  moneySources: any[];
}

export const generateLoanPDF = (data: LoanReportData) => {
  const {
    loanName,
    totalPayable,
    totalAmountPaid,
    remainingAmount,
    transactions,
  } = data;

  // Create a new window for the PDF
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Loan Report - ${loanName}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background: #fff;
          padding: 20px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding: 30px 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .header h1 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .header .subtitle {
          font-size: 18px;
          opacity: 0.9;
          font-weight: 300;
        }
        
        .report-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #667eea;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        
        .summary-card {
          background: #fff;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.08);
          border: 1px solid #e9ecef;
          transition: transform 0.2s ease;
        }
        
        .summary-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.12);
        }
        
        .summary-card.primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        
        .summary-card.success {
          background: linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%);
          color: white;
        }
        
        .summary-card.danger {
          background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
          color: white;
        }
        
        .card-title {
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 10px;
          opacity: 0.8;
        }
        
        .card-value {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 5px;
        }
        
        .card-subtitle {
          font-size: 12px;
          opacity: 0.7;
        }
        
        .progress-section {
          margin: 30px 0;
          padding: 25px;
          background: #f8f9fa;
          border-radius: 12px;
          border: 1px solid #e9ecef;
        }
        
        .progress-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 15px;
          color: #495057;
        }
        
        .progress-bar {
          width: 100%;
          height: 20px;
          background: #e9ecef;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 10px;
        }
        
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #56ab2f 0%, #a8e6cf 100%);
          width: ${data.progressPercentage}%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 12px;
        }
        
        .loan-details {
          margin: 30px 0;
        }
        
        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 12px 15px;
          background: #fff;
          border: 1px solid #e9ecef;
          border-radius: 8px;
        }
        
        .detail-label {
          font-weight: 600;
          color: #6c757d;
        }
        
        .detail-value {
          font-weight: 700;
          color: #495057;
        }
        
        .transactions-section {
          margin-top: 40px;
        }
        
        .section-title {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 20px;
          color: #495057;
          border-bottom: 3px solid #667eea;
          padding-bottom: 10px;
        }
        
        .transactions-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(0,0,0,0.08);
        }
        
        .transactions-table th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 15px 12px;
          text-align: left;
          font-weight: 600;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .transactions-table td {
          padding: 12px;
          border-bottom: 1px solid #e9ecef;
          font-size: 14px;
        }
        
        .transactions-table tbody tr:hover {
          background: #f8f9fa;
        }
        
        .transactions-table tbody tr:last-child td {
          border-bottom: none;
        }
        
        .amount {
          font-weight: 700;
          color: #28a745;
        }
        
        .badge {
          padding: 4px 8px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .badge-emi {
          background: #e3f2fd;
          color: #1976d2;
        }
        
        .badge-prepayment {
          background: #f3e5f5;
          color: #7b1fa2;
        }
        
        .footer {
          margin-top: 50px;
          padding: 20px;
          text-align: center;
          background: #f8f9fa;
          border-radius: 8px;
          color: #6c757d;
          font-size: 12px;
        }
        
        @media print {
          body {
            padding: 0;
          }
          
          .summary-card:hover {
            transform: none;
          }
          
          .transactions-table tbody tr:hover {
            background: transparent;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Loan Report</h1>
        <div class="subtitle">${loanName}</div>
      </div>
      
      <div class="report-meta">
        <div>
          <strong>Generated on:</strong> ${formatDate(new Date().toISOString())}
        </div>
        <div>
          <strong>Report Type:</strong> Comprehensive Loan Analysis
        </div>
      </div>
      
      <div class="summary-grid">
        <div class="summary-card primary">
          <div class="card-title">Total To Be Paid</div>
          <div class="card-value">${formatCurrency(totalPayable)}</div>
          <div class="card-subtitle">Principal: ${formatCurrency(data.principalAmount)} + Interest: ${formatCurrency(data.totalInterest)}</div>
        </div>
        
        <div class="summary-card success">
          <div class="card-title">Total Paid</div>
          <div class="card-value">${formatCurrency(totalAmountPaid)}</div>
          <div class="card-subtitle">Across ${transactions.length} payment${transactions.length !== 1 ? "s" : ""}</div>
        </div>
        
        <div class="summary-card danger">
          <div class="card-title">Remaining</div>
          <div class="card-value">${formatCurrency(remainingAmount)}</div>
          <div class="card-subtitle">${data.remainingEmis} EMI${data.remainingEmis !== 1 ? "s" : ""} left</div>
        </div>
      </div>
      
      <div class="progress-section">
        <div class="progress-title">Payment Progress: ${data.progressPercentage.toFixed(1)}%</div>
        <div class="progress-bar">
          <div class="progress-fill">${data.progressPercentage.toFixed(1)}%</div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 12px; color: #6c757d; margin-top: 5px;">
          <span>${formatCurrency(totalAmountPaid)} paid</span>
          <span>${formatCurrency(remainingAmount)} remaining</span>
        </div>
      </div>
      
      <div class="loan-details">
        <h2 class="section-title">Loan Details</h2>
        <div class="details-grid">
          <div class="detail-item">
            <span class="detail-label">EMI Amount:</span>
            <span class="detail-value">${formatCurrency(data.emiAmount)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Interest Rate:</span>
            <span class="detail-value">${data.interestRate}% p.a.</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tenure:</span>
            <span class="detail-value">${data.tenureMonths} months</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Start Date:</span>
            <span class="detail-value">${formatDate(data.startDate)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">EMI Date:</span>
            <span class="detail-value">${data.emiDate} of every month</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Status:</span>
            <span class="detail-value" style="text-transform: capitalize;">${data.status}</span>
          </div>
        </div>
      </div>
      
      ${
        transactions.length > 0
          ? `
        <div class="transactions-section">
          <h2 class="section-title">Payment History</h2>
          <table class="transactions-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Principal</th>
                <th>Interest</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              ${transactions
                .sort(
                  (a, b) =>
                    new Date(b.transactionDate).getTime() -
                    new Date(a.transactionDate).getTime(),
                )
                .map(
                  (transaction) => `
                  <tr>
                    <td>${formatDate(transaction.transactionDate)}</td>
                    <td>
                      <span class="badge badge-${transaction.type === "emi" ? "emi" : "prepayment"}">
                        ${transaction.type.replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td class="amount">${formatCurrency(transaction.amount)}</td>
                    <td>${formatCurrency(transaction.principalPaid || 0)}</td>
                    <td>${formatCurrency(transaction.interestPaid || 0)}</td>
                    <td>${transaction.note || "-"}</td>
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
      
      <div class="footer">
        <p>This report was generated automatically by EasySave Flow</p>
        <p>For questions or support, please contact your financial advisor</p>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();

  // Auto-print after content loads
  setTimeout(() => {
    printWindow.print();
  }, 500);
};

export const generateExpensePDF = (data: ExpenseReportData) => {
  const {
    totalIncome,
    totalExpenses,
    netFlow,
    categoryBreakdown,
    expenses,
    dateRange,
  } = data;

  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Expense Report - ${dateRange}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background: #fff;
          padding: 20px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding: 30px 0;
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .header h1 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .header .subtitle {
          font-size: 18px;
          opacity: 0.9;
          font-weight: 300;
        }
        
        .report-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #11998e;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        
        .summary-card {
          background: #fff;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.08);
          border: 1px solid #e9ecef;
        }
        
        .summary-card.income {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
        }
        
        .summary-card.expense {
          background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
          color: white;
        }
        
        .summary-card.net {
          background: linear-gradient(135deg, ${netFlow >= 0 ? "#56ab2f 0%, #a8e6cf 100%" : "#ff416c 0%, #ff4b2b 100%"});
          color: white;
        }
        
        .card-title {
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 10px;
          opacity: 0.8;
        }
        
        .card-value {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 5px;
        }
        
        .card-subtitle {
          font-size: 12px;
          opacity: 0.7;
        }
        
        .category-section {
          margin: 40px 0;
        }
        
        .section-title {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 20px;
          color: #495057;
          border-bottom: 3px solid #11998e;
          padding-bottom: 10px;
        }
        
        .category-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .category-item {
          background: #fff;
          padding: 20px;
          border-radius: 8px;
          border: 1px solid #e9ecef;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .category-name {
          font-weight: 600;
          color: #495057;
          margin-bottom: 5px;
        }
        
        .category-amount {
          font-size: 18px;
          font-weight: 700;
          color: #11998e;
          margin-bottom: 3px;
        }
        
        .category-count {
          font-size: 12px;
          color: #6c757d;
        }
        
        .transactions-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(0,0,0,0.08);
        }
        
        .transactions-table th {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
          padding: 15px 12px;
          text-align: left;
          font-weight: 600;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .transactions-table td {
          padding: 12px;
          border-bottom: 1px solid #e9ecef;
          font-size: 14px;
        }
        
        .transactions-table tbody tr:hover {
          background: #f8f9fa;
        }
        
        .credit {
          color: #28a745;
          font-weight: 700;
        }
        
        .debit {
          color: #dc3545;
          font-weight: 700;
        }
        
        .footer {
          margin-top: 50px;
          padding: 20px;
          text-align: center;
          background: #f8f9fa;
          border-radius: 8px;
          color: #6c757d;
          font-size: 12px;
        }
        
        @media print {
          body { padding: 0; }
          .summary-card:hover { transform: none; }
          .transactions-table tbody tr:hover { background: transparent; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Expense Report</h1>
        <div class="subtitle">${dateRange}</div>
      </div>
      
      <div class="report-meta">
        <div>
          <strong>Generated on:</strong> ${formatDate(new Date().toISOString())}
        </div>
        <div>
          <strong>Period:</strong> ${dateRange}
        </div>
      </div>
      
      <div class="summary-grid">
        <div class="summary-card income">
          <div class="card-title">Total Income</div>
          <div class="card-value">${formatCurrency(totalIncome)}</div>
          <div class="card-subtitle">Money received</div>
        </div>
        
        <div class="summary-card expense">
          <div class="card-title">Total Expenses</div>
          <div class="card-value">${formatCurrency(totalExpenses)}</div>
          <div class="card-subtitle">Money spent</div>
        </div>
        
        <div class="summary-card net">
          <div class="card-title">Net Flow</div>
          <div class="card-value">${formatCurrency(Math.abs(netFlow))}</div>
          <div class="card-subtitle">${netFlow >= 0 ? "Surplus" : "Deficit"}</div>
        </div>
      </div>
      
      ${
        categoryBreakdown.length > 0
          ? `
        <div class="category-section">
          <h2 class="section-title">Category Breakdown</h2>
          <div class="category-grid">
            ${categoryBreakdown
              .map(
                (category) => `
              <div class="category-item">
                <div class="category-name">${category.category}</div>
                <div class="category-amount">${formatCurrency(category.total)}</div>
                <div class="category-count">${category.count} transaction${category.count !== 1 ? "s" : ""}</div>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>
      `
          : ""
      }
      
      ${
        expenses.length > 0
          ? `
        <div class="transactions-section">
          <h2 class="section-title">Transaction History (Last 50)</h2>
          <table class="transactions-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              ${expenses
                .slice(0, 50)
                .map(
                  (expense) => `
                <tr>
                  <td>${formatDate(expense.date)}</td>
                  <td>${expense.description}</td>
                  <td>${expense.category?.name || "Uncategorized"}</td>
                  <td class="${expense.type}">${formatCurrency(expense.amount)}</td>
                  <td style="text-transform: capitalize;">${expense.type === "credit" ? "Income" : "Expense"}</td>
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
      
      <div class="footer">
        <p>This report was generated automatically by EasySave Flow</p>
        <p>For questions or support, please contact your financial advisor</p>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();

  setTimeout(() => {
    printWindow.print();
  }, 500);
};
