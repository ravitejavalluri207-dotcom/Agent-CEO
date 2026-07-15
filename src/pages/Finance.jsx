import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  Activity,
  Clock,
  FileText,
  Plus,
  Download,
  Trash2,
  Check,
  Zap,
  Users,
  Home,
  Megaphone,
  Code,
  Package
} from 'lucide-react';

const Finance = () => {
  const { invoices, expenses, setExpenses, addNotification, formatDate, setActiveTab } = useContext(AppContext);

  // --- Modals ---
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ payee: "", amount: "", category: "Software" });

  // --- Dynamic calculations ---
  const totalRevenue = invoices.reduce((s, i) => s + (i.status === "Paid" ? i.amount : 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const pendingPayments = invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + i.amount, 0);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const handleLogExpense = (e) => {
    e.preventDefault();
    if (!form.payee || !form.amount) return;

    const ref = "EXP-" + String(expenses.length + 1).padStart(3, "0");
    const today = new Date().toISOString().substring(0, 10);

    const newExp = {
      payee: form.payee,
      amount: Number(form.amount),
      ref: ref,
      category: form.category,
      date: today,
      status: "Paid",
      type: "Expense",
      method: "UPI"
    };

    setExpenses(prev => [newExp, ...prev]);
    setShowModal(false);
    addNotification(`Expense ${ref} of ₹${form.amount} logged under ${form.category}.`, "success");
    setForm({ payee: "", amount: "", category: "Software" });
  };

  const handleDeleteExpense = (ref) => {
    if (!confirm("Are you sure you want to remove this transaction entry?")) return;
    setExpenses(prev => prev.filter(e => e.ref !== ref));
    addNotification(`Transaction ${ref} deleted.`, "info");
  };

  // --- Category Totals ---
  const categoriesData = [
    { name: "Salary", amt: 1245000, icon: Users, bg: "bg-primary-soft", txt: "text-primary" },
    { name: "Rent", amt: 45000, icon: Home, bg: "bg-emerald-soft", txt: "text-emerald" },
    { name: "Electricity", amt: 12500, icon: Zap, bg: "bg-orange-soft", txt: "text-orange" },
    { name: "Marketing", amt: 300000, icon: Megaphone, bg: "bg-primary-soft", txt: "text-primary" },
    { name: "Software", amt: 830000, icon: Code, bg: "bg-emerald-soft", txt: "text-emerald" },
    { name: "Inventory Purchases", amt: 2500000, icon: Package, bg: "bg-orange-soft", txt: "text-orange" }
  ];

  return (
    <div className="crm-page">

      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Finance Dashboard</h2>
          <p>Supervise cash flows, input tax credit ledgers, division budgets, and operations logs.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => addNotification("Tax audit summary downloaded.", "success")}><Download size={14} style={{ marginRight: 6 }} /> Export Reports</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab("sales")}><Plus size={14} style={{ marginRight: 6 }} /> Create Invoice</button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={14} style={{ marginRight: 6 }} /> Add Expense</button>
        </div>
      </div>

      {/* 6 KPI Cards (No Chart.js sparklines) */}
      <div className="kpi-grid-6-fin mb-6">
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Total Revenue</span><div className="kpi-icon-wrap bg-emerald-soft"><TrendingUp size={16} className="text-emerald" /></div></div>
          <div className="kpi-value text-emerald">{formatCurrency(totalRevenue)}</div>
          <div className="kpi-footer text-success"><span>+12.4% vs last Q</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Net Profit</span><div className="kpi-icon-wrap bg-primary-soft"><TrendingUp size={16} className="text-primary" /></div></div>
          <div className="kpi-value" style={{ color: 'var(--primary)' }}>{formatCurrency(netProfit)}</div>
          <div className="kpi-footer text-success"><span>+15.2% margins</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Total Expenses</span><div className="kpi-icon-wrap bg-orange-soft"><TrendingDown size={16} className="text-orange" /></div></div>
          <div className="kpi-value text-orange">{formatCurrency(totalExpenses)}</div>
          <div className="kpi-footer text-danger"><span>Cost ratio audit</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Cash Flow</span><div className="kpi-icon-wrap bg-emerald-soft"><Activity size={16} className="text-emerald" /></div></div>
          <div className="kpi-value">₹8,75,000</div>
          <div className="kpi-footer text-success"><span>Reconciled</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Outstanding Payments</span><div className="kpi-icon-wrap bg-red-soft"><Clock size={16} className="text-danger" /></div></div>
          <div className="kpi-value text-danger">{formatCurrency(pendingPayments)}</div>
          <div className="kpi-footer text-danger"><span>Ledger claims</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">GST Payable</span><div className="kpi-icon-wrap bg-orange-soft"><FileText size={16} className="text-orange" /></div></div>
          <div className="kpi-value">₹1,45,000</div>
          <div className="kpi-footer text-muted"><span>Tax liability due</span></div>
        </div>
      </div>

      {/* Expense Category Balances */}
      <div className="card mb-6">
        <div className="card-header-flex" style={{ marginBottom: '14px' }}>
          <div><h3 className="card-title font-poppins">Expense Category Balances</h3><p className="card-subtitle">Reconciled cost breakdowns</p></div>
        </div>
        <div className="expense-cards-grid">
          {categoriesData.map(c => {
            const Icon = c.icon;
            return (
              <div key={c.name} className="exp-category-card">
                <div className={`exp-category-icon ${c.bg}`}><Icon size={16} className={c.txt} /></div>
                <div className="exp-category-info">
                  <label>{c.name}</label>
                  <strong>{formatCurrency(c.amt)}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cash Flow, GST, Budget & Health Grid (Clean 4 Columns) */}
      <div className="finance-grid-4 mb-6">
        {/* Cash Flow */}
        <div className="card glass-panel">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Cash Flow Section</h3><p className="card-subtitle">Net flows and projections</p></div>
          </div>
          <div className="cashflow-flow">
            <div className="cashflow-item"><span>Money In</span><strong style={{ color: 'var(--emerald)' }}>+ {formatCurrency(totalRevenue)}</strong></div>
            <div className="cashflow-item"><span>Money Out</span><strong style={{ color: '#ef4444' }}>- {formatCurrency(totalExpenses)}</strong></div>
            <div className="cashflow-item" style={{ borderTop: '2px solid var(--border)' }}><span>Net Cash Flow</span><strong>{formatCurrency(netProfit)}</strong></div>
            <div className="cashflow-item"><span>Expected Cash Flow (30D)</span><strong style={{ color: 'var(--primary)' }}>+ ₹8,75,000</strong></div>
          </div>
        </div>

        {/* GST Tax Summary */}
        <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-flex" style={{ marginBottom: '12px' }}>
              <div><h3 className="card-title font-poppins">GST Tax Summary</h3><p className="card-subtitle">GSTIN Ledger liability</p></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}><span>GST Collected</span><strong>₹4,30,000</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}><span>GST Paid (Credits)</span><strong>₹2,85,000</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, borderTop: '1px dashed var(--border)', paddingTop: '6px', marginTop: '4px' }}><span>Net GST Due</span><strong style={{ color: 'var(--orange)' }}>₹1,45,000</strong></div>
            </div>
          </div>
          <button className="btn btn-secondary w-full flex-center gap-2" onClick={() => addNotification("Tax report downloaded.", "success")} style={{ marginTop: '14px', fontSize: '0.75rem' }}>
            <Download size={12} /> Download GST Report
          </button>
        </div>

        {/* Budget Utilization */}
        <div className="card glass-panel">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Budget Utilization</h3><p className="card-subtitle">Budget caps across divisions</p></div>
          </div>
          <div className="budget-track-row">
            <div className="budget-bar-wrap">
              <div className="budget-bar-info"><label>Marketing</label><span>₹3,00,000 / ₹4,00,000 (75%)</span></div>
              <div className="progress-bar-track"><div className="progress-bar-fill green" style={{ width: '75%' }}></div></div>
            </div>
            <div className="budget-bar-wrap">
              <div className="budget-bar-info"><label>Procurement</label><span>₹25,00,000 / ₹28,00,000 (89%)</span></div>
              <div className="progress-bar-track"><div className="progress-bar-fill orange" style={{ width: '89%' }}></div></div>
            </div>
            <div className="budget-bar-wrap">
              <div className="budget-bar-info"><label>SaaS Tools</label><span>₹8,30,000 / ₹10,00,000 (83%)</span></div>
              <div className="progress-bar-track"><div className="progress-bar-fill green" style={{ width: '83%' }}></div></div>
            </div>
          </div>
        </div>

        {/* Health Progress dial */}
        <div className="card glass-panel health-score-card" style={{ justifyContent: 'center' }}>
          <div className="radial-health">94%</div>
          <h3 className="font-poppins" style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)', marginBottom: '2px' }}>Financial Health</h3>
          <span className="badge badge-success" style={{ marginBottom: '12px' }}>Excellent</span>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>Your business is financially healthy. Low risk of cash constraints.</p>
        </div>
      </div>

      {/* Recent Ledger Entries Transactions list */}
      <div className="card mb-6" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-poppins" style={{ fontSize: '0.95rem', fontWeight: 700 }}>Recent Ledger Entries</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Party / Vendor</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Method</th>
                <th>Date Logged</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(t => (
                <tr key={t.ref}>
                  <td><strong style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--primary)' }}>{t.ref}</strong></td>
                  <td><strong>{t.payee}</strong><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>{t.category}</span></td>
                  <td><strong style={{ color: t.type === 'Income' ? 'var(--emerald)' : '#ef4444' }}>{t.type === 'Income' ? '+' : '-'} {formatCurrency(t.amount)}</strong></td>
                  <td><span className={`badge ${t.type === 'Income' ? 'badge-success' : 'badge-neutral'}`}>{t.type || 'Expense'}</span></td>
                  <td><span className="pay-method">{t.method || 'UPI'}</span></td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{formatDate(t.date)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="act-btn" onClick={() => handleDeleteExpense(t.ref)} title="Delete entry" style={{ color: '#ef4444' }}><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Expense Modal Dialog */}
      {showModal && (
        <div className="modal-overlay open">
          <div className="modal-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 className="modal-title font-poppins">Log Expense</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleLogExpense}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group">
                  <label>Payee / Vendor *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.payee}
                    onChange={(e) => setForm({ ...form, payee: e.target.value })}
                    placeholder="e.g. Tata Power"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Amount (₹) *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Expense Category</label>
                  <select
                    className="form-control"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option>Rent</option>
                    <option>Marketing</option>
                    <option>Software</option>
                    <option>Electricity</option>
                    <option>Salary</option>
                    <option>Inventory Purchases</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Check size={14} style={{ marginRight: 6 }} /> Log Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Finance;
