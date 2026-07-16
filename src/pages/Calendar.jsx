import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Calendar as CalendarIcon, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  CheckCircle, 
  Info,
  DollarSign,
  TrendingUp,
  Award
} from 'lucide-react';

const Calendar = () => {
  const { invoices, expenses, products, formatDate } = useContext(AppContext);
  const [selectedDay, setSelectedDay] = useState(7); // Defaults to July 7th

  // Render a clean monthly calendar grid for July 2026
  // July 2026 starts on a Wednesday (so 3 blank days: Sun, Mon, Tue)
  const daysInJuly = 31;
  const startOffset = 3; 

  const getDayData = (day) => {
    const dateStr = `2026-07-${String(day).padStart(2, '0')}`;
    const dayInvs = invoices.filter(i => i.date === dateStr);
    const dayExps = expenses.filter(e => e.date === dateStr);
    
    const salesTotal = dayInvs.reduce((s, i) => s + i.amount, 0);
    const expensesTotal = dayExps.reduce((s, e) => s + e.amount, 0);
    const profitTotal = salesTotal - expensesTotal;

    return {
      sales: salesTotal,
      expenses: expensesTotal,
      profit: profitTotal,
      invoiceCount: dayInvs.length,
      orders: dayInvs.reduce((s, i) => s + (i.qty || 1), 0),
      customers: new Set(dayInvs.map(i => i.customer)).size,
      bestSeller: day === 7 ? "Premium Basmati Rice" : (day === 6 ? "Ergonomic Mesh Chair" : "None"),
      worstSeller: day === 7 ? "Whole Milk Pack (1L)" : (day === 6 ? "Organic Refined Oil (1L)" : "None"),
      summary: day === 7 
        ? "Sales increased by 12% compared to yesterday due to wholesale monitor orders."
        : (day === 6 ? "Restocked safety dairy products. Margins remain steady at 15.2%." : "No operations registered on this date.")
    };
  };

  // Compile calendar cells
  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ day: null, data: null });
  }
  for (let d = 1; d <= daysInJuly; d++) {
    cells.push({ day: d, data: getDayData(d) });
  }

  const selectedData = getDayData(selectedDay);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const lowStockProducts = (products || []).filter(p => p.quantity <= p.minStock);
  const pendingInvoices = (invoices || []).filter(i => i.status !== "Paid");

  return (
    <div className="crm-page">
      
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Operations Calendar</h2>
          <p>Trace daily transactions, profit reports, and safety stock reorders by clicking dates.</p>
        </div>
      </div>

      {/* Grid: Calendar Left, Stats Right */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start', marginBottom: '24px' }}>
        
        {/* Month grid card */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 className="font-poppins" style={{ fontSize: '1.1rem', fontWeight: 700 }}>July 2026</h3>
            <span className="badge badge-primary">Current Month</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', fontWeight: 600, fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
            <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
            {cells.map((cell, idx) => {
              if (!cell.day) return <div key={`empty-${idx}`} style={{ height: '56px' }}></div>;
              
              const isSelected = selectedDay === cell.day;
              const hasActivity = cell.data.sales > 0 || cell.data.expenses > 0;
              
              return (
                <button
                  key={cell.day}
                  onClick={() => setSelectedDay(cell.day)}
                  style={{
                    height: '56px',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--primary-soft)' : 'var(--card-bg)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '6px',
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                >
                  <span style={{ fontSize: '0.85rem', fontWeight: isSelected ? 700 : 500, color: 'var(--text)' }}>
                    {cell.day}
                  </span>
                  {hasActivity && (
                    <span style={{ 
                      fontSize: '0.62rem', 
                      color: cell.data.sales > cell.data.expenses ? 'var(--emerald)' : 'var(--orange)',
                      fontWeight: 700,
                      alignSelf: 'center'
                    }}>
                      ₹{cell.data.sales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day details stats pane */}
        <div className="card glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Activity Ledger Overview</span>
            <h3 className="font-poppins" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginTop: '2px' }}>
              {selectedDay} July 2026
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Today's Sales</span>
              <strong style={{ color: 'var(--emerald)' }}>{formatCurrency(selectedData.sales)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Today's Expenses</span>
              <strong style={{ color: 'var(--orange)' }}>{formatCurrency(selectedData.expenses)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Net Profit</span>
              <strong style={{ color: 'var(--primary)' }}>{formatCurrency(selectedData.profit)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total Invoices</span>
              <strong>{selectedData.invoiceCount} invoices</strong>
            </div>
          </div>

          {selectedData.sales > 0 && (
            <div style={{ background: 'var(--background)', borderRadius: '10px', padding: '12px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', gap: '6px', fontSize: '0.78rem' }}>
                <Award size={14} className="text-primary" />
                <span>Best Seller: <strong>{selectedData.bestSeller}</strong></span>
              </div>
              <div style={{ display: 'flex', gap: '6px', fontSize: '0.78rem' }}>
                <TrendingUp size={14} className="text-orange" />
                <span>Lowest Seller: <strong>{selectedData.worstSeller}</strong></span>
              </div>
            </div>
          )}

          {/* Reminders & Live Schedule Alerts */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
            <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Reminders & Schedule</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {lowStockProducts.slice(0, 2).map(p => (
                <div key={p.sku} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--orange)' }}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--orange)' }}></span>
                  <span>Restock: <strong>{p.name}</strong> is low ({p.quantity} units)</span>
                </div>
              ))}
              {pendingInvoices.slice(0, 2).map(inv => (
                <div key={inv.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)' }}></span>
                  <span>Invoice: <strong>{inv.id}</strong> ({inv.customer}) due {inv.due}</span>
                </div>
              ))}
              {lowStockProducts.length === 0 && pendingInvoices.length === 0 && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✓ No urgent operational reminders today.</span>
              )}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
            <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '6px' }}>AI Summary Report</span>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0, fontStyle: 'italic' }}>
              "{selectedData.summary}"
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Calendar;
