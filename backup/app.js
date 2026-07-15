/* ==========================================
   AGENT CEO AI - APPLICATION CONTROLLER & ENGINE
   ========================================== */

const todayStr = new Date().toISOString().substring(0, 10);
const yesterdayStr = new Date(Date.now() - 86400000).toISOString().substring(0, 10);
const twoDaysAgoStr = new Date(Date.now() - 2 * 86400000).toISOString().substring(0, 10);
const threeDaysAgoStr = new Date(Date.now() - 3 * 86400000).toISOString().substring(0, 10);

const INITIAL_STATE = {
  products: [
    { name: "Premium Basmati Rice", sku: "RIC-BAS-01", category: "Groceries", quantity: 400, cost: 80, price: 120 },
    { name: "Ergonomic Mesh Chair", sku: "CHR-ERG-01", category: "Furniture", quantity: 30, cost: 1500, price: 2500 },
    { name: "4K IPS USB-C Monitor 27\"", sku: "MON-27-IPS", category: "Electronics", quantity: 20, cost: 3000, price: 4400 },
    { name: "Pro Ultra Laptop 16\"", sku: "LAP-UL-16", category: "Electronics", quantity: 10, cost: 10000, price: 12580 },
    { name: "Whole Milk Pack (1L)", sku: "MLK-WHL-01", category: "Groceries", quantity: 3, cost: 40, price: 60 },
    { name: "Refined Oil 1L", sku: "OIL-REF-01", category: "Groceries", quantity: 2, cost: 120, price: 150 },
    { name: "Office Desk", sku: "DSK-OFF-01", category: "Furniture", quantity: 4, cost: 1200, price: 2000 },
    { name: "Wireless Mouse", sku: "MOU-WRL-01", category: "Electronics", quantity: 5, cost: 500, price: 800 },
    { name: "Notebook A5", sku: "NTB-A5-01", category: "Office Supplies", quantity: 1, cost: 60, price: 100 },
    { name: "Gel Pen (Box)", sku: "PEN-GEL-01", category: "Office Supplies", quantity: 2, cost: 140, price: 200 }
  ],
  invoices: [
    { id: "INV-2026-001", customer: "Priya Sharma (Ravi Traders)", date: todayStr, due: new Date(Date.now() + 14 * 86400000).toISOString().substring(0, 10), item: "Premium Basmati Rice", qty: 100, rate: 120, amount: 12000, status: "Paid" },
    { id: "INV-2026-002", customer: "Amit Patel (Apna Bazar)", date: todayStr, due: new Date(Date.now() + 14 * 86400000).toISOString().substring(0, 10), item: "Pro Ultra Laptop 16\"", qty: 1, rate: 12580, amount: 12580, status: "Paid" },
    { id: "INV-2026-003", customer: "Ravi Traders", date: yesterdayStr, due: new Date(Date.now() + 10 * 86400000).toISOString().substring(0, 10), item: "Ergonomic Mesh Chair", qty: 10, rate: 2500, amount: 25000, status: "Pending" },
    { id: "INV-2026-004", customer: "Sharma Stores", date: twoDaysAgoStr, due: new Date(Date.now() + 5 * 86400000).toISOString().substring(0, 10), item: "4K IPS USB-C Monitor 27\"", qty: 3, rate: 4400, amount: 13200, status: "Pending" }
  ],
  customers: [
    { name: "Priya Sharma", company: "Ravi Traders", email: "priya@ravitraders.com", phone: "+91 98765 43210", status: "Active Customer", ltv: 37000.00 },
    { name: "Amit Patel", company: "Apna Bazar", email: "amit@apnabazar.in", phone: "+91 87654 32109", status: "Active Customer", ltv: 12580.00 },
    { name: "Rajesh Kumar", company: "Sharma Stores", email: "rajesh@sharmastores.com", phone: "+91 76543 21098", status: "Lead Qualified", ltv: 13200.00 }
  ],
  expenses: [
    { category: "Inventory Procurement", payee: "Global Suppliers", date: todayStr, ref: "EXP-INV-101", amount: 5420.00, receipt: true },
    { category: "Marketing", payee: "Meta Ads", date: todayStr, ref: "EXP-MKT-202", amount: 3000.00, receipt: true },
    { category: "Software SaaS", payee: "Microsoft Cloud Services", date: yesterdayStr, ref: "EXP-SFT-303", amount: 4800.00, receipt: true }
  ],
  chatHistory: [
    { sender: "ai", text: "Chief Executive Agent fully loaded. Systems analyzed: 10 inventory channels active, 3 customer accounts mapped, 4 invoices tracked. Current operational rating is **Optimal**.", time: "08:31 AM" }
  ],
  logs: [
    { text: "AI Agent carried out automated inventory check", ref: "SYS-001", category: "Audit", amount: 0, exec: "AI CEO", time: todayStr + " 08:00" },
    { text: "Invoice generated for Priya Sharma (Ravi Traders)", ref: "INV-2026-001", category: "Billing", amount: 12000.00, exec: "AI CEO", time: todayStr + " 09:15" },
    { text: "Invoice generated for Amit Patel (Apna Bazar)", ref: "INV-2026-002", category: "Billing", amount: 12580.00, exec: "AI CEO", time: todayStr + " 10:30" }
  ]
};

// Global App State Object
let state = {};

// Active Charts Instances
let salesTrendChartInst = null;
let revExpChartInst = null;
let topProductsChartInst = null;
let monthlyGrowthChartInst = null;

// ==========================================
// 2. State & Storage Engine
// ==========================================
function loadState() {
  const localData = localStorage.getItem("agent_ceo_state");
  if (localData) {
    try {
      state = JSON.parse(localData);
    } catch (e) {
      console.error("Failed parsing local storage, resetting state", e);
      state = JSON.parse(JSON.stringify(INITIAL_STATE));
    }
  } else {
    state = JSON.parse(JSON.stringify(INITIAL_STATE));
    saveState();
  }
}

function saveState() {
  localStorage.setItem("agent_ceo_state", JSON.stringify(state));
}

// Log a system action
function logAction(text, category, amount, exec = "AI CEO", ref = "SYS-" + Math.floor(Math.random() * 900 + 100)) {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
  state.logs.unshift({ text, ref, category, amount, exec, time: timestamp });
  if (state.logs.length > 50) state.logs.pop(); // Keep log tidy
  saveState();
}

// ==========================================
// 3. View Management & Navigation
// ==========================================
function switchTab(tabId) {
  // Update Active Tab Class in Sidebar
  document.querySelectorAll(".menu-item").forEach(item => {
    if (item.getAttribute("data-tab") === tabId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Switch Active Tab View Panel
  document.querySelectorAll(".tab-view").forEach(view => {
    if (view.id === `view-${tabId}`) {
      view.classList.add("active");
    } else {
      view.classList.remove("active");
    }
  });

  // Update Breadcrumb & Header Title
  const titles = {
    "overview": { title: "Business Overview", breadcrumb: "Dashboard / General Insights" },
    "inventory": { title: "Inventory Directory", breadcrumb: "Operations / Stock Levels" },
    "sales": { title: "Sales Invoices", breadcrumb: "Revenue / Client Invoicing" },
    "customers": { title: "Customer CRM", breadcrumb: "Accounts / Client Contacts" },
    "expenses": { title: "Expense Registry", breadcrumb: "Cash Flow / Operational Cost" },
    "ai-assistant-tab": { title: "AI CEO Agent Studio", breadcrumb: "AI Control / Conversational BOS" },
    "reports": { title: "Business Reports", breadcrumb: "Dashboard / Reports" },
    "marketing": { title: "AI Marketing Studio", breadcrumb: "Operations / Marketing Campaigns" },
    "settings": { title: "Workspace Settings", breadcrumb: "Dashboard / Settings" }
  };

  const headerInfo = titles[tabId] || { title: "Overview", breadcrumb: "Dashboard" };
  const activeTitle = document.getElementById("active-tab-title");
  if (activeTitle) activeTitle.innerText = headerInfo.title;
  const breadcrumb = document.getElementById("header-breadcrumb");
  if (breadcrumb) breadcrumb.innerText = headerInfo.breadcrumb;

  // Re-trigger layout checks for Chart resizing
  if (tabId === "overview") {
    setTimeout(renderAnalyticsCharts, 100);
  }

  // Close Mobile Sidebar/AI drawer on switch
  document.getElementById("sidebar").classList.remove("active");
  document.getElementById("aiCopilotPanel").classList.remove("active");
}

// ==========================================
// 4. Data Rendering Logic
// ==========================================

function formatCurrency(val) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
}

function renderAll() {
  renderKPIs();
  renderRecentLogs();
  renderInventoryTable();
  renderSalesTable();
  renderCustomersTable();
  renderExpensesTable();
  populateFormDropdowns();
  renderChatMessages();
  renderSuggestedPrompts();
  renderAIInsights();
  renderActivityTimeline();
  renderRecentTransactions();
  renderTopProducts();
}

function renderRecentTransactions() {
  const tbody = document.getElementById("dashboard-transactions-tbody");
  if (!tbody) return;

  // Sort invoices by date descending, take latest 5
  const latestInvoices = [...state.invoices]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  tbody.innerHTML = "";
  latestInvoices.forEach(inv => {
    let statusClass = "badge-neutral";
    if (inv.status === "Paid") statusClass = "badge-success";
    if (inv.status === "Pending") statusClass = "badge-warning";
    if (inv.status === "Overdue") statusClass = "badge-danger";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${inv.id}</strong></td>
      <td>${inv.customer.split('(')[0].trim()}</td>
      <td><strong>${formatCurrency(inv.amount)}</strong></td>
      <td><span className="badge ${statusClass}">${inv.status}</span></td>
      <td><span style="font-size:0.75rem;color:var(--text-muted);">${inv.date}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderTopProducts() {
  const listArea = document.getElementById("dashboard-top-products-list");
  if (!listArea) return;

  // Calculate unit sales for each product from invoices
  const productSales = {};
  state.invoices.forEach(inv => {
    productSales[inv.item] = (productSales[inv.item] || 0) + inv.qty;
  });

  // Sort products by sales descending, take top 4
  const topProducts = Object.entries(productSales)
    .map(([name, qty]) => {
      const prod = state.products.find(p => p.name === name) || { price: 0 };
      return { name, qty, totalSales: qty * prod.price };
    })
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 4);

  if (topProducts.length === 0) {
    state.products.slice(0, 4).forEach(p => {
      topProducts.push({ name: p.name, qty: 0, totalSales: 0 });
    });
  }

  listArea.innerHTML = "";
  const maxQty = Math.max(...topProducts.map(p => p.qty), 1);

  topProducts.forEach(p => {
    const percent = Math.round((p.qty / maxQty) * 100);
    const div = document.createElement("div");
    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; margin-bottom: 2px;">
        <span style="font-weight: 600; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px;">${p.name}</span>
        <span style="font-weight: 700; color: var(--text-secondary);">${p.qty} sold (${formatCurrency(p.totalSales)})</span>
      </div>
      <div className="progress-bar-track" style="height: 5px;">
        <div className="progress-bar-fill green" style="width: ${percent}%;"></div>
      </div>
    `;
    listArea.appendChild(div);
  });
}

// KPI Widgets Calculation
function renderKPIs() {
  const todayStr = new Date().toISOString().substring(0, 10);

  const todaySales = state.invoices
    .filter(inv => inv.date === todayStr && inv.status === "Paid")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const todayExpenses = state.expenses
    .filter(exp => exp.date === todayStr)
    .reduce((sum, exp) => sum + exp.amount, 0);

  const todayProfit = todaySales - todayExpenses;

  const pendingPayments = state.invoices
    .filter(inv => inv.status !== "Paid")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const inventoryValue = state.products.reduce((sum, p) => sum + (p.cost * p.quantity), 0);
  const lowStockProducts = state.products.filter(p => p.quantity <= 5);

  const values = {
    "kpi-today-sales": formatCurrency(todaySales),
    "kpi-today-profit": formatCurrency(todayProfit),
    "kpi-today-expenses": formatCurrency(todayExpenses),
    "kpi-pending-payments": formatCurrency(pendingPayments),
    "kpi-inventory-val": formatCurrency(inventoryValue),
    "kpi-low-stock-count": `${lowStockProducts.length} Product${lowStockProducts.length === 1 ? "" : "s"}`
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.innerText = value;
  });

  const lowStockLabel = document.getElementById("lowStockLabel");
  const lowStockIconWrap = document.getElementById("lowStockIconWrap");
  const sidebarAlert = document.getElementById("sidebar-inventory-alert");
  if (lowStockLabel) {
    lowStockLabel.className = `kpi-footer ${lowStockProducts.length ? "text-danger" : "text-success"}`;
    lowStockLabel.innerHTML = lowStockProducts.length
      ? `<span>Requires attention</span>`
      : `<span>Stock levels healthy</span>`;
  }
  if (lowStockIconWrap) lowStockIconWrap.className = `kpi-icon-wrap ${lowStockProducts.length ? "bg-red-soft" : "bg-emerald-soft"}`;
  if (sidebarAlert) {
    sidebarAlert.style.display = lowStockProducts.length ? "inline-flex" : "none";
    sidebarAlert.innerText = lowStockProducts.length;
  }
}
// Executive Summary Generation
function generateAiExecutiveSummary() {
  const summaryBox = document.getElementById("ai-executive-summary");
  summaryBox.innerHTML = `
    <div className="skeleton-line" style="width: 95%;"></div>
    <div className="skeleton-line" style="width: 80%;"></div>
  `;

  setTimeout(() => {
    const paidSales = state.invoices.filter(i => i.status === "Paid").reduce((s, i) => s + i.amount, 0);
    const pendingSales = state.invoices.filter(i => i.status === "Pending").reduce((s, i) => s + i.amount, 0);
    const overdueSales = state.invoices.filter(i => i.status === "Overdue").reduce((s, i) => s + i.amount, 0);
    const totalExpenses = state.expenses.reduce((s, e) => s + e.amount, 0);
    const cashReserve = paidSales - totalExpenses;
    const lowStock = state.products.filter(p => p.quantity <= 5);

    let lowStockInsight = "All stock channels remain adequately supplied above thresholds.";
    if (lowStock.length > 0) {
      lowStockInsight = `<strong>Caution Needed:</strong> ${lowStock.map(p => p.name).join(', ')} fell below safety guidelines (&le; 5 units remaining). Instruct me to restock them.`;
    }

    summaryBox.innerHTML = `
      <p>Our net operations reveal positive margins. Invoiced accounts have brought in <strong>${formatCurrency(paidSales)}</strong> in actual receipts, against <strong>${formatCurrency(totalExpenses)}</strong> in operating expenditures, translating to net cash growth of <strong>${formatCurrency(cashReserve)}</strong>.</p>
      <p>${lowStockInsight}</p>
      <p>Pending accounts receivable stand at <strong>${formatCurrency(pendingSales)}</strong>, while overdue balances total <strong>${formatCurrency(overdueSales)}</strong>. Suggestion: I can compose automated notices for unpaid invoices to speed up cash-flow collection.</p>
    `;
  }, 600);
}

// Recent logs on dashboard
function renderRecentLogs() {
  const tbody = document.getElementById("recent-logs-tbody");
  tbody.innerHTML = "";

  // Show up to 5 items
  state.logs.slice(0, 5).forEach(log => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span className="font-medium">${log.text}</span></td>
      <td><code>${log.ref}</code></td>
      <td><span className="badge badge-info">${log.category}</span></td>
      <td><strong>${log.amount > 0 ? formatCurrency(log.amount) : "—"}</strong></td>
      <td>${log.exec}</td>
      <td className="text-muted">${log.time.split(" ")[1] || log.time}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Inventory Screen Render
function renderInventoryTable(filterQuery = "", lowStockOnly = false) {
  const tbody = document.getElementById("inventory-tbody");
  const emptyState = document.getElementById("inventory-empty-state");
  tbody.innerHTML = "";

  let filtered = state.products;

  // Search filtering
  if (filterQuery) {
    const q = filterQuery.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  // Low stock filtering
  if (lowStockOnly) {
    filtered = filtered.filter(p => p.quantity <= 5);
  }

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    tbody.parentElement.style.display = "none";
    return;
  } else {
    emptyState.style.display = "none";
    tbody.parentElement.style.display = "table";
  }

  filtered.forEach((p, idx) => {
    let stockBadgeClass = "badge-success";
    let statusText = "Healthy";

    if (p.quantity === 0) {
      stockBadgeClass = "badge-danger";
      statusText = "Out of stock";
    } else if (p.quantity <= 5) {
      stockBadgeClass = "badge-warning";
      statusText = "Low Stock";
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span className="font-medium" style="font-size:0.95rem; color:var(--text);">${p.name}</span></td>
      <td><code>${p.sku}</code></td>
      <td>${p.category}</td>
      <td><span className="badge ${stockBadgeClass}">${statusText}</span></td>
      <td><strong>${p.quantity}</strong> units</td>
      <td>${formatCurrency(p.cost)}</td>
      <td><strong>${formatCurrency(p.price)}</strong></td>
      <td style="text-align:right;">
        <button className="btn btn-ghost btn-sm" onclick="editProduct(${idx})"><i data-lucide="edit" style="width:14px;height:14px;"></i></button>
        <button className="btn btn-ghost btn-sm text-danger" onclick="deleteProduct(${idx})"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (window.lucide) lucide.createIcons();
}

// Sales Invoices Screen Render
function renderSalesTable(filterQuery = "", overdueOnly = false) {
  const tbody = document.getElementById("sales-tbody");
  const emptyState = document.getElementById("sales-empty-state");
  tbody.innerHTML = "";

  let filtered = state.invoices;

  if (filterQuery) {
    const q = filterQuery.toLowerCase();
    filtered = filtered.filter(inv =>
      inv.customer.toLowerCase().includes(q) ||
      inv.id.toLowerCase().includes(q) ||
      inv.item.toLowerCase().includes(q)
    );
  }

  if (overdueOnly) {
    filtered = filtered.filter(inv => inv.status === "Overdue");
  }

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    tbody.parentElement.style.display = "none";
    return;
  } else {
    emptyState.style.display = "none";
    tbody.parentElement.style.display = "table";
  }

  filtered.forEach((inv, idx) => {
    let statusClass = "badge-info";
    if (inv.status === "Paid") statusClass = "badge-success";
    if (inv.status === "Pending") statusClass = "badge-warning";
    if (inv.status === "Overdue") statusClass = "badge-danger";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><code>${inv.id}</code></td>
      <td><span className="font-medium">${inv.customer}</span></td>
      <td>${inv.date}</td>
      <td>${inv.due}</td>
      <td><strong>${formatCurrency(inv.amount)}</strong></td>
      <td><span className="badge ${statusClass}">${inv.status}</span></td>
      <td style="text-align:right;">
        <button className="btn btn-ghost btn-sm text-primary" onclick="markInvoicePaid('${inv.id}')" ${inv.status === "Paid" ? "disabled" : ""} title="Mark Paid">
          <i data-lucide="check" style="width:14px;height:14px;"></i>
        </button>
        <button className="btn btn-ghost btn-sm text-danger" onclick="deleteInvoice(${idx})"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (window.lucide) lucide.createIcons();
}

// Customers Screen Render
function renderCustomersTable(filterQuery = "") {
  const tbody = document.getElementById("customers-tbody");
  const emptyState = document.getElementById("customers-empty-state");
  tbody.innerHTML = "";

  let filtered = state.customers;

  if (filterQuery) {
    const q = filterQuery.toLowerCase();
    filtered = filtered.filter(c =>
      c.name.toLowerCase().includes(q) ||
      (c.company && c.company.toLowerCase().includes(q)) ||
      c.email.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    tbody.parentElement.style.display = "none";
    return;
  } else {
    emptyState.style.display = "none";
    tbody.parentElement.style.display = "table";
  }

  filtered.forEach((c, idx) => {
    let statusClass = "badge-info";
    if (c.status === "Active Customer") statusClass = "badge-success";
    if (c.status === "Negotiation") statusClass = "badge-warning";
    if (c.status === "Inactive") statusClass = "badge-danger";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div className="flex-center gap-3">
          <div className="avatar" style="background-color: var(--primary-soft); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem;">
            ${c.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <span className="font-medium" style="display:block; color:var(--text);">${c.name}</span>
          </div>
        </div>
      </td>
      <td>${c.company || "—"}</td>
      <td><code>${c.email}</code></td>
      <td>${c.phone || "—"}</td>
      <td><span className="badge ${statusClass}">${c.status}</span></td>
      <td><strong>${formatCurrency(c.ltv)}</strong></td>
      <td style="text-align:right;">
        <button className="btn btn-ghost btn-sm text-primary" onclick="pitchCustomer('${c.name}')" title="Ask AI for Sales Pitch"><i data-lucide="message-square" style="width:14px;height:14px;"></i></button>
        <button className="btn btn-ghost btn-sm text-danger" onclick="deleteCustomer(${idx})"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (window.lucide) lucide.createIcons();
}

// Expenses Screen Render
function renderExpensesTable(filterQuery = "") {
  const tbody = document.getElementById("expenses-tbody");
  const emptyState = document.getElementById("expenses-empty-state");
  tbody.innerHTML = "";

  let filtered = state.expenses;

  if (filterQuery) {
    const q = filterQuery.toLowerCase();
    filtered = filtered.filter(exp =>
      exp.payee.toLowerCase().includes(q) ||
      exp.category.toLowerCase().includes(q) ||
      exp.ref.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    tbody.parentElement.style.display = "none";
    return;
  } else {
    emptyState.style.display = "none";
    tbody.parentElement.style.display = "table";
  }

  filtered.forEach((exp, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span className="font-medium">${exp.category}</span></td>
      <td>${exp.payee}</td>
      <td>${exp.date}</td>
      <td><code>${exp.ref}</code></td>
      <td><strong>${formatCurrency(exp.amount)}</strong></td>
      <td>
        ${exp.receipt
        ? `<span className="badge badge-success"><i data-lucide="check" style="width:12px;height:12px;"></i> AI Verified</span>`
        : `<span className="badge badge-warning">No Receipt</span>`}
      </td>
      <td style="text-align:right;">
        <button className="btn btn-ghost btn-sm text-danger" onclick="deleteExpense(${idx})"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (window.lucide) lucide.createIcons();
}

// Dropdowns population (Invoices Modal selectors)
function populateFormDropdowns() {
  const customerSelect = document.getElementById("inv-customer");
  customerSelect.innerHTML = "";
  state.customers.forEach(c => {
    const opt = document.createElement("option");
    opt.value = `${c.name} (${c.company || "Individual"})`;
    opt.innerText = `${c.name} — ${c.company || "No Company"}`;
    customerSelect.appendChild(opt);
  });

  const productSelect = document.getElementById("inv-item");
  productSelect.innerHTML = "";
  state.products.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.name;
    opt.setAttribute("data-price", p.price);
    opt.innerText = `${p.name} ($${p.price})`;
    productSelect.appendChild(opt);
  });
}

// ==========================================
// 5. Data Analytics Chart Creation (Chart.js)
// ==========================================
function renderAnalyticsCharts() {
  if (typeof Chart === 'undefined') return;

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const gridColor = isDark ? "#1e293b" : "#e2e8f0";
  const labelColor = isDark ? "#94a3b8" : "#4b5563";

  // Calculate aggregates dynamically
  const todayStr = new Date().toISOString().substring(0, 10);
  const todaySales = state.invoices
    .filter(i => i.date === todayStr && i.status === "Paid")
    .reduce((s, i) => s + i.amount, 0);
  const todayExpenses = state.expenses
    .filter(e => e.date === todayStr)
    .reduce((s, e) => s + e.amount, 0);

  // 1. Sales Trend (Line Chart)
  const salesTrendCtx = document.getElementById("salesTrendChart");
  if (salesTrendCtx) {
    if (salesTrendChartInst) salesTrendChartInst.destroy();
    salesTrendChartInst = new Chart(salesTrendCtx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Invoiced Sales (₹)',
          data: [15000, 22000, 18000, 28000, 21000, 32000, todaySales || 24580],
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.05)',
          fill: true,
          tension: 0.35,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: '#2563eb'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'transparent' }, ticks: { color: labelColor } },
          y: { grid: { color: gridColor }, ticks: { color: labelColor } }
        }
      }
    });
  }

  // 2. Revenue vs Expenses (Bar Chart)
  const revExpCtx = document.getElementById("revExpChart");
  if (revExpCtx) {
    if (revExpChartInst) revExpChartInst.destroy();
    revExpChartInst = new Chart(revExpCtx, {
      type: 'bar',
      data: {
        labels: ['May', 'Jun', 'Jul'],
        datasets: [
          {
            label: 'Revenue',
            data: [195000, 240000, todaySales || 24580],
            backgroundColor: '#2563eb',
            borderRadius: 6
          },
          {
            label: 'Expenses',
            data: [95000, 120000, todayExpenses || 8420],
            backgroundColor: '#f59e0b',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: labelColor } }
        },
        scales: {
          x: { grid: { color: 'transparent' }, ticks: { color: labelColor } },
          y: { grid: { color: gridColor }, ticks: { color: labelColor } }
        }
      }
    });
  }

  // 3. Expense Breakdown (Doughnut Chart)
  const expBreakCtx = document.getElementById("expenseBreakdownChart");
  if (expBreakCtx) {
    if (topProductsChartInst) topProductsChartInst.destroy();

    // Aggregate expenses by category
    const categories = {};
    state.expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });

    const labels = Object.keys(categories);
    const data = Object.values(categories);
    const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    topProductsChartInst = new Chart(expBreakCtx, {
      type: 'doughnut',
      data: {
        labels: labels.length > 0 ? labels : ['Software SaaS', 'Marketing', 'Procurement'],
        datasets: [{
          data: data.length > 0 ? data : [620, 1250, 3780],
          backgroundColor: colors.slice(0, Math.max(labels.length, 3)),
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: labelColor, boxWidth: 10, font: { size: 10 } }
          }
        },
        cutout: '65%'
      }
    });
  }

  // 4. Monthly Growth (Line Area Chart)
  const monthlyGrowthCtx = document.getElementById("monthlyGrowthChart");
  if (monthlyGrowthCtx) {
    if (monthlyGrowthChartInst) monthlyGrowthChartInst.destroy();
    monthlyGrowthChartInst = new Chart(monthlyGrowthCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [{
          label: 'Growth Score',
          data: [8, 12, 15, 20, 22, 28, 35],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          fill: true,
          tension: 0.35,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: '#10b981'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'transparent' }, ticks: { color: labelColor } },
          y: { grid: { color: gridColor }, ticks: { color: labelColor } }
        }
      }
    });
  }
}

// ==========================================
// 5b. AI Insights & Recent Activity Timeline
// ==========================================
function renderAIInsights() {
  const insightsList = document.getElementById("insightsList");
  if (!insightsList) return;

  const insights = [
    { text: "Increase milk stock before Friday", type: "warning", icon: "alert-triangle" },
    { text: "Pending payment from Ravi Traders", type: "info", icon: "clock" },
    { text: "Weekend sales likely to increase", type: "success", icon: "trending-up" },
    { text: "Offer discounts on slow-moving products", type: "info", icon: "tag" },
    { text: "Cash flow healthy", type: "success", icon: "check-circle" }
  ];

  insightsList.innerHTML = "";
  insights.forEach(ins => {
    const li = document.createElement("li");
    li.className = `insight-item insight-bullet-${ins.type}`;
    li.innerHTML = `
      <i data-lucide="${ins.icon}"></i>
      <span>${ins.text}</span>
    `;
    insightsList.appendChild(li);
  });
  if (window.lucide) lucide.createIcons();
}

function renderActivityTimeline() {
  const timeline = document.getElementById("activityTimeline");
  if (!timeline) return;

  // Render activity from logs journal
  const timelineLogs = state.logs.slice(0, 5);
  timeline.innerHTML = "";

  if (timelineLogs.length === 0) {
    timeline.innerHTML = "<div className='text-muted' style='font-size:0.8rem;text-align:center;padding:20px;'>No logs recorded.</div>";
    return;
  }

  timelineLogs.forEach(log => {
    let badgeClass = "badge-info";
    if (log.category === "Billing" || log.category === "Finance") badgeClass = "badge-success";
    if (log.category === "Inventory") badgeClass = "badge-warning";
    if (log.category === "Audit") badgeClass = "badge-info";

    const div = document.createElement("div");
    div.className = "timeline-item";
    div.innerHTML = `
      <div className="timeline-badge ${badgeClass}"></div>
      <div className="timeline-content">
        <div>
          <span className="timeline-title">${log.text}</span>
          <p className="timeline-desc">${log.ref} &bull; Executed by ${log.exec}</p>
        </div>
        <span className="timeline-time">${log.time.split(" ")[1] || "Today"}</span>
      </div>
    `;
    timeline.appendChild(div);
  });
}

// ==========================================
// 6. Toast System (Premium Alerts)
// ==========================================
function showToast(title, message, type = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";

  let iconMarkup = '<i data-lucide="info" className="text-primary"></i>';
  if (type === "success") iconMarkup = '<i data-lucide="check-circle" className="text-emerald"></i>';
  if (type === "warning") iconMarkup = '<i data-lucide="alert-triangle" className="text-orange"></i>';
  if (type === "danger") iconMarkup = '<i data-lucide="alert-circle" className="text-danger"></i>';

  toast.innerHTML = `
    <div className="toast-icon">${iconMarkup}</div>
    <div className="toast-content">
      <div className="toast-title">${title}</div>
      <div className="toast-message">${message}</div>
    </div>
    <button className="toast-close">&times;</button>
  `;

  container.appendChild(toast);
  if (window.lucide) lucide.createIcons();

  // Trigger animations
  setTimeout(() => toast.classList.add("show"), 10);

  // Close handle
  toast.querySelector(".toast-close").addEventListener("click", () => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }
  }, 5000);
}

// ==========================================
// 7. Modals / Dialog Trigger Management
// ==========================================
function openModal(modalId) {
  document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
  // Clean inputs
  if (modalId === "productModal") {
    document.getElementById("productForm").reset();
    document.getElementById("product-index-edit").value = "";
    document.getElementById("productModalTitle").innerText = "Add New Product";
  }
  if (modalId === "invoiceModal") {
    document.getElementById("invoiceForm").reset();
    updateLiveInvoicePreview();
  }
  if (modalId === "expenseModal") {
    document.getElementById("expenseForm").reset();
    document.getElementById("receiptSuccessBadge").style.display = "none";
    document.getElementById("receiptUploadBox").style.display = "block";
  }
  if (modalId === "customerModal") {
    document.getElementById("customerForm").reset();
  }
}

// Update the invoice modal visual template
function updateLiveInvoicePreview() {
  const customer = document.getElementById("inv-customer").value || "Acme Corporation";
  const item = document.getElementById("inv-item").value || "Select Product";
  const qty = parseInt(document.getElementById("inv-qty").value) || 1;
  const rate = parseFloat(document.getElementById("inv-rate").value) || 0.00;

  const total = qty * rate;

  document.getElementById("preview-client").innerText = customer.split('(')[0].trim();
  document.getElementById("preview-item-name").innerText = `${item} (Qty: ${qty})`;
  document.getElementById("preview-total").innerText = formatCurrency(total);
  document.getElementById("preview-grand-total").innerText = formatCurrency(total);

  const dueVal = document.getElementById("inv-due").value;
  if (dueVal) {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    document.getElementById("preview-due").innerText = new Date(dueVal).toLocaleDateString("en-US", options);
  } else {
    document.getElementById("preview-due").innerText = "Invoice Due Date";
  }
}

// ==========================================
// 8. Interactive Modals Form Actions
// ==========================================

// Add / Edit Product
function editProduct(idx) {
  const p = state.products[idx];
  document.getElementById("product-index-edit").value = idx;
  document.getElementById("productModalTitle").innerText = `Edit: ${p.name}`;
  document.getElementById("prod-name").value = p.name;
  document.getElementById("prod-sku").value = p.sku;
  document.getElementById("prod-category").value = p.category;
  document.getElementById("prod-quantity").value = p.quantity;
  document.getElementById("prod-cost").value = p.cost;
  document.getElementById("prod-price").value = p.price;
  openModal("productModal");
}

function deleteProduct(idx) {
  if (confirm(`Remove "${state.products[idx].name}" from active channels?`)) {
    const name = state.products[idx].name;
    state.products.splice(idx, 1);
    saveState();
    renderAll();
    showToast("Product Removed", `"${name}" was deleted from inventory database.`, "warning");
    logAction(`Deleted item "${name}"`, "Inventory", 0);
  }
}

// Mark invoice paid
function markInvoicePaid(invId) {
  const invoice = state.invoices.find(i => i.id === invId);
  if (invoice) {
    invoice.status = "Paid";
    // Also add invoice value to lifetime CRM spend of matching customer
    const clientCleanName = invoice.customer.split('(')[0].trim().toLowerCase();
    const client = state.customers.find(c => c.name.toLowerCase() === clientCleanName);
    if (client) {
      client.ltv += invoice.amount;
      client.status = "Active Customer";
    }

    saveState();
    renderAll();
    renderAnalyticsCharts();
    showToast("Invoice Settled", `Invoice ${invId} recorded as Paid. Margins updated.`, "success");
    logAction(`Invoice ${invId} marked as Paid`, "Billing", invoice.amount);
  }
}

function deleteInvoice(idx) {
  if (confirm(`Delete Invoice ${state.invoices[idx].id}?`)) {
    const invId = state.invoices[idx].id;
    state.invoices.splice(idx, 1);
    saveState();
    renderAll();
    renderAnalyticsCharts();
    showToast("Invoice Removed", `Invoice ${invId} deleted from journals.`, "warning");
    logAction(`Deleted invoice ${invId}`, "Billing", 0);
  }
}

// CRM Actions
function deleteCustomer(idx) {
  if (confirm(`Remove CRM folder for ${state.customers[idx].name}?`)) {
    const name = state.customers[idx].name;
    state.customers.splice(idx, 1);
    saveState();
    renderAll();
    showToast("Customer Deleted", `Folder for ${name} removed.`, "warning");
  }
}

// Expense Actions
function deleteExpense(idx) {
  if (confirm(`Delete expense record to ${state.expenses[idx].payee}?`)) {
    const payee = state.expenses[idx].payee;
    state.expenses.splice(idx, 1);
    saveState();
    renderAll();
    renderAnalyticsCharts();
    showToast("Expense Voided", `Expense to ${payee} removed. Cash calculations recalculated.`, "warning");
  }
}

// ==========================================
// 9. Conversational AI CEO Routing (The Co-pilot Engine)
// ==========================================

const CHAT_PRESETS = [
  { text: "Check overall stock status", label: "Inventory Levels", desc: "Scan stock counts and get warning triggers." },
  { text: "Generate growth executive summary", label: "Executive Insights", desc: "Summarize active billing balances." },
  { text: "Write sales pitch for Alice Vance", label: "CRM CRM Assist", desc: "Auto-draft pitch letters." },
  { text: "Restock low inventory items", label: "Restock Safety Check", desc: "Add 15 items to safety-flagged products." },
  { text: "Log software subscription expense", label: "Fast Expense Log", desc: "Register AWS Cloud costs immediately." }
];

function renderSuggestedPrompts() {
  const listArea = document.getElementById("copilotSuggestions");
  listArea.innerHTML = "";
  // Pick 3 random or top presets to show as clicks
  CHAT_PRESETS.slice(0, 3).forEach(preset => {
    const btn = document.createElement("button");
    btn.className = "btn-suggest";
    btn.innerHTML = `<i data-lucide="sparkles" style="width:12px;height:12px;display:inline;margin-right:6px;"></i> ${preset.label}`;
    btn.addEventListener("click", () => handleChatSubmission(preset.text));
    listArea.appendChild(btn);
  });

  // Tab View Preset grid
  const tabGrid = document.getElementById("tabChatPresets");
  if (tabGrid) {
    tabGrid.innerHTML = "";
    CHAT_PRESETS.forEach(preset => {
      const card = document.createElement("div");
      card.className = "chat-preset-card";
      card.innerHTML = `
        <span className="preset-title">${preset.label}</span>
        <span className="preset-desc">${preset.desc}</span>
      `;
      card.addEventListener("click", () => handleChatSubmission(preset.text));
      tabGrid.appendChild(card);
    });
  }

  if (window.lucide) lucide.createIcons();
}

function renderChatMessages() {
  const panelMessages = document.getElementById("copilotMessages");
  const tabMessages = document.getElementById("tabChatMessages");

  const buildMarkup = (msg) => {
    const isAi = msg.sender === "ai";
    return `
      <div className="chat-msg ${isAi ? 'chat-msg-ai' : 'chat-msg-user'}">
        <div>${msg.text}</div>
        <span className="chat-time">${msg.time}</span>
      </div>
    `;
  };

  const html = state.chatHistory.map(buildMarkup).join('');

  if (panelMessages) {
    panelMessages.innerHTML = html;
    panelMessages.scrollTop = panelMessages.scrollHeight;
  }
  if (tabMessages) {
    tabMessages.innerHTML = html;
    tabMessages.scrollTop = tabMessages.scrollHeight;
  }
}

// Push to chat logs
function appendChatMessage(sender, text) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  state.chatHistory.push({ sender, text, time });
  saveState();
  renderChatMessages();
}

// Processing User Directives
function handleChatSubmission(rawText) {
  if (!rawText.trim()) return;

  // Render user bubble
  appendChatMessage("user", rawText);

  // Set AI working status indicator
  const statusBadge = document.getElementById("ai-status-text");
  if (statusBadge) statusBadge.innerText = "Analyzing directive...";

  // Simulated Processing (Loading Skeleton / typing delay)
  setTimeout(() => {
    processDirective(rawText);
    if (statusBadge) statusBadge.innerText = "Ready & Supervised";
  }, 1000);
}

function processDirective(text) {
  const txt = text.toLowerCase().trim();

  // 1. HELP / STATUS
  if (txt === "help" || txt.includes("status") || txt === "hello" || txt === "hi") {
    appendChatMessage("ai", `I'm fully active. Current commands you can request:
      <ul>
        <li><code>Restock safety check</code> - Refills safety inventories</li>
        <li><code>Show inventory / sales / expenses / customers</code> - Switches viewport</li>
        <li><code>Log software subscription expense</code> - Fast record AWS charges</li>
        <li><code>Add [qty] [product] [sku] [cost] [price]</code> - Inserts product listings</li>
        <li><code>Write sales pitch for [Customer Name]</code> - Forms pitch scripts</li>
        <li><code>Generate growth executive summary</code> - Refresh KPI cards analysis</li>
      </ul>`);
    return;
  }

  // 2. VIEW SWITCHES
  if (txt.includes("show inventory") || txt.includes("go to inventory") || txt.includes("view products")) {
    switchTab("inventory");
    appendChatMessage("ai", "Switched layout to **Inventory Manager**.");
    showToast("Screen Navigated", "Showing inventory logs.", "info");
    return;
  }
  if (txt.includes("show sales") || txt.includes("go to sales") || txt.includes("view invoices") || txt.includes("show revenue")) {
    switchTab("sales");
    appendChatMessage("ai", "Switched layout to **Sales Ledger**.");
    showToast("Screen Navigated", "Showing client invoices.", "info");
    return;
  }
  if (txt.includes("show customer") || txt.includes("go to customers") || txt.includes("view clients") || txt.includes("view CRM")) {
    switchTab("customers");
    appendChatMessage("ai", "Switched layout to **Customer CRM Directory**.");
    showToast("Screen Navigated", "Showing account files.", "info");
    return;
  }
  if (txt.includes("show expense") || txt.includes("go to expenses") || txt.includes("view bills") || txt.includes("show cash flow")) {
    switchTab("expenses");
    appendChatMessage("ai", "Switched layout to **Expense Ledger**.");
    showToast("Screen Navigated", "Showing operation payments.", "info");
    return;
  }
  if (txt.includes("show dashboard") || txt.includes("go to overview") || txt.includes("show metrics")) {
    switchTab("overview");
    appendChatMessage("ai", "Switched layout to **Business Overview Dashboard**.");
    showToast("Screen Navigated", "Showing general insights.", "info");
    return;
  }

  // 3. GENERATE EXEC SUMMARY
  if (txt.includes("summary") || txt.includes("executive summary") || txt.includes("growth summary") || txt.includes("insight")) {
    switchTab("overview");
    generateAiExecutiveSummary();
    appendChatMessage("ai", "I've re-analyzed our cash flows and updated the **Chief AI CEO Executive Summary** widget on the Dashboard.");
    showToast("Analysis Complete", "Overview Insights revised.", "success");
    return;
  }

  // 4. RESTOCK LOW ITEMS
  if (txt.includes("restock") || txt.includes("refill") || txt.includes("stock safety")) {
    const lowStock = state.products.filter(p => p.quantity <= 5);
    if (lowStock.length === 0) {
      appendChatMessage("ai", "All inventory items are currently in healthy supply (&gt; 5 units). No restocking necessary.");
      return;
    }

    lowStock.forEach(p => {
      p.quantity += 20; // add stock
      logAction(`Restocked product "${p.name}" (+20 units)`, "Inventory", 20 * p.cost);
    });

    saveState();
    renderAll();
    switchTab("inventory");
    appendChatMessage("ai", `Successfully completed safety restock! Restocked items:
      <ul>
        ${lowStock.map(p => `<li><strong>${p.name}</strong> (+20 units, current: ${p.quantity})</li>`).join('')}
      </ul>
      Incurred procurement journals recorded.`);
    showToast("Inventory Reordered", "Safety levels successfully restored.", "success");
    return;
  }

  // 5. SALES PITCH
  if (txt.includes("pitch") || txt.includes("write pitch") || txt.includes("sales pitch")) {
    // try to match customer name
    let matchedClient = null;
    state.customers.forEach(c => {
      if (txt.includes(c.name.toLowerCase())) matchedClient = c;
    });

    if (!matchedClient) {
      // default first client
      matchedClient = state.customers[0];
    }

    appendChatMessage("ai", `Here is a custom sales proposal pitch prepared for **${matchedClient.name}** at *${matchedClient.company}*:
      <div style="background-color: var(--background); border: 1px solid var(--border); padding: 12px; border-radius: 8px; margin-top:8px; font-style: italic; font-size: 0.8rem;">
        "Hi ${matchedClient.name.split(' ')[0]}, I notice you've scaled your operations this quarter. Our Pro Ultra Laptop hardware line can improve compiling performance for your development team by 40% vs standard setups. I'd love to structure an equipment fleet lease. Let me know if you'd like to review details."
      </div>`);
    showToast("Copy Ready", "Sales proposal drafted by AI.", "info");
    return;
  }

  // 6. LOG FAST EXPENSE PRESET
  if (txt.includes("log software subscription") || txt.includes("log aws") || txt.includes("add subscription expense")) {
    const newExp = {
      category: "Software SaaS",
      payee: "AWS Cloud Infrastructure",
      date: new Date().toISOString().split('T')[0],
      ref: "EXP-AWS-" + Math.floor(Math.random() * 900 + 100),
      amount: 450.00,
      receipt: true
    };
    state.expenses.unshift(newExp);
    logAction(`Operational expense logged for ${newExp.payee}`, "Finance", 450.00, "AI CEO", newExp.ref);
    saveState();
    renderAll();
    renderAnalyticsCharts();
    switchTab("expenses");
    appendChatMessage("ai", `Expense filed successfully:
      <ul>
        <li>Category: <strong>Software SaaS</strong></li>
        <li>Merchant: <strong>AWS Cloud Infrastructure</strong></li>
        <li>Ref: <code>${newExp.ref}</code></li>
        <li>Amount: <strong>$450.00</strong> (Receipt auto-verified)</li>
      </ul>`);
    showToast("Expense Tracked", "Logged $450 SaaS charge.", "success");
    return;
  }

  // 7. COMPLEX PARSING: ADD PRODUCT DIRECTIVE (e.g. "add 15 keyboard key-101 cost 20 price 45")
  const addRegex = /add\s+(\d+)\s+([\w\s]+?)\s+sku\s+([\w\-]+)\s+cost\s+(\d+)\s+price\s+(\d+)/;
  const match = txt.match(addRegex);
  if (match) {
    const qty = parseInt(match[1]);
    const name = match[2].trim();
    const sku = match[3].toUpperCase().trim();
    const cost = parseFloat(match[4]);
    const price = parseFloat(match[5]);

    const newP = { name: name.charAt(0).toUpperCase() + name.slice(1), sku, category: "Electronics", quantity: qty, cost, price };
    state.products.unshift(newP);
    logAction(`Added product "${newP.name}" via chat CLI`, "Inventory", 0);
    saveState();
    renderAll();
    switchTab("inventory");
    appendChatMessage("ai", `Success! Inserted <strong>${name}</strong> into catalog. Quantity: <strong>${qty}</strong>, SKU: <code>${sku}</code>.`);
    showToast("Product Added", `Inserted ${name} into directory.`, "success");
    return;
  }

  // 8. FALLBACK FUZZY MATCHES (Verbs like 'add' / 'log' / 'invoice' but not formatted exactly)
  if (txt.startsWith("add") || txt.startsWith("create") || txt.startsWith("log")) {
    appendChatMessage("ai", `I've intercepted a business creation directive.
      <br>To prevent errors, I've loaded the structured entry template for you. Check your screen.
      <div style="margin-top: 10px; display: flex; gap: 8px;">
        <button className="btn btn-primary btn-sm" onclick="openStructuredForm('${txt}')">Fill Form Now</button>
        <button className="btn btn-secondary btn-sm" onclick="cancelChatForm()">Cancel</button>
      </div>`);
    return;
  }

  // default response
  appendChatMessage("ai", `I've registered your instruction: <em>"${text}"</em>.
  <br>However, I need you to specify the transaction parameters more clearly. Or select a Suggestion directive below.`);
}

// Open Structured forms if chat command was incomplete
window.openStructuredForm = function (rawCommand) {
  if (rawCommand.includes("prod") || rawCommand.includes("item") || rawCommand.includes("add")) {
    openModal("productModal");
  } else if (rawCommand.includes("inv") || rawCommand.includes("invoice") || rawCommand.includes("bill") || rawCommand.includes("sale")) {
    openModal("invoiceModal");
  } else if (rawCommand.includes("exp") || rawCommand.includes("expense") || rawCommand.includes("cost")) {
    openModal("expenseModal");
  } else if (rawCommand.includes("cust") || rawCommand.includes("crm") || rawCommand.includes("client")) {
    openModal("customerModal");
  }
  showToast("Template Opened", "Prefilled form trigger loaded.", "info");
};

window.cancelChatForm = function () {
  appendChatMessage("ai", "Transaction draft cancelled.");
};

window.pitchCustomer = function (name) {
  handleChatSubmission(`Write sales pitch for ${name}`);
};

// ==========================================
// User Profile Sync & Active Login Toast
// ==========================================
function syncUserProfile() {
  const profileData = localStorage.getItem("agent_ceo_registered_profile");
  if (profileData) {
    try {
      const profile = JSON.parse(profileData);

      // Update user name in sidebar
      const userNameEl = document.querySelector(".sidebar .user-name");
      if (userNameEl) userNameEl.innerText = profile.ownerName;

      // Update user company / role
      const userRoleEl = document.querySelector(".sidebar .user-role");
      if (userRoleEl) userRoleEl.innerText = profile.businessName;

      // Update Sidebar logo tagline
      const logoTagline = document.querySelector(".sidebar .logo-tagline");
      if (logoTagline) logoTagline.innerText = profile.industry;

      // Update welcome greeting name
      const welcomeNameEl = document.getElementById("welcome-name");
      if (welcomeNameEl) welcomeNameEl.innerText = profile.ownerName.split(' ')[0];

      // Update top header business selector
      const selectedBizEl = document.getElementById("selectedBusinessName");
      if (selectedBizEl) selectedBizEl.innerText = profile.businessName;

      // Populate settings form inputs
      const settingsOwner = document.getElementById("settingsOwnerName");
      if (settingsOwner) settingsOwner.value = profile.ownerName;
      const settingsBiz = document.getElementById("settingsBusinessName");
      if (settingsBiz) settingsBiz.value = profile.businessName;
      const settingsInd = document.getElementById("settingsIndustry");
      if (settingsInd) settingsInd.value = profile.industry;
    } catch (e) {
      console.error("Error parsing registered profile", e);
    }
  } else {
    // If not registered (default state), prefill settings anyway
    const settingsOwner = document.getElementById("settingsOwnerName");
    if (settingsOwner && !settingsOwner.value) settingsOwner.value = "Ravi Kumar";
    const settingsBiz = document.getElementById("settingsBusinessName");
    if (settingsBiz && !settingsBiz.value) settingsBiz.value = "My Business";
    const settingsInd = document.getElementById("settingsIndustry");
    if (settingsInd && !settingsInd.value) settingsInd.value = "Retail OS";
  }

  // Check active login toast
  const activeLogin = localStorage.getItem("agent_ceo_active_login");
  if (activeLogin) {
    try {
      const login = JSON.parse(activeLogin);
      if (Date.now() - login.timestamp < 10000) {
        const welcomeMsg = login.isNewUser
          ? "Welcome to your new Business OS! Let's get started."
          : "Welcome back! All operating metrics are loaded and synchronized.";
        setTimeout(() => {
          showToast("Session Authorized", welcomeMsg, "success");
        }, 800);
      }
      localStorage.removeItem("agent_ceo_active_login");
    } catch (e) {
      console.error("Error parsing active login info", e);
    }
  }
}

// ==========================================
// 10. Initialization & Listeners
// ==========================================
document.addEventListener("DOMContentLoaded", () => {

  // Load State
  loadState();

  // First time exec summary load
  generateAiExecutiveSummary();

  // Render DOM elements
  renderAll();

  // Sync Profile details
  syncUserProfile();

  // Render ChartJS
  setTimeout(renderAnalyticsCharts, 200);

  // Initialize clock
  setInterval(() => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const clockEl = document.getElementById("live-clock");
    if (clockEl) clockEl.innerText = timeStr;
  }, 10000);

  // Theme Toggle listener
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", nextTheme);
      localStorage.setItem("agent_ceo_theme", nextTheme);

      const toggleSpan = themeToggleBtn.querySelector(".theme-text");
      if (toggleSpan) toggleSpan.innerText = nextTheme === "dark" ? "Light Mode" : "Dark Mode";

      // Show feedback toast
      showToast("Theme Toggled", `Interface adjusted to ${nextTheme} layout.`, "info");

      // Redraw charts using new theme layout styles
      renderAnalyticsCharts();
    });
  }

  // Load local storage theme if preset
  const savedTheme = localStorage.getItem("agent_ceo_theme");
  if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeToggleBtn) {
      const toggleSpan = themeToggleBtn.querySelector(".theme-text");
      if (toggleSpan) toggleSpan.innerText = savedTheme === "dark" ? "Light Mode" : "Dark Mode";
    }
  }

  // Setup view selector menu click items
  document.querySelectorAll(".menu-item").forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const tabId = item.getAttribute("data-tab");
      switchTab(tabId);
    });
  });

  // Open a dashboard section requested by links from standalone pages.
  const hashView = window.location.hash.match(/^#view-(reports|settings|marketing)$/);
  if (hashView) switchTab(hashView[1]);

  window.addEventListener("hashchange", () => {
    const match = window.location.hash.match(/^#view-(reports|settings|marketing)$/);
    if (match) switchTab(match[1]);
  });
  // Mobile navigation button triggers
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sidebar = document.getElementById("sidebar");
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      sidebar.classList.toggle("active");
    });
  }

  // Sidebar Collapse toggle
  const sidebarCollapseBtn = document.getElementById("sidebarCollapseBtn");
  const sidebarCollapseIcon = document.getElementById("sidebarCollapseIcon");
  if (sidebarCollapseBtn) {
    const isCollapsed = localStorage.getItem("agent_ceo_sidebar_collapsed") === "true";
    if (isCollapsed) {
      sidebar.classList.add("collapsed");
      const wrapper = document.querySelector(".main-wrapper");
      if (wrapper) wrapper.classList.add("expanded");
      if (sidebarCollapseIcon) sidebarCollapseIcon.setAttribute("data-lucide", "chevron-right");
    }
    sidebarCollapseBtn.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      const isNowCollapsed = sidebar.classList.contains("collapsed");
      const wrapper = document.querySelector(".main-wrapper");
      if (wrapper) wrapper.classList.toggle("expanded", isNowCollapsed);
      if (sidebarCollapseIcon) {
        sidebarCollapseIcon.setAttribute("data-lucide", isNowCollapsed ? "chevron-right" : "chevron-left");
        if (window.lucide) lucide.createIcons();
      }
      localStorage.setItem("agent_ceo_sidebar_collapsed", isNowCollapsed);
      setTimeout(renderAnalyticsCharts, 300);
    });
  }

  // Logout action
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("agent_ceo_active_login");
      window.location.href = "login.html";
    });
  }

  const mobileAiBtn = document.getElementById("mobileAiBtn");
  const copilotPanel = document.getElementById("aiCopilotPanel");
  if (mobileAiBtn) {
    mobileAiBtn.addEventListener("click", () => {
      copilotPanel.classList.toggle("active");
    });
  }

  // Header Log Event Button (Directly opens AI helper command chat view)
  const quickActionBtn = document.getElementById("headerQuickActionBtn");
  if (quickActionBtn) {
    quickActionBtn.addEventListener("click", () => {
      switchTab("ai-assistant-tab");
    });
  }

  // Close Side Copilot button (minimizes panel on desktop)
  const closeCopilotBtn = document.getElementById("closeCopilotBtn");
  if (closeCopilotBtn) {
    closeCopilotBtn.addEventListener("click", () => {
      copilotPanel.classList.add("collapsed");
      showToast("Copilot Minimized", "Talk to AI CEO from the sidebar control.", "info");
    });
  }

  // Chat Submission listener (Copilot Form)
  const copilotForm = document.getElementById("copilotChatForm");
  const copilotInput = document.getElementById("copilotChatInput");
  copilotForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = copilotInput.value;
    if (text.trim()) {
      handleChatSubmission(text);
      copilotInput.value = "";
    }
  });

  // Chat Submission listener (Full screen View Tab form)
  const tabChatForm = document.getElementById("tabChatForm");
  const tabChatInput = document.getElementById("tabChatInput");
  if (tabChatForm) {
    tabChatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = tabChatInput.value;
      if (text.trim()) {
        handleChatSubmission(text);
        tabChatInput.value = "";
      }
    });
  }

  const clearChatBtn = document.getElementById("clearChatHistoryTabBtn");
  if (clearChatBtn) {
    clearChatBtn.addEventListener("click", () => {
      state.chatHistory = [
        { sender: "ai", text: "Chief Executive Agent fully loaded. Systems analyzed.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ];
      saveState();
      renderChatMessages();
      showToast("Chat Cleared", "AI Session cache cleared.", "info");
    });
  }

  const refreshAiInsightBtn = document.getElementById("refreshAiInsightBtn");
  if (refreshAiInsightBtn) {
    refreshAiInsightBtn.addEventListener("click", () => {
      generateAiExecutiveSummary();
      showToast("Analyzing System State", "AI CEO scanning ledger logs.", "info");
    });
  }

  // Floating AI CEO Copilot Trigger
  const floatingAiBtn = document.getElementById("floatingAiBtn");
  if (floatingAiBtn && copilotPanel) {
    floatingAiBtn.addEventListener("click", () => {
      copilotPanel.classList.toggle("collapsed");
    });
  }

  // Reports tab handlers
  const generateReportBtn = document.getElementById("generateReportBtn");
  if (generateReportBtn) {
    generateReportBtn.addEventListener("click", () => {
      const reportType = document.getElementById("reportTypeSelect").value;
      showToast("Compiling Sheet Data", `Generating audit for ${reportType}...`, "info");
      setTimeout(() => {
        showToast("Report Compiled", `${reportType} compiled and saved in download directory.`, "success");
      }, 1500);
    });
  }

  document.querySelectorAll(".btn-download-report").forEach(btn => {
    btn.addEventListener("click", () => {
      showToast("Downloading File", "Dispatched document download command.", "success");
    });
  });

  // Settings tab handlers
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", () => {
      const newOwner = document.getElementById("settingsOwnerName").value.trim();
      const newBiz = document.getElementById("settingsBusinessName").value.trim();

      const activeLogin = JSON.parse(localStorage.getItem("agent_ceo_active_login") || "{}");
      activeLogin.name = newOwner;
      localStorage.setItem("agent_ceo_active_login", JSON.stringify(activeLogin));

      const sidebarName = document.getElementById("sidebarUserName");
      if (sidebarName) sidebarName.innerText = newOwner;

      const selectedBiz = document.getElementById("selectedBusinessName");
      if (selectedBiz) selectedBiz.innerText = newBiz;

      showToast("Configurations Saved", "Business OS parameters updated successfully.", "success");
    });
  }

  // Marketing tab handlers
  const generateMarketingBtn = document.getElementById("generateMarketingBtn");
  const marketingOutput = document.getElementById("marketingOutput");
  if (generateMarketingBtn && marketingOutput) {
    generateMarketingBtn.addEventListener("click", () => {
      const subject = document.getElementById("marketingSubject").value.trim();
      const channel = document.getElementById("marketingChannel").value;

      let pitch = "";
      if (channel === "whatsapp") {
        pitch = `🌾 *Special Promotion!* 🌾\nWe are highlighting: *${subject}*!\n\n📞 Secure your order today. Reply to lock in high wholesale margins.\n_Automated via Agent CEO AI_`;
      } else if (channel === "email") {
        pitch = `Subject: Restock Opportunity: ${subject}\n\nDear Partner,\n\nWe would like to share the following campaign opportunity with you:\n\n👉 *${subject}*\n\nRestock before weekend demand peaks to maintain baseline pricing.\n\nBest Regards,\nRavi Kumar\nOwner, My Business`;
      } else {
        pitch = `🚀 Expand retail margins! 🌾 ${subject} at My Business. Procure safely prior to price fluctuations. #Wholesale #AgentCEO`;
      }

      marketingOutput.innerHTML = pitch.replace(/\n/g, "<br>");
      showToast("AI Pitch Generated", "Copy generated by Chief Executive Copywriter.", "success");
    });
  }

  const broadcastCampaignBtn = document.getElementById("broadcastCampaignBtn");
  if (broadcastCampaignBtn) {
    broadcastCampaignBtn.addEventListener("click", () => {
      showToast("Campaign Broadcasted", "Marketing blast queued successfully to all channels.", "success");
    });
  }

  // Close modals clicking on cross or background
  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => {
      const modalId = btn.getAttribute("data-close-modal");
      closeModal(modalId);
    });
  });

  // Global search filtering actions
  const invSearch = document.getElementById("inventorySearch");
  invSearch.addEventListener("input", (e) => {
    renderInventoryTable(e.target.value);
  });

  const saleSearch = document.getElementById("salesSearch");
  saleSearch.addEventListener("input", (e) => {
    renderSalesTable(e.target.value);
  });

  const custSearch = document.getElementById("customersSearch");
  custSearch.addEventListener("input", (e) => {
    renderCustomersTable(e.target.value);
  });

  const expSearch = document.getElementById("expensesSearch");
  expSearch.addEventListener("input", (e) => {
    renderExpensesTable(e.target.value);
  });

  // Modals opening buttons listeners
  document.getElementById("addInventoryItemBtn").addEventListener("click", () => {
    openModal("productModal");
  });

  document.getElementById("createInvoiceBtn").addEventListener("click", () => {
    // set invoice date to today
    document.getElementById("inv-date").value = new Date().toISOString().split('T')[0];

    // set due date to 14 days from now
    const due = new Date();
    due.setDate(due.getDate() + 14);
    document.getElementById("inv-due").value = due.toISOString().split('T')[0];

    // set mock invoice number in visual preview
    document.getElementById("preview-invoice-num").innerText = "INV-2026-00" + (state.invoices.length + 1);

    // populate values
    const itemSelect = document.getElementById("inv-item");
    if (itemSelect.options.length > 0) {
      const firstOpt = itemSelect.options[0];
      document.getElementById("inv-rate").value = firstOpt.getAttribute("data-price");
    }

    updateLiveInvoicePreview();
    openModal("invoiceModal");
  });

  document.getElementById("logExpenseBtn").addEventListener("click", () => {
    document.getElementById("exp-date").value = new Date().toISOString().split('T')[0];
    openModal("expenseModal");
  });

  document.getElementById("addCustomerBtn").addEventListener("click", () => {
    openModal("customerModal");
  });

  // Structured Form Submissions

  // 1. Save Product (New or Edit)
  document.getElementById("productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const editIdx = document.getElementById("product-index-edit").value;
    const name = document.getElementById("prod-name").value;
    const sku = document.getElementById("prod-sku").value.toUpperCase();
    const cat = document.getElementById("prod-category").value;
    const qty = parseInt(document.getElementById("prod-quantity").value);
    const cost = parseFloat(document.getElementById("prod-cost").value);
    const price = parseFloat(document.getElementById("prod-price").value);

    const product = { name, sku, category: cat, quantity: qty, cost, price };

    if (editIdx !== "") {
      state.products[parseInt(editIdx)] = product;
      logAction(`Modified product details "${name}"`, "Inventory", 0);
      showToast("Product Updated", `"${name}" parameters saved.`, "success");
    } else {
      state.products.unshift(product);
      logAction(`Created product listing "${name}"`, "Inventory", 0);
      showToast("Product Registered", `"${name}" added to catalogues.`, "success");
    }

    saveState();
    renderAll();
    closeModal("productModal");
  });

  // 2. Save Invoice
  document.getElementById("invoiceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const customer = document.getElementById("inv-customer").value;
    const date = document.getElementById("inv-date").value;
    const due = document.getElementById("inv-due").value;
    const item = document.getElementById("inv-item").value;
    const qty = parseInt(document.getElementById("inv-qty").value);
    const rate = parseFloat(document.getElementById("inv-rate").value);
    const amount = qty * rate;

    const id = "INV-2026-00" + (state.invoices.length + 1);

    const invoice = { id, customer, date, due, item, qty, rate, amount, status: "Pending" };
    state.invoices.unshift(invoice);

    logAction(`Created invoice ${id} for ${customer.split('(')[0]}`, "Billing", amount);
    showToast("Invoice Dispatched", `Sent $${amount} invoice to customer.`, "success");

    // adjust inventory quantity if matching
    const matchingProduct = state.products.find(p => p.name === item);
    if (matchingProduct) {
      matchingProduct.quantity = Math.max(0, matchingProduct.quantity - qty);
    }

    saveState();
    renderAll();
    renderAnalyticsCharts();
    closeModal("invoiceModal");
  });

  // Live updates trigger on invoice form inputs change
  document.getElementById("inv-customer").addEventListener("change", updateLiveInvoicePreview);
  document.getElementById("inv-item").addEventListener("change", (e) => {
    const selectedOpt = e.target.options[e.target.selectedIndex];
    if (selectedOpt) {
      document.getElementById("inv-rate").value = selectedOpt.getAttribute("data-price");
    }
    updateLiveInvoicePreview();
  });
  document.getElementById("inv-qty").addEventListener("input", updateLiveInvoicePreview);
  document.getElementById("inv-rate").addEventListener("input", updateLiveInvoicePreview);
  document.getElementById("inv-due").addEventListener("change", updateLiveInvoicePreview);

  // 3. Log Expense
  document.getElementById("expenseForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const category = document.getElementById("exp-category").value;
    const payee = document.getElementById("exp-payee").value;
    const date = document.getElementById("exp-date").value;
    const amount = parseFloat(document.getElementById("exp-amount").value);
    const hasReceipt = document.getElementById("receiptSuccessBadge").style.display === "flex";

    const ref = "EXP-LOG-" + Math.floor(Math.random() * 900 + 100);

    const newExp = { category, payee, date, ref, amount, receipt: hasReceipt };
    state.expenses.unshift(newExp);

    logAction(`Filed expense to ${payee}`, "Finance", amount, "Sarah Jenkins", ref);
    showToast("Expense Filed", `Recorded $${amount} cost category.`, "success");

    saveState();
    renderAll();
    renderAnalyticsCharts();
    closeModal("expenseModal");
  });

  // Simulated Receipt Extractor Click
  const uploadBox = document.getElementById("receiptUploadBox");
  uploadBox.addEventListener("click", () => {
    // Simulate loading extraction
    const icon = uploadBox.querySelector(".upload-icon");
    const text = uploadBox.querySelector(".upload-text");

    icon.className = "upload-icon text-muted font-pulse";
    text.innerText = "Extracting data with AI CEO...";

    setTimeout(() => {
      // Complete simulation
      uploadBox.style.display = "none";
      const successBadge = document.getElementById("receiptSuccessBadge");
      successBadge.style.display = "flex";

      // Auto pre-populate some details
      document.getElementById("exp-payee").value = "Amazon Web Services (AWS)";
      document.getElementById("exp-amount").value = "124.50";
      document.getElementById("exp-category").value = "Software SaaS";

      showToast("Receipt Extracted", "AI extracted: Merchant Amazon, Total: $124.50", "success");
    }, 1500);
  });

  // 4. Save CRM Customer
  document.getElementById("customerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cust-name").value;
    const company = document.getElementById("cust-company").value;
    const email = document.getElementById("cust-email").value;
    const phone = document.getElementById("cust-phone").value;
    const status = document.getElementById("cust-status").value;

    const newC = { name, company, email, phone, status, ltv: 0.00 };
    state.customers.unshift(newC);

    logAction(`Registered CRM Customer folder "${name}"`, "Audit", 0);
    showToast("Contact Created", `Folder built for ${name}.`, "success");

    saveState();
    renderAll();
    closeModal("customerModal");
  });

  // Show low stock filtering listener
  let isLowStockFiltered = false;
  const filterLowStockBtn = document.getElementById("filterLowStockBtn");
  filterLowStockBtn.addEventListener("click", () => {
    isLowStockFiltered = !isLowStockFiltered;
    if (isLowStockFiltered) {
      filterLowStockBtn.classList.add("btn-primary");
      filterLowStockBtn.classList.remove("btn-secondary");
      renderInventoryTable("", true);
    } else {
      filterLowStockBtn.classList.remove("btn-primary");
      filterLowStockBtn.classList.add("btn-secondary");
      renderInventoryTable();
    }
  });

  // Show overdue invoicing filtering listener
  let isOverdueFiltered = false;
  const filterOverdueBtn = document.getElementById("filterOverdueInvoicesBtn");
  filterOverdueBtn.addEventListener("click", () => {
    isOverdueFiltered = !isOverdueFiltered;
    if (isOverdueFiltered) {
      filterOverdueBtn.classList.add("btn-primary");
      filterOverdueBtn.classList.remove("btn-secondary");
      renderSalesTable("", true);
    } else {
      filterOverdueBtn.classList.remove("btn-primary");
      filterOverdueBtn.classList.add("btn-secondary");
      renderSalesTable();
    }
  });

  // Reset filters listeners
  document.getElementById("resetInventorySearch").addEventListener("click", () => {
    document.getElementById("inventorySearch").value = "";
    isLowStockFiltered = false;
    filterLowStockBtn.classList.remove("btn-primary");
    filterLowStockBtn.classList.add("btn-secondary");
    renderInventoryTable();
  });

  document.getElementById("resetSalesSearch").addEventListener("click", () => {
    document.getElementById("salesSearch").value = "";
    isOverdueFiltered = false;
    filterOverdueBtn.classList.remove("btn-primary");
    filterOverdueBtn.classList.add("btn-secondary");
    renderSalesTable();
  });

  // If user minimizes side panel, we can maximize or toggle it back
  // Logo brand click resets to Overview dashboard
  const sidebarBrand = document.querySelector(".sidebar-brand");
  if (sidebarBrand) {
    sidebarBrand.addEventListener("click", () => {
      switchTab("overview");
    });
  }

  // FLOATING AI CO-PILOT BUTTON TOGGLE
  const floatingAiBtn = document.getElementById("floatingAiBtn");
  if (floatingAiBtn) {
    floatingAiBtn.addEventListener("click", () => {
      const panel = document.getElementById("aiCopilotPanel");
      if (panel) {
        panel.classList.toggle("collapsed");
        panel.classList.toggle("active");
        const isOpen = !panel.classList.contains("collapsed");
        showToast(
          isOpen ? "Copilot Active" : "Copilot Minimized",
          isOpen ? "How can I help you manage operations?" : "AI Assistant minimized to bottom drawer.",
          "info"
        );
      }
    });
  }

  // AI INSIGHTS REFRESH BUTTON
  const btnRefreshInsights = document.getElementById("btnRefreshInsights");
  if (btnRefreshInsights) {
    btnRefreshInsights.addEventListener("click", () => {
      renderAIInsights();
      showToast("AI Insight Scan Complete", "Re-analyzed transaction logs for safety alerts.", "success");
    });
  }

  // QUICK ACTIONS ROUTERS
  const qaRecordSale = document.getElementById("qaRecordSale");
  if (qaRecordSale) {
    qaRecordSale.addEventListener("click", () => {
      // prefill date and open invoice modal
      document.getElementById("inv-date").value = new Date().toISOString().split('T')[0];
      const due = new Date();
      due.setDate(due.getDate() + 14);
      document.getElementById("inv-due").value = due.toISOString().split('T')[0];
      openModal("invoiceModal");
    });
  }

  const qaGenInvoice = document.getElementById("qaGenInvoice");
  if (qaGenInvoice) {
    qaGenInvoice.addEventListener("click", () => {
      document.getElementById("inv-date").value = new Date().toISOString().split('T')[0];
      const due = new Date();
      due.setDate(due.getDate() + 14);
      document.getElementById("inv-due").value = due.toISOString().split('T')[0];
      openModal("invoiceModal");
    });
  }

  const qaAddCustomer = document.getElementById("qaAddCustomer");
  if (qaAddCustomer) {
    qaAddCustomer.addEventListener("click", () => {
      openModal("customerModal");
    });
  }

  const qaAddProduct = document.getElementById("qaAddProduct");
  if (qaAddProduct) {
    qaAddProduct.addEventListener("click", () => {
      openModal("productModal");
    });
  }

  const qaLogExpense = document.getElementById("qaLogExpense");
  if (qaLogExpense) {
    qaLogExpense.addEventListener("click", () => {
      document.getElementById("exp-date").value = new Date().toISOString().split('T')[0];
      openModal("expenseModal");
    });
  }

  const qaViewReports = document.getElementById("qaViewReports");
  if (qaViewReports) {
    qaViewReports.addEventListener("click", () => {
      switchTab("reports");
    });
  }

  // SETTINGS PROFILE FORM SUBMISSION
  const settingsForm = document.getElementById("settingsProfileForm");
  if (settingsForm) {
    settingsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ownerVal = document.getElementById("settingsOwnerName").value.trim();
      const bizVal = document.getElementById("settingsBusinessName").value.trim();
      const indVal = document.getElementById("settingsIndustry").value.trim();

      if (!ownerVal || !bizVal) {
        showToast("Validation Error", "Founder Name and Business Name are required.", "warning");
        return;
      }

      // Save custom profile configuration to localStorage
      const profile = {
        ownerName: ownerVal,
        businessName: bizVal,
        industry: indVal
      };
      localStorage.setItem("agent_ceo_registered_profile", JSON.stringify(profile));

      // Trigger synchronisation to dashboard
      syncUserProfile();

      showToast("Settings Saved", "Custom business workspace details updated successfully.", "success");

      // Return to overview dashboard
      setTimeout(() => {
        switchTab("overview");
      }, 1000);
    });
  }
});
