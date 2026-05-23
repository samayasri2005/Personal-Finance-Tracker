// Optimized PDF generator for loans and expenses - compact layout with color support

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
      <title>Loan Report - ${loanName}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.4;
          color: #333;
          background: #fff;
          padding: 15px;
          font-size: 13px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 15px;
          padding: 12px 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 6px;
          -webkit-print-color-adjust: exact !important;
        }
        
        .header h1 {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 3px;
        }
        
        .header .subtitle {
          font-size: 13px;
          opacity: 0.9;
          font-weight: 300;
        }
        
        .report-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          padding: 6px 10px;
          background: #f8f9fa;
          border-radius: 4px;
          border-left: 2px solid #667eea;
          font-size: 11px;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: 15px;
        }
        
        .summary-card {
          background: #fff;
          padding: 12px;
          border-radius: 6px;
          border: 1px solid #e9ecef;
          text-align: center;
        }
        
        .summary-card.primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          -webkit-print-color-adjust: exact !important;
        }
        
        .summary-card.success {
          background: linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%);
          color: white;
          -webkit-print-color-adjust: exact !important;
        }
        
        .summary-card.danger {
          background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
          color: white;
          -webkit-print-color-adjust: exact !important;
        }
        
        .card-title {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
          opacity: 0.8;
        }
        
        .card-value {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 3px;
        }
        
        .card-subtitle {
          font-size: 10px;
          opacity: 0.7;
        }
        
        .progress-section {
          margin: 12px 0;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 6px;
          border: 1px solid #e9ecef;
        }
        
        .progress-title {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
          color: #495057;
        }
        
        .progress-bar {
          width: 100%;
          height: 15px;
          background: #e9ecef;
          border-radius: 8px;
          overflow: hidden;
          margin-bottom: 6px;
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
          font-size: 10px;
          -webkit-print-color-adjust: exact !important;
        }
        
        .details-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin: 12px 0;
        }
        
        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 10px;
          background: #fff;
          border: 1px solid #e9ecef;
          border-radius: 4px;
          font-size: 12px;
        }
        
        .detail-label {
          font-weight: 600;
          color: #6c757d;
        }
        
        .detail-value {
          font-weight: 700;
          color: #495057;
        }
        
        .section-title {
          font-size: 16px;
          font-weight: 700;
          margin: 15px 0 8px 0;
          color: #495057;
          border-bottom: 2px solid #667eea;
          padding-bottom: 4px;
        }
        
        .transactions-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          background: #fff;
          border-radius: 6px;
          overflow: hidden;
          font-size: 12px;
        }
        
        .transactions-table th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 8px 6px;
          text-align: left;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          -webkit-print-color-adjust: exact !important;
        }
        
        .transactions-table td {
          padding: 6px;
          border-bottom: 1px solid #e9ecef;
          font-size: 11px;
        }
        
        .amount {
          font-weight: 700;
          color: #28a745;
        }
        
        .badge {
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 9px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.3px;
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
          margin-top: 15px;
          padding: 8px;
          text-align: center;
          color: #6c757d;
          font-size: 10px;
        }
        
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          body {
            padding: 5px;
            margin: 0;
          }
          
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
            color: white !important;
          }
          
          .summary-card.primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
            color: white !important;
          }
          
          .summary-card.success {
            background: linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%) !important;
            color: white !important;
          }
          
          .summary-card.danger {
            background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%) !important;
            color: white !important;
          }
          
          .transactions-table th {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
            color: white !important;
          }
          
          .progress-fill {
            background: linear-gradient(90deg, #56ab2f 0%, #a8e6cf 100%) !important;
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
        <div><strong>Generated:</strong> ${formatDate(new Date().toISOString())}</div>
        <div><strong>Type:</strong> Loan Analysis</div>
      </div>
      
      <div class="summary-grid">
        <div class="summary-card primary">
          <div class="card-title">Total To Pay</div>
          <div class="card-value">${formatCurrency(totalPayable)}</div>
          <div class="card-subtitle">Principal + Interest</div>
        </div>
        
        <div class="summary-card success">
          <div class="card-title">Total Paid</div>
          <div class="card-value">${formatCurrency(totalAmountPaid)}</div>
          <div class="card-subtitle">${transactions.length} payment${transactions.length !== 1 ? "s" : ""}</div>
        </div>
        
        <div class="summary-card danger">
          <div class="card-title">Remaining</div>
          <div class="card-value">${formatCurrency(remainingAmount)}</div>
          <div class="card-subtitle">${data.remainingEmis} EMI${data.remainingEmis !== 1 ? "s" : ""} left</div>
        </div>
      </div>
      
      <div class="progress-section">
        <div class="progress-title">Progress: ${data.progressPercentage.toFixed(1)}%</div>
        <div class="progress-bar">
          <div class="progress-fill">${data.progressPercentage.toFixed(1)}%</div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 10px; color: #6c757d; margin-top: 3px;">
          <span>Paid: ${formatCurrency(totalAmountPaid)}</span>
          <span>Left: ${formatCurrency(remainingAmount)}</span>
        </div>
      </div>
      
      <h2 class="section-title">Loan Details</h2>
      <div class="details-grid">
        <div class="detail-item">
          <span class="detail-label">EMI:</span>
          <span class="detail-value">${formatCurrency(data.emiAmount)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Rate:</span>
          <span class="detail-value">${data.interestRate}%</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Tenure:</span>
          <span class="detail-value">${data.tenureMonths}m</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Start:</span>
          <span class="detail-value">${formatDate(data.startDate)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">EMI Date:</span>
          <span class="detail-value">${data.emiDate}th</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Status:</span>
          <span class="detail-value">${data.status}</span>
        </div>
      </div>
      
      ${
        transactions.length > 0
          ? `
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
      `
          : ""
      }
      
      <div class="footer">
        <p>Generated by EasySave Flow | ${formatDate(new Date().toISOString())}</p>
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
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.4;
          color: #333;
          background: #fff;
          padding: 15px;
          font-size: 13px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 15px;
          padding: 12px 0;
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
          border-radius: 6px;
          -webkit-print-color-adjust: exact !important;
        }
        
        .header h1 {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 3px;
        }
        
        .header .subtitle {
          font-size: 13px;
          opacity: 0.9;
          font-weight: 300;
        }
        
        .report-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          padding: 6px 10px;
          background: #f8f9fa;
          border-radius: 4px;
          border-left: 2px solid #11998e;
          font-size: 11px;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: 15px;
        }
        
        .summary-card {
          background: #fff;
          padding: 12px;
          border-radius: 6px;
          border: 1px solid #e9ecef;
          text-align: center;
        }
        
        .summary-card.income {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
          -webkit-print-color-adjust: exact !important;
        }
        
        .summary-card.expense {
          background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
          color: white;
          -webkit-print-color-adjust: exact !important;
        }
        
        .summary-card.net {
          background: linear-gradient(135deg, ${netFlow >= 0 ? "#56ab2f 0%, #a8e6cf 100%" : "#ff416c 0%, #ff4b2b 100%"});
          color: white;
          -webkit-print-color-adjust: exact !important;
        }
        
        .card-title {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
          opacity: 0.8;
        }
        
        .card-value {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 3px;
        }
        
        .card-subtitle {
          font-size: 10px;
          opacity: 0.7;
        }
        
        .section-title {
          font-size: 16px;
          font-weight: 700;
          margin: 15px 0 8px 0;
          color: #495057;
          border-bottom: 2px solid #11998e;
          padding-bottom: 4px;
        }
        
        .category-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-bottom: 15px;
        }
        
        .category-item {
          background: #fff;
          padding: 10px;
          border-radius: 4px;
          border: 1px solid #e9ecef;
          text-align: center;
        }
        
        .category-name {
          font-weight: 600;
          color: #495057;
          margin-bottom: 3px;
          font-size: 11px;
        }
        
        .category-amount {
          font-size: 14px;
          font-weight: 700;
          color: #11998e;
          margin-bottom: 2px;
        }
        
        .category-count {
          font-size: 10px;
          color: #6c757d;
        }
        
        .transactions-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          background: #fff;
          border-radius: 6px;
          overflow: hidden;
          font-size: 12px;
        }
        
        .transactions-table th {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
          padding: 8px 6px;
          text-align: left;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          -webkit-print-color-adjust: exact !important;
        }
        
        .transactions-table td {
          padding: 6px;
          border-bottom: 1px solid #e9ecef;
          font-size: 11px;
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
          margin-top: 15px;
          padding: 8px;
          text-align: center;
          color: #6c757d;
          font-size: 10px;
        }
        
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          body {
            padding: 5px;
            margin: 0;
          }
          
          .header {
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%) !important;
            color: white !important;
          }
          
          .summary-card.income {
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%) !important;
            color: white !important;
          }
          
          .summary-card.expense {
            background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%) !important;
            color: white !important;
          }
          
          .summary-card.net {
            background: linear-gradient(135deg, ${netFlow >= 0 ? "#56ab2f 0%, #a8e6cf 100%" : "#ff416c 0%, #ff4b2b 100%"}) !important;
            color: white !important;
          }
          
          .transactions-table th {
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%) !important;
            color: white !important;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Expense Report</h1>
        <div class="subtitle">${dateRange}</div>
      </div>
      
      <div class="report-meta">
        <div><strong>Generated:</strong> ${formatDate(new Date().toISOString())}</div>
        <div><strong>Period:</strong> ${dateRange}</div>
      </div>
      
      <div class="summary-grid">
        <div class="summary-card income">
          <div class="card-title">Income</div>
          <div class="card-value">${formatCurrency(totalIncome)}</div>
          <div class="card-subtitle">Money received</div>
        </div>
        
        <div class="summary-card expense">
          <div class="card-title">Expenses</div>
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
        <h2 class="section-title">Category Summary</h2>
        <div class="category-grid">
          ${categoryBreakdown
            .slice(0, 8) // Limit to top 8 categories to save space
            .map(
              (category) => `
            <div class="category-item">
              <div class="category-name">${category.category}</div>
              <div class="category-amount">${formatCurrency(category.total)}</div>
              <div class="category-count">${category.count} tx</div>
            </div>
          `,
            )
            .join("")}
        </div>
      `
          : ""
      }
      
      ${
        expenses.length > 0
          ? `
        <h2 class="section-title">Recent Transactions (Last 30)</h2>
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
              .slice(0, 30) // Limit to 30 transactions to save space
              .map(
                (expense) => `
              <tr>
                <td>${formatDate(expense.date)}</td>
                <td>${expense.description}</td>
                <td>${expense.category?.name || "Other"}</td>
                <td class="${expense.type}">${formatCurrency(expense.amount)}</td>
                <td>${expense.type === "credit" ? "Income" : "Expense"}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      `
          : ""
      }
      
      <div class="footer">
        <p>Generated by EasySave Flow | ${formatDate(new Date().toISOString())}</p>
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
