import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import {
  Receipt,
  Search,
  Filter,
  Download,
  Plus,
  FileText,
  ChevronRight,
  Calendar as CalendarIcon,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowUpRight,
  TrendingDown,
  ShoppingBag,
  Percent,
  Check
} from 'lucide-react';

const Sales = () => {
  const { invoices, products, recordQuickSale, addNotification, formatDate } = useContext(AppContext);

  // --- Filtering & Tabs States ---
  const [search, setSearch] = useState("");
  const [historyTab, setHistoryTab] = useState("all"); // all, today, yesterday, week, month

  // --- Active Invoice Details Drawer ---
  const [activeInvoice, setActiveInvoice] = useState(null);

  // --- Quick Sale Modal State ---
  const [showQuickSale, setShowQuickSale] = useState(false);
  const [quickForm, setQuickForm] = useState({
    customer: "Walk-in Customer",
    sku: products.length > 0 ? products[0].sku : "",
    qty: 1,
    price: products.length > 0 ? products[0].price : 0,
    method: "UPI",
    discount: 0,
    tax: 18,
    notes: ""
  });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  // --- Dynamic Dashboard Metrics (2026-07-07 is Today) ---
  const todayDateStr = "2026-07-07";
  const yesterdayDateStr = "2026-07-06";

  const getDayTotal = (dateStr) => {
    return invoices
      .filter(i => i.date === dateStr)
      .reduce((acc, i) => acc + i.amount, 0);
  };

  const getDayProfit = (dateStr) => {
    return invoices
      .filter(i => i.date === dateStr)
      .reduce((acc, i) => acc + (i.profit || Math.round(i.amount * 0.35)), 0);
  };

  const todayRevenue = getDayTotal(todayDateStr);
  const todayProfit = getDayProfit(todayDateStr);
  const todayExpenses = todayRevenue - todayProfit;
  const todayOrders = invoices.filter(i => i.date === todayDateStr).length;
  const todayInvoices = todayOrders;
  const pendingPayments = invoices.filter(i => i.status !== "Paid").reduce((acc, i) => acc + i.amount, 0);

  const yesterdayRevenue = getDayTotal(yesterdayDateStr);
  const yesterdayProfit = getDayProfit(yesterdayDateStr);
  const yesterdayExpenses = yesterdayRevenue - yesterdayProfit;
  const yesterdayProfitMargin = yesterdayRevenue > 0 ? Math.round((yesterdayProfit / yesterdayRevenue) * 100) : 0;

  const totalPaidInvoices = invoices.filter(i => i.status === "Paid");
  const upiCount = totalPaidInvoices.filter(i => i.method === "UPI").length;
  const digitalRatio = totalPaidInvoices.length > 0 ? Math.round((upiCount / totalPaidInvoices.length) * 100) : 0;

  const handleExportCSV = () => {
    addNotification("Formatting sales CSV statement...", "info");
    const headers = ["Invoice ID", "Customer", "Item", "Quantity", "Subtotal", "GST", "Discount", "Total Amount", "Profit", "Method", "Status", "Date", "Time"];
    const rows = invoices.map(i => [
      i.id,
      i.customer,
      i.item,
      i.qty,
      i.subtotal,
      i.gst,
      i.discount,
      i.amount,
      i.profit || Math.round(i.amount * 0.35),
      i.method,
      i.status,
      i.date,
      i.time
    ]);

    const csvRows = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvRows);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", "Sales_Ledger_Export.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    addNotification("Sales CSV ledger statement downloaded.", "success");
  };

  const handleExportPDF = () => {
    addNotification("Compiling PDF sales ledger...", "info");
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Pop-up blocked! Please enable pop-ups.");
      return;
    }

    const itemsHtml = invoices.map(i => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 10px; font-size: 13px; font-family: monospace; font-weight: bold; color: #2563eb;">${i.id}</td>
        <td style="padding: 10px; font-size: 13px;">${i.customer}</td>
        <td style="padding: 10px; font-size: 13px;">${i.item} (x${i.qty || 1})</td>
        <td style="padding: 10px; font-size: 13px; text-align: right; font-weight: bold;">₹${i.amount.toLocaleString('en-IN')}</td>
        <td style="padding: 10px; font-size: 13px; text-align: right; color: #10b981;">+₹${(i.profit || Math.round(i.amount * 0.35)).toLocaleString('en-IN')}</td>
        <td style="padding: 10px; font-size: 13px; text-align: center;">${i.status}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
      <head>
        <title>Sales Audit Report — Agent CEO AI</title>
        <style>
          body { font-family: Arial, sans-serif; color: #333; padding: 30px; }
          .header { border-bottom: 2px solid #2563eb; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .title { font-size: 20px; font-weight: bold; color: #111; }
          .meta { font-size: 12px; color: #666; margin-bottom: 20px; }
          .ledger-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          .ledger-table th { background: #f4f4f4; text-align: left; padding: 10px; font-size: 12px; font-weight: bold; border-bottom: 2px solid #ccc; }
          .ledger-table td { border-bottom: 1px solid #eee; }
        </style>
      </head>
      <body>
        <div className="header">
          <div>
            <div className="title">Sales Ledger Statement</div>
            <div style="font-size:12px; color:#666;">Generated via Agent CEO Operating System</div>
          </div>
          <div style="text-align: right; font-size: 12px;">
            <strong>Statement Date:</strong> 2026-07-07
          </div>
        </div>
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Customer</th>
              <th>Item Details</th>
              <th style="text-align: right;">Amount</th>
              <th style="text-align: right;">Profit Margin</th>
              <th style="text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        <div style="margin-top: 40px; text-align: center;" className="no-print">
          <button onclick="window.print();" style="background:#2563eb; color:#fff; border:none; padding:10px 20px; border-radius:6px; cursor:pointer; font-weight:bold;">Print / Save PDF</button>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // --- Sales History Filter Logic ---
  const getFilteredInvoices = () => {
    return invoices.filter(i => {
      // 1. Search Query
      const customerName = i.customer || "";
      const invoiceId = i.id || "";
      const itemName = i.item || "";
      const matchesSearch = customerName.toLowerCase().includes(search.toLowerCase()) ||
        invoiceId.toLowerCase().includes(search.toLowerCase()) ||
        itemName.toLowerCase().includes(search.toLowerCase());

      // 2. Date Range History Tabs
      let matchesRange = true;
      if (historyTab === "today") matchesRange = i.date === todayDateStr;
      else if (historyTab === "yesterday") matchesRange = i.date === yesterdayDateStr;
      else if (historyTab === "week") {
        const diffDays = (new Date(todayDateStr) - new Date(i.date)) / 86400000;
        matchesRange = diffDays >= 0 && diffDays <= 7;
      }
      else if (historyTab === "month") {
        const diffDays = (new Date(todayDateStr) - new Date(i.date)) / 86400000;
        matchesRange = diffDays >= 0 && diffDays <= 30;
      }

      return matchesSearch && matchesRange;
    });
  };

  const activeInvoicesList = getFilteredInvoices();

  const handleQuickSaleSubmit = (e) => {
    e.preventDefault();
    const success = recordQuickSale(
      quickForm.customer,
      quickForm.sku,
      Number(quickForm.qty),
      quickForm.method,
      Number(quickForm.price),
      Number(quickForm.discount),
      Number(quickForm.tax),
      quickForm.notes
    );
    if (success) {
      setShowQuickSale(false);
      addNotification("Sale recorded, Stock reduced automatically.", "success");
    } else {
      alert("Insufficient inventory levels or invalid product selection.");
    }
  };

  const handleOpenQuickSale = () => {
    const initialSku = products.length > 0 ? products[0].sku : "";
    const initialProduct = products.find(p => p.sku === initialSku);
    setQuickForm({
      customer: "Walk-in Customer",
      sku: initialSku,
      qty: 1,
      price: initialProduct ? initialProduct.price : 0,
      method: "UPI",
      discount: 0,
      tax: 18,
      notes: ""
    });
    setShowQuickSale(true);
  };

  return (
    <div className="crm-page">

      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Sales & Invoices</h2>
          <p>Supervise ledger accounting, record retail cash, and generate client PDF invoices.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}><Download size={14} style={{ marginRight: 6 }} /> Export Excel</button>
          <button className="btn btn-secondary btn-sm" onClick={handleExportPDF}><FileText size={14} style={{ marginRight: 6 }} /> Export PDF</button>
          <button className="btn btn-primary" onClick={handleOpenQuickSale}><Plus size={14} style={{ marginRight: 6 }} /> Quick Sale</button>
        </div>
      </div>

      {/* Grid: Sales KPIs + Prominent Daily Profit Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px', alignItems: 'stretch' }}>

        {/* Left Grid: 5 SaaS Dashboard KPIs */}
        <div className="kpi-grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', height: '100%' }}>
          <div className="card card-kpi" style={{ padding: '14px' }}>
            <div className="kpi-header"><span className="kpi-title">Today's Revenue</span><div className="kpi-icon-wrap bg-primary-soft"><TrendingUp size={14} className="text-primary" /></div></div>
            <div className="kpi-value text-emerald" style={{ fontSize: '1.3rem' }}>{formatCurrency(todayRevenue)}</div>
            <div className="kpi-footer text-success"><ArrowUpRight size={10} /><span>+12% vs last Q</span></div>
          </div>
          <div className="card card-kpi" style={{ padding: '14px' }}>
            <div className="kpi-header"><span className="kpi-title">Today's Profit</span><div className="kpi-icon-wrap bg-emerald-soft"><DollarSign size={14} className="text-emerald" /></div></div>
            <div className="kpi-value" style={{ fontSize: '1.3rem' }}>{formatCurrency(todayProfit)}</div>
            <div className="kpi-footer text-success"><ArrowUpRight size={10} /><span>+15% vs last Q</span></div>
          </div>
          <div className="card card-kpi" style={{ padding: '14px' }}>
            <div className="kpi-header"><span className="kpi-title">Today's Expenses</span><div className="kpi-icon-wrap bg-red-soft"><TrendingDown size={14} className="text-danger" /></div></div>
            <div className="kpi-value text-orange" style={{ fontSize: '1.3rem' }}>{formatCurrency(todayExpenses)}</div>
            <div className="kpi-footer text-danger"><span>Restock costs</span></div>
          </div>
          <div className="card card-kpi" style={{ padding: '14px' }}>
            <div className="kpi-header"><span className="kpi-title">Orders</span><div className="kpi-icon-wrap bg-primary-soft"><ShoppingBag size={14} className="text-primary" /></div></div>
            <div className="kpi-value" style={{ fontSize: '1.3rem' }}>{todayOrders} Orders</div>
            <div className="kpi-footer text-muted"><span>Processed sales</span></div>
          </div>
          <div className="card card-kpi" style={{ padding: '14px' }}>
            <div className="kpi-header"><span className="kpi-title">Invoices</span><div className="kpi-icon-wrap bg-emerald-soft"><FileText size={14} className="text-emerald" /></div></div>
            <div className="kpi-value" style={{ fontSize: '1.3rem' }}>{todayInvoices} Compiled</div>
            <div className="kpi-footer text-muted"><span>PDF downloads ready</span></div>
          </div>
        </div>

        {/* Right Grid: Prominent Daily Profit Card (Requested Verbatim metrics) */}
        <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px' }}>
          <div>
            <div className="card-header-flex" style={{ marginBottom: '14px' }}>
              <div>
                <h3 className="card-title font-poppins" style={{ fontSize: '1.1rem', fontWeight: 700 }}>Daily Profit Recap</h3>
                <p className="card-subtitle">Yesterday's operational margin audit</p>
              </div>
              <Percent size={18} className="text-emerald" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Revenue:</span>
                <strong>{formatCurrency(yesterdayRevenue)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Expenses:</span>
                <strong style={{ color: 'var(--orange)' }}>{formatCurrency(yesterdayExpenses)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Net Profit:</span>
                <strong style={{ color: 'var(--emerald)' }}>{formatCurrency(yesterdayProfit)}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--background)', borderRadius: '10px', padding: '10px 14px', border: '1px solid var(--border)', marginTop: '16px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Audit Profit Margin:</span>
            <strong style={{ fontSize: '1.15rem', color: 'var(--primary)' }}>{yesterdayProfitMargin}% Margin</strong>
          </div>
        </div>

      </div>

      {/* Search & Tabs Row */}
      <div className="card-header-actions mb-4" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        {/* Date Filters tabs */}
        <div style={{ display: 'flex', gap: '6px', background: 'var(--card-bg)', border: '1px solid var(--border)', padding: '4px', borderRadius: '10px' }}>
          {[
            { id: "all", label: "All History" },
            { id: "today", label: "Today" },
            { id: "yesterday", label: "Yesterday" },
            { id: "week", label: "This Week" },
            { id: "month", label: "This Month" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setHistoryTab(tab.id)}
              className={`btn ${historyTab === tab.id ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: '0.72rem', height: '28px', border: 'none' }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search bar */}
        <div className="search-box-wrap" style={{ flex: 1, minWidth: '240px' }}>
          <Search size={14} className="search-icon" />
          <input
            type="text"
            className="input-search"
            placeholder="Search sale ID, client or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ fontSize: '0.78rem' }}
          />
        </div>
      </div>

      {/* Recent Invoices Table (Detailed list) */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Customer</th>
                <th>Products Sold</th>
                <th>Quantity</th>
                <th>Selling Price</th>
                <th>Total Earned</th>
                <th>Profit Margin</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Time Logged</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {activeInvoicesList.map(inv => {
                const profitVal = inv.profit || Math.round(inv.amount * 0.35);
                return (
                  <tr key={inv.id} style={{ cursor: 'pointer' }} onClick={() => setActiveInvoice(inv)}>
                    <td><strong style={{ fontSize: '0.78rem', color: 'var(--primary)', fontFamily: 'monospace' }}>{inv.id}</strong></td>
                    <td><strong>{inv.customer}</strong></td>
                    <td style={{ fontSize: '0.8rem' }}>{inv.item}</td>
                    <td>{inv.qty || 1} unit(s)</td>
                    <td>{formatCurrency(inv.subtotal / (inv.qty || 1))}</td>
                    <td><strong>{formatCurrency(inv.amount)}</strong></td>
                    <td style={{ color: 'var(--emerald)' }}>+{formatCurrency(profitVal)}</td>
                    <td><span className="pay-method">{inv.method || 'UPI'}</span></td>
                    <td>
                      <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : (inv.status === 'Pending' ? 'badge-warning' : 'badge-danger')
                        }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.time || formatDate(inv.date)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="act-btn" onClick={(e) => { e.stopPropagation(); setActiveInvoice(inv); }}><ChevronRight size={14} /></button>
                    </td>
                  </tr>
                );
              })}
              {activeInvoicesList.length === 0 && (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    No recorded sales matching selection filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice details modal popup */}
      {activeInvoice && (
        <div className="modal-overlay open">
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 className="modal-title font-poppins">Invoice Statement: {activeInvoice.id}</h3>
              <button className="modal-close" onClick={() => setActiveInvoice(null)}>&times;</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Customer Name:</span> <strong style={{ display: 'block' }}>{activeInvoice.customer}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Operations:</span> <strong style={{ display: 'block' }}>{activeInvoice.company}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Reconciled Date:</span> <strong>{formatDate(activeInvoice.date)}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Payment Channel:</span> <strong>{activeInvoice.method || 'UPI'}</strong></div>
              </div>

              <div style={{ background: 'var(--background)', borderRadius: '10px', padding: '14px', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Line Items</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '6px' }}>
                  <span>{activeInvoice.item} (x{activeInvoice.qty || 1})</span>
                  <strong>{formatCurrency(activeInvoice.subtotal)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px dashed var(--border)', paddingTop: '10px', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatCurrency(activeInvoice.subtotal)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST (18% Tax)</span><span>+{formatCurrency(activeInvoice.gst || 0)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--emerald)' }}><span>Net Profit Margin</span><span>+{formatCurrency(activeInvoice.profit || Math.round(activeInvoice.amount * 0.35))}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, borderTop: '1px solid var(--border)', paddingTop: '6px', marginTop: '4px' }}>
                  <span>Total Due</span>
                  <span style={{ color: 'var(--primary)' }}>{formatCurrency(activeInvoice.amount)}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setActiveInvoice(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { addNotification("Invoice downloaded.", "success"); setActiveInvoice(null); }}><FileText size={14} style={{ marginRight: 6 }} /> Download PDF Invoice</button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Sale modal form popup */}
      {showQuickSale && (
        <div className="modal-overlay open">
          <div className="modal-card" style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <h3 className="modal-title font-poppins">Quick Sale Terminal</h3>
              <button className="modal-close" onClick={() => setShowQuickSale(false)}>&times;</button>
            </div>
            <form onSubmit={handleQuickSaleSubmit}>
              <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Customer Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={quickForm.customer}
                    onChange={(e) => setQuickForm({ ...quickForm, customer: e.target.value })}
                    placeholder="e.g. Walk-in Customer or client name"
                  />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Select Product Item *</label>
                  <select
                    className="form-control"
                    value={quickForm.sku}
                    onChange={(e) => {
                      const sku = e.target.value;
                      const prod = products.find(p => p.sku === sku);
                      setQuickForm({
                        ...quickForm,
                        sku: sku,
                        price: prod ? prod.price : 0
                      });
                    }}
                  >
                    {products.map(p => (
                      <option key={p.sku} value={p.sku}>
                        {p.name} (Qty: {p.quantity} left) — ₹{p.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Sales Quantity *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quickForm.qty}
                    onChange={(e) => setQuickForm({ ...quickForm, qty: Number(e.target.value) })}
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Selling Price (₹) *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quickForm.price}
                    onChange={(e) => setQuickForm({ ...quickForm, price: Number(e.target.value) })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Discount Amount (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quickForm.discount}
                    onChange={(e) => setQuickForm({ ...quickForm, discount: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Tax Rate (GST %)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={quickForm.tax}
                    onChange={(e) => setQuickForm({ ...quickForm, tax: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Payment Method</label>
                  <select
                    className="form-control"
                    value={quickForm.method}
                    onChange={(e) => setQuickForm({ ...quickForm, method: e.target.value })}
                  >
                    <option>UPI</option>
                    <option>Cash</option>
                    <option>Credit Card</option>
                    <option>Bank Transfer</option>
                  </select>
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Notes / Memo</label>
                  <textarea
                    className="form-control"
                    style={{ height: '60px', resize: 'none' }}
                    value={quickForm.notes}
                    onChange={(e) => setQuickForm({ ...quickForm, notes: e.target.value })}
                    placeholder="Log delivery notes or transaction IDs..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowQuickSale(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Check size={14} style={{ marginRight: 6 }} /> Register Sale & Deduct Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Sales;
