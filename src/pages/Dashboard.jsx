import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import {
  TrendingUp,
  DollarSign,
  CreditCard,
  Clock,
  Package,
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  FileText,
  UserPlus
} from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register Chart.js elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const {
    products,
    invoices,
    expenses,
    setActiveTab,
    theme,
    addNotification,
    formatDate
  } = useContext(AppContext);

  // --- Dynamic KPI Calculations ---
  // Today's Sales = sum of paid invoices today (2026-07-07)
  const todaySales = invoices
    .filter(i => i.date === "2026-07-07" && i.status === "Paid")
    .reduce((sum, i) => sum + i.amount, 0);

  // Today's Expenses = sum of expenses today
  const todayExpenses = expenses
    .filter(e => e.date === "2026-07-07")
    .reduce((sum, e) => sum + e.amount, 0);

  const todayProfit = todaySales - todayExpenses;

  // Pending Payments = sum of invoices not Paid
  const pendingPayments = invoices
    .filter(i => i.status !== "Paid")
    .reduce((sum, i) => sum + i.amount, 0);

  // Inventory value = base scaling amount + cost * quantity
  const inventoryValue = 186300 + products.reduce((sum, p) => sum + (p.cost * p.quantity), 0);

  // Low stock count
  const lowStockCount = products.filter(p => p.quantity <= p.minStock).length;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  // --- Chart.js Data Configuration ---
  const isDark = theme === 'dark';
  const labelColor = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';

  // 1. Revenue Overview (Line chart)
  const revenueLineData = {
    labels: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [{
      label: 'Monthly Revenue (₹)',
      data: [320000, 380000, 420000, 390000, 450000, 4875000],
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.08)',
      fill: true,
      tension: 0.4
    }]
  };

  // 2. Monthly Sales (Bar chart)
  const salesBarData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Units Sold',
      data: [12, 18, 14, 25, 30, 45, 24],
      backgroundColor: '#10b981',
      borderRadius: 6
    }]
  };

  // 3. Expense Breakdown (Doughnut)
  const expenseDoughnutData = {
    labels: ['Rent', 'Marketing', 'Inventory', 'Electricity', 'Software'],
    datasets: [{
      data: [45000, 30000, 45000, 12500, 4800],
      backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      borderWidth: 0
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'transparent' }, ticks: { color: labelColor } },
      y: { grid: { color: gridColor }, ticks: { color: labelColor } }
    }
  };

  // --- Dynamic Recent Logs ---
  const recentInvoices = invoices.slice(0, 3);

  // --- AI Insights List ---
  const aiInsights = [
    { text: "Increase premium basmati rice restock parameters prior to Friday weekend spikes.", badge: "Restock", type: "warning" },
    { text: "Pending outstanding payment ₹15,576 from Devi Enterprises overdue by 3 days.", badge: "Payments", type: "urgent" },
    { text: "Operational profits are projected to climb by 15% following lower SaaS cost limits.", badge: "Reconciled", type: "success" },
    { text: "Suggest cross-selling Basmati Rice with Soyabean Oil — 74% buyer overlap detected.", badge: "Offer", type: "info" }
  ];

  return (
    <div className="crm-page">
      {/* Page Welcome Row */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Good Morning Ravi 👋</h2>
          <p>Welcome back to Agent CEO AI. Your Business. One AI CEO.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab("reports")}>
            <FileText size={14} style={{ marginRight: 6 }} /> Export Reports
          </button>
          <button className="btn btn-primary" onClick={() => setActiveTab("sales")}>
            <Plus size={14} style={{ marginRight: 6 }} /> Record Sale
          </button>
        </div>
      </div>

      {/* Greeting Summary Splits */}
      <div className="dashboard-welcome-row mb-6" style={{ display: 'grid', gridTemplateColumns: '1fr 450px', gap: '24px', alignItems: 'start' }}>
        <div className="card glass-panel" style={{ padding: '20px 24px' }}>
          <h4 style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={13} className="text-primary" />
            AI Executive Summary
          </h4>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', borderRadius: '50%', background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <ArrowUpRight size={12} />
              </span>
              <span>Sales increased <strong style={{ color: 'var(--emerald)' }}>12%</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', borderRadius: '50%', background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <ArrowDownRight size={12} />
              </span>
              <span>Expenses reduced <strong style={{ color: 'var(--emerald)' }}>8%</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', borderRadius: '50%', background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <ArrowUpRight size={12} />
              </span>
              <span>Profit increased <strong style={{ color: 'var(--emerald)' }}>15%</strong></span>
            </div>
          </div>
        </div>

        {/* Health radial dial */}
        <div className="card glass-panel" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ position: 'relative', width: '70px', height: '70px', flexShrink: 0 }}>
              <svg width="70" height="70" style={{ transform: 'rotate(-90deg)' }}>
                <circle stroke="var(--border)" strokeWidth="5" fill="transparent" r="28" cx="35" cy="35" />
                <circle stroke="var(--emerald)" strokeWidth="5" fill="transparent" r="28" cx="35" cy="35" strokeDasharray="176" strokeDashoffset="14" />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '1.15rem', color: 'var(--text)', fontWeight: 700 }}>92%</div>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                <h4 className="font-poppins" style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Business Health</h4>
                <span className="badge badge-success" style={{ padding: '2px 6px', fontSize: '0.65rem' }}>Excellent</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.35 }}>
                AI Analysis: Buffer capital index is optimal. Operating cash balances remain steady.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6 KPI Cards Grid */}
      <div className="kpi-grid-6-fin mb-6">
        <div className="card card-kpi" onClick={() => setActiveTab("sales")}>
          <div className="kpi-header"><span className="kpi-title">Today's Sales</span><div className="kpi-icon-wrap bg-primary-soft"><TrendingUp size={16} className="text-primary" /></div></div>
          <div className="kpi-value text-emerald">{formatCurrency(todaySales)}</div>
          <div className="kpi-footer text-success"><ArrowUpRight size={12} /><span>+12.4% vs yesterday</span></div>
        </div>
        <div className="card card-kpi" onClick={() => setActiveTab("sales")}>
          <div className="kpi-header"><span className="kpi-title">Today's Profit</span><div className="kpi-icon-wrap bg-emerald-soft"><DollarSign size={16} className="text-emerald" /></div></div>
          <div className="kpi-value">{formatCurrency(todayProfit)}</div>
          <div className="kpi-footer text-success"><ArrowUpRight size={12} /><span>+15.2% vs yesterday</span></div>
        </div>
        <div className="card card-kpi" onClick={() => setActiveTab("finance")}>
          <div className="kpi-header"><span className="kpi-title">Today's Expenses</span><div className="kpi-icon-wrap bg-red-soft"><CreditCard size={16} className="text-danger" /></div></div>
          <div className="kpi-value text-orange">{formatCurrency(todayExpenses)}</div>
          <div className="kpi-footer text-success"><ArrowDownRight size={12} /><span>-8% lower costs</span></div>
        </div>
        <div className="card card-kpi" onClick={() => setActiveTab("sales")}>
          <div className="kpi-header"><span className="kpi-title">Pending Payments</span><div className="kpi-icon-wrap bg-orange-soft"><Clock size={16} className="text-orange" /></div></div>
          <div className="kpi-value text-danger">{formatCurrency(pendingPayments)}</div>
          <div className="kpi-footer text-muted"><span>Invoice ledger dues</span></div>
        </div>
        <div className="card card-kpi" onClick={() => setActiveTab("inventory")}>
          <div className="kpi-header"><span className="kpi-title">Inventory Value</span><div className="kpi-icon-wrap bg-emerald-soft"><Package size={16} className="text-emerald" /></div></div>
          <div className="kpi-value">{formatCurrency(inventoryValue)}</div>
          <div className="kpi-footer text-success"><ArrowUpRight size={12} /><span>+0.8% asset asset</span></div>
        </div>
        <div className="card card-kpi" onClick={() => setActiveTab("inventory")}>
          <div className="kpi-header"><span className="kpi-title">Low Stock</span><div className="kpi-icon-wrap bg-red-soft"><AlertTriangle size={16} className="text-danger" /></div></div>
          <div className="kpi-value text-danger">{lowStockCount} Products</div>
          <div className="kpi-footer text-danger"><span>Requires reorder</span></div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="charts-grid-3 mb-6">
        <div className="card glass-panel">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Revenue Overview</h3><p className="card-subtitle">Monthly sales growth line</p></div>
          </div>
          <div className="chart-wrap-sm"><Line data={revenueLineData} options={chartOptions} /></div>
        </div>
        <div className="card glass-panel">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Weekly Units Sold</h3><p className="card-subtitle">Bar representation of store volume</p></div>
          </div>
          <div className="chart-wrap-sm"><Bar data={salesBarData} options={chartOptions} /></div>
        </div>
        <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', justify: 'space-between' }}>
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Cost Distributions</h3><p className="card-subtitle">Doughnut breakdown of expenses</p></div>
          </div>
          <div className="chart-wrap-sm" style={{ height: '140px' }}><Doughnut data={expenseDoughnutData} options={{ responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false } } }} /></div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563eb', display: 'inline-block' }}></span> Rent</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span> Marketing</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span> Inventory</span>
          </div>
        </div>
      </div>

      {/* Split Row: Transactions and Top Products */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', marginBottom: '24px' }}>
        {/* Recent Invoices list */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 className="font-poppins" style={{ fontSize: '0.95rem', fontWeight: 700 }}>Recent Ledger Invoices</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Customer</th>
                  <th>Final Amount</th>
                  <th>Status</th>
                  <th>Reconciled</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map(inv => (
                  <tr key={inv.id}>
                    <td><strong style={{ fontSize: '0.78rem', color: 'var(--primary)', fontFamily: 'monospace' }}>{inv.id}</strong></td>
                    <td>{inv.customer}</td>
                    <td><strong style={{ color: 'var(--text)' }}>{formatCurrency(inv.amount)}</strong></td>
                    <td>
                      <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : (inv.status === 'Pending' ? 'badge-warning' : 'badge-danger')}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDate(inv.date)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top selling product lines */}
        <div className="card">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Best Selling Products</h3><p className="card-subtitle">Highest volume lines</p></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {products.slice(0, 3).map((p, i) => (
              <div key={p.sku} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <strong>{p.name}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>{p.quantity} left</span>
                </div>
                <div className="progress-bar-track">
                  <div className={`progress-bar-fill ${i === 0 ? 'green' : (i === 1 ? 'blue' : 'orange')}`} style={{ width: `${Math.min(100, (p.quantity / 50) * 100)}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI recommendation insights */}
      <div className="grid-2-col">
        {/* AI Insight pane */}
        <div className="ai-panel">
          <div className="ai-panel-title">
            <Sparkles size={16} className="text-primary font-pulse" />
            <h3>AI Business OS Intelligence</h3>
            <span className="ai-badge">Insights Active</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {aiInsights.map((insight, idx) => (
              <div key={idx} className="ai-insight-item">
                <div className={`ai-insight-icon ${insight.type === 'warning' ? 'bg-orange-soft text-orange' : (insight.type === 'urgent' ? 'bg-red-soft text-danger' : 'bg-emerald-soft text-emerald')}`}>
                  <Sparkles size={14} />
                </div>
                <div className="ai-insight-body">
                  <p dangerouslySetInnerHTML={{ __html: insight.text }}></p>
                  <span>{insight.badge} alert</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-flex">
              <div><h3 className="card-title font-poppins">Quick Actions Shortcut</h3><p className="card-subtitle">Quick access tabs</p></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button className="btn btn-ghost text-left" onClick={() => setActiveTab("ai-assistant")} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.8rem' }}>
                <Sparkles size={14} className="text-primary" /> Ask AI Assistant
              </button>
              <button className="btn btn-ghost text-left" onClick={() => setActiveTab("inventory")} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.8rem' }}>
                <Package size={14} className="text-emerald" /> Manage Products
              </button>
              <button className="btn btn-ghost text-left" onClick={() => setActiveTab("sales")} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.8rem' }}>
                <Clock size={14} className="text-orange" /> Sales Calendar
              </button>
              <button className="btn btn-ghost text-left" onClick={() => setActiveTab("customers")} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.8rem' }}>
                <UserPlus size={14} className="text-primary" /> CRM Client Manager
              </button>
            </div>
          </div>
          <button className="btn btn-secondary w-full mt-4" onClick={() => setActiveTab("settings")}>Adjust System Settings</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
