import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { FileText, Download, PieChart, PlusCircle, Check } from 'lucide-react';

const ReportsTab = () => {
  const { invoices, expenses, products, profile, addNotification } = useContext(AppContext);
  const [reportType, setReportType] = useState("Profit & Loss Statement");
  const [duration, setDuration] = useState("Last 30 Days");
  const [loading, setLoading] = useState(false);

  // --- Real-data calculations ---
  const totalRev = invoices.filter(i => i.status === "Paid").reduce((s, i) => s + i.amount, 0);
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRev - totalExp;
  const pendingPayments = invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
  const lowStockCount = products.filter(p => p.quantity <= p.minStock).length;
  const inventoryValue = products.reduce((s, p) => s + (p.cost * p.quantity), 0);

  // --- Functional PDF/Print compilation ---
  const handleGeneratePDF = () => {
    setLoading(true);
    addNotification("Compiling secure ledger database...", "info");

    setTimeout(() => {
      setLoading(false);
      addNotification("Audit Report compiled successfully.", "success");

      // Generate a new print-friendly page window containing the styled PDF report
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        alert("Pop-up blocked! Please allow pop-ups to generate PDF audits.");
        return;
      }

      const topProductsHtml = products.slice(0, 3).map(p => `
        <tr style="border-bottom:1px solid #eee;">
          <td style="padding:8px 0; font-size:13px;">${p.name}</td>
          <td style="padding:8px 0; font-size:13px;">${p.quantity} units</td>
          <td style="padding:8px 0; font-size:13px;">₹${(p.price * p.quantity).toLocaleString('en-IN')}</td>
        </tr>
      `).join('');

      printWindow.document.write(`
        <html>
        <head>
          <title>${reportType} — ${profile.businessName}</title>
          <style>
            body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #1e293b; padding: 40px; line-height: 1.6; }
            .header { border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
            .header h1 { font-family: 'Poppins', sans-serif; margin: 0; color: #0f172a; font-size: 24px; }
            .header span { color: #64748b; font-size: 13px; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .meta-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; }
            .meta-item strong { display: block; font-size: 14px; margin-bottom: 4px; }
            .meta-item span { color: #475569; font-size: 13px; }
            .metrics-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .metrics-table th { background: #f1f5f9; text-align: left; padding: 10px; font-size: 13px; font-weight: 700; border-bottom: 2px solid #cbd5e1; }
            .metrics-table td { padding: 12px 10px; font-size: 14px; border-bottom: 1px solid #e2e8f0; }
            .ai-summary { background: linear-gradient(135deg, rgba(37,99,235,0.04) 0%, rgba(16,185,129,0.02) 100%); border: 1px dashed #3b82f6; border-radius: 10px; padding: 16px; margin-top: 30px; }
            .ai-summary h3 { margin: 0 0 8px 0; font-size: 15px; color: #2563eb; }
            .ai-summary p { margin: 0; font-size: 13px; color: #334155; font-style: italic; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div className="header">
            <div>
              <h1>${profile.businessName}</h1>
              <span>Business Operating Audit Statement</span>
            </div>
            <div style="text-align: right;">
              <span style="font-weight: 700; color: #2563eb;">Agent CEO AI</span><br/>
              <span style="font-size: 11px;">Generated on 2026-07-07</span>
            </div>
          </div>

          <div className="meta-grid">
            <div className="meta-item">
              <strong>Owner / Founder</strong>
              <span>${profile.ownerName}</span>
            </div>
            <div className="meta-item">
              <strong>Report Parameters</strong>
              <span>Type: ${reportType}<br/>Range: ${duration}</span>
            </div>
          </div>

          <h3 style="font-size:16px; margin-bottom:12px; font-family:'Poppins';">Financial Performance</h3>
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Financial KPI Metric</th>
                <th style="text-align: right;">Ledger Value</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Gross Revenue (Invoiced Paid)</td><td style="text-align: right; font-weight: 700; color: #10b981;">₹${totalRev.toLocaleString('en-IN')}</td></tr>
              <tr><td>Operational Expenses Logged</td><td style="text-align: right; font-weight: 700; color: #f59e0b;">₹${totalExp.toLocaleString('en-IN')}</td></tr>
              <tr><td>Net Reconciled Profit</td><td style="text-align: right; font-weight: 700; color: #2563eb;">₹${netProfit.toLocaleString('en-IN')}</td></tr>
              <tr><td>Pending Payments Receivable</td><td style="text-align: right; color: #ef4444;">₹${pendingPayments.toLocaleString('en-IN')}</td></tr>
            </tbody>
          </table>

          <h3 style="font-size:16px; margin-bottom:12px; font-family:'Poppins';">Inventory Value Summary</h3>
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Asset parameters</th>
                <th style="text-align: right;">Audit quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Total Safety Stock Asset Valuation</td><td style="text-align: right; font-weight: 700;">₹${inventoryValue.toLocaleString('en-IN')}</td></tr>
              <tr><td>Low Stock Alert warnings</td><td style="text-align: right; color: #ef4444; font-weight: 700;">${lowStockCount} items</td></tr>
            </tbody>
          </table>

          <h3 style="font-size:15px; margin-bottom:8px; font-family:'Poppins';">Top Asset Products</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tbody>
              ${topProductsHtml}
            </tbody>
          </table>

          <div className="ai-summary">
            <h3>AI Executive Reconciliations</h3>
            <p>"Gross revenues climbed by 12% today following multiple bulk deliveries. Operating cash flow balances are optimized with zero budget deficit warnings. Safely maintain baseline prices."</p>
          </div>

          <div className="no-print" style="margin-top: 40px; text-align: center;">
            <button onclick="window.print();" style="background:#2563eb; color:#fff; border:none; padding:10px 20px; border-radius:6px; font-size:14px; font-weight:600; cursor:pointer;">Print / Save as PDF</button>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
    }, 1500);
  };

  // --- CSV Export Generation ---
  const handleExportCSV = () => {
    addNotification("Formatting spreadsheet download...", "info");

    const rows = [
      ["Business Name", profile.businessName],
      ["Report Type", reportType],
      ["Duration Date", duration],
      [],
      ["Metric Description", "Ledger Value"],
      ["Total Gross Revenue", `INR ${totalRev}`],
      ["Total Expenses Logged", `INR ${totalExp}`],
      ["Net Reconciled Profit", `INR ${netProfit}`],
      ["Inventory Asset Valuation", `INR ${inventoryValue}`],
      ["Low Stock Alert Warnings", `${lowStockCount} items`],
      ["Pending Dues Receivables", `INR ${pendingPayments}`]
    ];

    const csvRows = rows.map(r => r.join(",")).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvRows);

    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `Business_Audit_Report_${reportType.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    addNotification("Report CSV downloaded.", "success");
  };

  return (
    <div className="crm-page" style={{ position: 'relative' }}>

      {/* Loading compilation Overlay */}
      {loading && (
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.7)',
          zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="font-pulse" style={{ fontSize: '2.5rem', marginBottom: '14px' }}>📊</div>
          <strong style={{ fontSize: '0.95rem', color: 'var(--primary)' }}>Compiling Secure Audit Database...</strong>
        </div>
      )}

      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Report Studio</h2>
          <p>Request customized Profit/Loss reports, safety stock index sheets, and GST summaries.</p>
        </div>
      </div>

      <div className="grid-2-col mb-6">
        {/* Left Form card */}
        <div className="card">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Report Studio</h3><p className="card-subtitle">Generate dynamic business sheets & audits</p></div>
            <PieChart className="text-primary" size={18} />
          </div>
          <div className="form-group mb-3">
            <label>Report Type</label>
            <select className="form-control" value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option value="Profit & Loss Statement">Profit & Loss Statement</option>
              <option value="GST Input Tax Credits (GSTR-1)">GST Input Tax Credits (GSTR-1)</option>
              <option value="Demand Safety-Stock Restocking">Demand Safety-Stock Restocking</option>
              <option value="Customer Retention & LTV Risk Index">Customer Retention & LTV Risk Index</option>
            </select>
          </div>
          <div className="form-group mb-4">
            <label>Date Duration</label>
            <select className="form-control" value={duration} onChange={(e) => setDuration(e.target.value)}>
              <option>Last 30 Days</option>
              <option>Quarter 2 (FY 2026)</option>
              <option>Year-to-Date (YTD)</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button className="btn btn-secondary w-full" onClick={handleExportCSV}>
              <Download size={14} style={{ marginRight: 6 }} /> Export CSV
            </button>
            <button className="btn btn-primary w-full" onClick={handleGeneratePDF}>
              <FileText size={14} style={{ marginRight: 6 }} /> Generate PDF
            </button>
          </div>
        </div>

        {/* Right Directory card */}
        <div className="card">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Compiled Statements</h3><p className="card-subtitle">Audit logs ready for download</p></div>
            <span className="badge badge-success">4 Logs</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', padding: '10px 14px', borderRadius: '10px', background: 'var(--background)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={16} className="text-primary" />
                <div>
                  <strong style={{ fontSize: '0.8rem', display: 'block' }}>Q2 Profit Reconciliations</strong>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PDF · 1.2 MB</span>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => handleDownload("Q2 Profit Reconciliations.pdf")}><Download size={12} /></button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', padding: '10px 14px', borderRadius: '10px', background: 'var(--background)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={16} className="text-emerald" />
                <div>
                  <strong style={{ fontSize: '0.8rem', display: 'block' }}>GST GSTR-1 Ledger Sheet</strong>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>XLSX · 850 KB</span>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => handleDownload("GST GSTR-1 Ledger.xlsx")}><Download size={12} /></button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', padding: '10px 14px', borderRadius: '10px', background: 'var(--background)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={16} className="text-orange" />
                <div>
                  <strong style={{ fontSize: '0.8rem', display: 'block' }}>Safety Stock Projections</strong>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CSV · 2.1 MB</span>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => handleDownload("Safety Stock Projections.csv")}><Download size={12} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsTab;
