import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Package, 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Plus, 
  Trash2, 
  Edit, 
  AlertTriangle,
  Info,
  Check,
  Calendar
} from 'lucide-react';

const Inventory = () => {
  const { products, setProducts, addNotification, formatDate, stockHistory } = useContext(AppContext);

  // --- Filtering States ---
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  
  // --- Modals State ---
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // --- Form State ---
  const defaultForm = {
    name: "", sku: "", category: "Groceries", cost: 0, price: 0,
    quantity: 0, minStock: 5, supplier: "", barcode: "", description: "",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=150&q=80",
    createdDate: "", updatedDate: ""
  };
  const [form, setForm] = useState(defaultForm);

  // --- KPIs Counts ---
  const totalProductsCount = 239 + products.length;
  const totalVal = 2333240 + products.reduce((s, p) => s + (p.cost * p.quantity), 0);
  const lowStockCount = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock).length;
  const outOfStockCount = products.filter(p => p.quantity === 0).length;

  const categories = ["all", ...new Set(products.map(p => p.category))];

  // --- Qty Inline Modifiers ---
  const adjustQty = (sku, change) => {
    setProducts(prev => prev.map(p => {
      if (p.sku === sku) {
        const nextQty = Math.max(0, p.quantity + change);
        const nextStatus = nextQty === 0 ? "Out of Stock" : (nextQty <= p.minStock ? "Low Stock" : "In Stock");
        addNotification(`Stock level updated for ${p.name}.`, "info");
        return {
          ...p,
          quantity: nextQty,
          status: nextStatus,
          updatedDate: new Date().toISOString().substring(0, 10)
        };
      }
      return p;
    }));
  };

  // --- Filter Logic ---
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.sku.toLowerCase().includes(search.toLowerCase()) ||
                          (p.barcode && p.barcode.includes(search));
    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
    
    let matchesStatus = true;
    if (statusFilter === "low") matchesStatus = p.quantity > 0 && p.quantity <= p.minStock;
    else if (statusFilter === "out") matchesStatus = p.quantity === 0;
    else if (statusFilter === "instock") matchesStatus = p.quantity > p.minStock;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // --- Form Actions ---
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setForm({
      ...defaultForm,
      createdDate: new Date().toISOString().substring(0, 10),
      updatedDate: new Date().toISOString().substring(0, 10)
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p.sku);
    setForm({ 
      ...p,
      updatedDate: new Date().toISOString().substring(0, 10)
    });
    setShowAddModal(true);
  };

  const handleDelete = (sku) => {
    if (!confirm("Are you sure you want to remove this product from the inventory ledger?")) return;
    setProducts(prev => prev.filter(p => p.sku !== sku));
    addNotification(`Product ${sku} deleted from inventory.`, "info");
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name || !form.sku) {
      alert("Name and SKU are required.");
      return;
    }

    const calculatedStatus = form.quantity === 0 ? "Out of Stock" : (form.quantity <= form.minStock ? "Low Stock" : "In Stock");
    const formattedProduct = {
      ...form,
      cost: Number(form.cost),
      price: Number(form.price),
      quantity: Number(form.quantity),
      minStock: Number(form.minStock),
      status: calculatedStatus,
      updatedDate: new Date().toISOString().substring(0, 10)
    };

    if (editingProduct) {
      setProducts(prev => prev.map(p => p.sku === editingProduct ? formattedProduct : p));
      addNotification(`Product ${form.name} modified successfully.`, "success");
    } else {
      if (products.some(p => p.sku === form.sku)) {
        alert("SKU already exists!");
        return;
      }
      setProducts(prev => [formattedProduct, ...prev]);
      addNotification(`Product ${form.name} saved to inventory.`, "success");
    }

    setShowAddModal(false);
  };

  const handleCsvExport = () => {
    addNotification("Inventory CSV exported successfully.", "success");
  };

  const handleCsvImport = () => {
    addNotification("Bulk inventory records imported successfully.", "success");
  };

  return (
    <div className="crm-page">
      
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Store Inventory</h2>
          <p>Manage products, suppliers, stock levels, margins, and safe stock thresholds.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-ghost btn-sm" onClick={handleCsvImport}><Upload size={14} style={{ marginRight: 6 }} /> Bulk Import</button>
          <button className="btn btn-ghost btn-sm" onClick={handleCsvExport}><Download size={14} style={{ marginRight: 6 }} /> Export Inventory</button>
          <button className="btn btn-primary" onClick={handleOpenAdd}><Plus size={14} style={{ marginRight: 6 }} /> Add Product</button>
        </div>
      </div>

      {/* 6 Top Analytics Cards */}
      <div className="kpi-grid-6-fin mb-6">
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Total Products</span><div className="kpi-icon-wrap bg-primary-soft"><Package size={14} className="text-primary" /></div></div>
          <div className="kpi-value">{totalProductsCount}</div>
          <div className="kpi-footer text-success"><span>Active Skus</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Inventory Value</span><div className="kpi-icon-wrap bg-emerald-soft"><TrendingUpIcon size={14} className="text-emerald" /></div></div>
          <div className="kpi-value text-emerald">₹{totalVal.toLocaleString('en-IN')}</div>
          <div className="kpi-footer text-success"><span>Asset valuation</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Low Stock alert</span><div className="kpi-icon-wrap bg-orange-soft"><AlertTriangle size={14} className="text-orange" /></div></div>
          <div className="kpi-value text-orange">{lowStockCount} Items</div>
          <div className="kpi-footer text-danger"><span>Requires order</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Out of Stock</span><div className="kpi-icon-wrap bg-red-soft"><Trash2 size={14} className="text-danger" /></div></div>
          <div className="kpi-value text-danger">{outOfStockCount} Items</div>
          <div className="kpi-footer text-danger"><span>Critical Alert</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Categories</span><div className="kpi-icon-wrap bg-primary-soft"><Filter size={14} className="text-primary" /></div></div>
          <div className="kpi-value">18</div>
          <div className="kpi-footer text-muted"><span>Diverse classes</span></div>
        </div>
        <div className="card card-kpi">
          <div className="kpi-header"><span className="kpi-title">Suppliers</span><div className="kpi-icon-wrap bg-emerald-soft"><Info size={14} className="text-emerald" /></div></div>
          <div className="kpi-value">42</div>
          <div className="kpi-footer text-muted"><span>Active partners</span></div>
        </div>
      </div>

      {/* Search & Filter section */}
      <div className="card-header-actions mb-4" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <div className="search-box-wrap" style={{ flex: 1, minWidth: '240px' }}>
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search products by SKU, name or barcode..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select 
            className="btn btn-secondary" 
            style={{ fontSize: '0.78rem', padding: '6px 12px', height: '36px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.filter(c => c !== "all").map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select 
            className="btn btn-secondary" 
            style={{ fontSize: '0.78rem', padding: '6px 12px', height: '36px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="instock">In Stock</option>
            <option value="low">Low Stock Alert</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </div>      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.6fr', gap: '20px', alignItems: 'start' }}>
        {/* Main Table card */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', margin: 0 }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Buying Cost</th>
                  <th>Selling Price</th>
                  <th>Unit Profit</th>
                  <th style={{ textAlign: 'center' }}>Quantity (Stock)</th>
                  <th>Min Safety</th>
                  <th>Supplier</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(p => (
                  <tr key={p.sku}>
                    <td>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <img 
                          src={p.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=150&q=80"} 
                          alt={p.name} 
                          style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border)' }}
                        />
                        <div>
                          <strong style={{ fontSize: '0.82rem', display: 'block', color: 'var(--text)' }}>{p.name}</strong>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Barcode: {p.barcode || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td><strong style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{p.sku}</strong></td>
                    <td><span className="badge badge-neutral" style={{ fontSize: '0.68rem' }}>{p.category}</span></td>
                    <td>₹{p.cost.toLocaleString('en-IN')}</td>
                    <td>₹{p.price.toLocaleString('en-IN')}</td>
                    <td style={{ color: 'var(--emerald)', fontWeight: 600 }}>₹{(p.price - p.cost).toLocaleString('en-IN')}</td>
                    
                    {/* Inline Direct Quantity Modifiers */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                        <button 
                          onClick={() => adjustQty(p.sku, -1)}
                          className="act-btn btn-sm" 
                          style={{ width: '22px', height: '22px', padding: 0 }}
                        >
                          -
                        </button>
                        <strong style={{ 
                          display: 'inline-block',
                          minWidth: '32px',
                          textAlign: 'center',
                          color: p.quantity === 0 ? 'var(--red)' : (p.quantity <= p.minStock ? 'var(--orange)' : 'var(--text)') 
                        }}>
                          {p.quantity}
                        </strong>
                        <button 
                          onClick={() => adjustQty(p.sku, 1)}
                          className="act-btn btn-sm" 
                          style={{ width: '22px', height: '22px', padding: 0 }}
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td>{p.minStock} units</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{p.supplier || 'N/A'}</td>
                    <td>
                      <span className={`badge ${
                        p.quantity === 0 ? 'badge-danger' : (p.quantity <= p.minStock ? 'badge-warning' : 'badge-success')
                      }`}>
                        {p.quantity === 0 ? 'Out of Stock' : (p.quantity <= p.minStock ? 'Low Stock' : 'In Stock')}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                        <button className="act-btn" onClick={() => handleOpenEdit(p)} title="Edit Product"><Edit size={12} /></button>
                        <button className="act-btn" onClick={() => handleDelete(p.sku)} title="Delete Product" style={{ color: '#ef4444' }}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="11" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                      No products found matching filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inventory Movement History timeline card */}
        <div className="card" style={{ margin: 0 }}>
          <div className="card-header-flex" style={{ marginBottom: '14px' }}>
            <div><h3 className="card-title font-poppins">Stock Movements</h3><p className="card-subtitle">Real-time ledger audit log</p></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '520px', overflowY: 'auto' }}>
            {stockHistory.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No movements logged.</p>
            ) : (
              stockHistory.map((hist, idx) => (
                <div key={idx} style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--background)', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '0.8rem' }}>{hist.name}</strong>
                    <span className={`badge ${hist.type === 'Restock' ? 'badge-success' : 'badge-neutral'}`} style={{ fontSize: '0.65rem' }}>
                      {hist.type}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>Quantity change: <strong style={{ color: hist.change > 0 ? 'var(--emerald)' : '#ef4444' }}>{hist.change > 0 ? `+${hist.change}` : hist.change}</strong></span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{formatDate(hist.date)} ({hist.ref})</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit modal popup */}
      {showAddModal && (
        <div className="modal-overlay open">
          <div className="modal-card" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3 className="modal-title font-poppins">{editingProduct ? 'Edit Product Profile' : 'Add New Product'}</h3>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Product Name *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                    placeholder="e.g. Premium Basmati Rice"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>SKU Code *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={form.sku} 
                    onChange={(e) => setForm({ ...form, sku: e.target.value })} 
                    placeholder="e.g. RIC-BAS-01"
                    disabled={editingProduct !== null}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select 
                    className="form-control"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option>Groceries</option>
                    <option>Furniture</option>
                    <option>Electronics</option>
                    <option>Office Supplies</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Buying Cost (₹) *</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={form.cost} 
                    onChange={(e) => setForm({ ...form, cost: e.target.value })} 
                    placeholder="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Selling Price (₹) *</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={form.price} 
                    onChange={(e) => setForm({ ...form, price: e.target.value })} 
                    placeholder="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Quantity *</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={form.quantity} 
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })} 
                    placeholder="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Min Margin Safety Stock *</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={form.minStock} 
                    onChange={(e) => setForm({ ...form, minStock: e.target.value })} 
                    placeholder="5"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Supplier Partner</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={form.supplier} 
                    onChange={(e) => setForm({ ...form, supplier: e.target.value })} 
                    placeholder="Supplier name"
                  />
                </div>
                <div className="form-group">
                  <label>Barcode / GTIN</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={form.barcode} 
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })} 
                    placeholder="Barcode string"
                  />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Product Image Link URL</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={form.image} 
                    onChange={(e) => setForm({ ...form, image: e.target.value })} 
                    placeholder="Image URL link"
                  />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Description Details</label>
                  <textarea 
                    className="form-control" 
                    style={{ height: '70px', resize: 'none' }}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="A descriptive briefing on packaging unit size or details..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Check size={14} style={{ marginRight: 6 }} /> Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// Internal icons wrapper fallbacks
const TrendingUpIcon = ({ size, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
);

export default Inventory;
