import React, { createContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { supabase } from '../supabaseClient';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // --- Core States ---
  const [theme, setTheme] = useState(() => localStorage.getItem("agent_ceo_theme") || "light");
  const [activeTab, setActiveTab] = useState("overview");
  const [authLoading, setAuthLoading] = useState(true);
  const [activeLogin, setActiveLogin] = useState(() => {
    try {
      const active = localStorage.getItem("agent_ceo_active_login");
      return active ? JSON.parse(active) : null;
    } catch (e) { return null; }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_registered_profile");
      return saved ? JSON.parse(saved) : {
        businessName: "", ownerName: "", email: "", phone: "", gst: "",
        address: "", hours: "9:00 AM - 9:00 PM", subscription: "Enterprise Tier",
        employees: "0 Staff Members", logo: "👔"
      };
    } catch (e) { return { businessName: "", ownerName: "", logo: "👔" }; }
  });

  const [activeCampaigns, setActiveCampaigns] = useState([
    { id: 1, name: "Basmati Rice Restock Blast", channel: "WhatsApp", recipients: 280, schedule: "Immediate", status: "Active", preview: "Special wholesale promotion alert!" },
    { id: 2, name: "Q2 Retention Email Coupon", channel: "Corporate Email", recipients: 450, schedule: "Immediate", status: "Active", preview: "Free shipping code inside!" }
  ]);

  const [stockHistory, setStockHistory] = useState([
    { sku: "MLK-WHL-01", name: "Whole Milk Pack (1L)", change: -5, type: "Sale", date: "2026-07-07", ref: "INV-1001" },
    { sku: "RIC-BAS-01", name: "Premium Basmati Rice", change: -100, type: "Sale", date: "2026-07-07", ref: "INV-2026-001" },
    { sku: "MLK-WHL-01", name: "Whole Milk Pack (1L)", change: 10, type: "Restock", date: "2026-07-06", ref: "EXP-003" }
  ]);

  const defaultInvoices = [
    { id: "INV-1001", customer: "John Doe", company: "My Business", date: "2026-07-07", due: "2026-07-21", item: "Whole Milk Pack (1L)", qty: 5, subtotal: 300, gst: 54, discount: 0, amount: 354, method: "UPI", status: "Paid", profit: 100, time: "10:20 AM" },
    { id: "INV-2026-001", customer: "Priya Sharma", company: "Ravi Traders", date: "2026-07-07", due: "2026-07-21", item: "Premium Basmati Rice", qty: 100, subtotal: 12000, gst: 2160, discount: 0, amount: 14160, method: "UPI", status: "Paid", profit: 4000, time: "09:15 AM" },
    { id: "INV-2026-002", customer: "Amit Patel", company: "Apna Bazar", date: "2026-07-07", due: "2026-07-21", item: "Pro Ultra Laptop 16\"", qty: 1, subtotal: 12580, gst: 2264, discount: 500, amount: 14344, method: "Bank Transfer", status: "Paid", profit: 2580, time: "08:30 AM" },
    { id: "INV-2026-003", customer: "Rajesh Kumar", company: "Sharma Stores", date: "2026-07-06", due: "2026-07-20", item: "Ergonomic Mesh Chair", qty: 10, subtotal: 25000, gst: 4500, discount: 1000, amount: 28500, method: "Cheque", status: "Pending", profit: 10000, time: "Yesterday" }
  ];

  const defaultExpenses = [
    { payee: "Office Rent Co.", category: "Rent", amount: 45000, date: "2026-07-07", ref: "EXP-001", status: "Paid", type: "Expense", method: "Bank Transfer" },
    { payee: "Meta Ads Platform", category: "Marketing", amount: 30000, date: "2026-07-07", ref: "EXP-002", status: "Paid", type: "Expense", method: "Credit Card" },
    { payee: "Krishna Dairy", category: "Inventory Purchases", amount: 45000, date: "2026-07-06", ref: "EXP-003", status: "Paid", type: "Expense", method: "UPI" },
    { payee: "Tata Power", category: "Electricity", amount: 12500, date: "2026-07-06", ref: "EXP-004", status: "Paid", type: "Expense", method: "UPI" }
  ];

  const defaultNotifications = [
    { id: 1, text: "Welcome to Agent CEO AI! Authentication complete.", type: "info", time: "Just now" },
    { id: 2, text: "Organic Refined Oil is running low (4 packs remaining).", type: "warning", time: "10 mins ago" }
  ];

  const defaultChat = [
    { sender: "ai", text: "Chief Executive Agent fully loaded. Try: *'add new product Wheat'*, *'I sold 3 milk packets'*, or *'show today profit'*.", time: "10:00 AM" }
  ];

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [invoices, setInvoices] = useState(() => {
    try { const s = localStorage.getItem("agent_ceo_state_invoices"); return s ? JSON.parse(s) : defaultInvoices; } catch { return defaultInvoices; }
  });
  const [expenses, setExpenses] = useState(() => {
    try { const s = localStorage.getItem("agent_ceo_state_expenses"); return s ? JSON.parse(s) : defaultExpenses; } catch { return defaultExpenses; }
  });
  const [notifications, setNotifications] = useState(() => {
    try { const s = localStorage.getItem("agent_ceo_state_notifications"); return s ? JSON.parse(s) : defaultNotifications; } catch { return defaultNotifications; }
  });
  const [chatHistory, setChatHistory] = useState(() => {
    try { const s = localStorage.getItem("agent_ceo_state_chathistory"); return s ? JSON.parse(s) : defaultChat; } catch { return defaultChat; }
  });

  // --- Supabase Sync Engine ---
  const syncToSupabase = async (field, data) => {
    if (!supabase) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) return;

      if (field === 'profile') {
        await supabase.from('profiles').upsert({ id: user.id, business_name: data.businessName, owner_name: data.ownerName, email: data.email, phone: data.phone, address: data.address, logo: data.logo });
      } else if (field === 'invoices') {
        const { data: dbItems } = await supabase.from('invoices').select('id').eq('user_id', user.id);
        const dbIds = dbItems ? dbItems.map(x => x.id) : [];
        const currentIds = data.map(inv => inv.id);

        // Delete items removed locally
        const toDelete = dbIds.filter(id => !currentIds.includes(id));
        if (toDelete.length > 0) {
          await supabase.from('invoices').delete().eq('user_id', user.id).in('id', toDelete);
        }

        // Separate insert vs update
        const toInsert = data.filter(inv => !dbIds.includes(inv.id));
        const toUpdate = data.filter(inv => dbIds.includes(inv.id));

        if (toInsert.length > 0) {
          await supabase.from('invoices').insert(toInsert.map(inv => ({ id: inv.id, user_id: user.id, customer: inv.customer, company: inv.company, date: inv.date, due: inv.due, item: inv.item, qty: inv.qty, subtotal: inv.subtotal, gst: inv.gst, discount: inv.discount, amount: inv.amount, profit: inv.profit, method: inv.method, status: inv.status, time: inv.time, notes: inv.notes })));
        }

        for (const inv of toUpdate) {
          await supabase.from('invoices').update({ customer: inv.customer, company: inv.company, date: inv.date, due: inv.due, item: inv.item, qty: inv.qty, subtotal: inv.subtotal, gst: inv.gst, discount: inv.discount, amount: inv.amount, profit: inv.profit, method: inv.method, status: inv.status, time: inv.time, notes: inv.notes }).eq('user_id', user.id).eq('id', inv.id);
        }
      } else if (field === 'expenses') {
        const { data: dbItems } = await supabase.from('expenses').select('ref').eq('user_id', user.id);
        const dbRefs = dbItems ? dbItems.map(x => x.ref) : [];
        const currentRefs = data.map(exp => exp.ref);

        // Delete items removed locally
        const toDelete = dbRefs.filter(ref => !currentRefs.includes(ref));
        if (toDelete.length > 0) {
          await supabase.from('expenses').delete().eq('user_id', user.id).in('ref', toDelete);
        }

        // Separate insert vs update
        const toInsert = data.filter(exp => !dbRefs.includes(exp.ref));
        const toUpdate = data.filter(exp => dbRefs.includes(exp.ref));

        if (toInsert.length > 0) {
          await supabase.from('expenses').insert(toInsert.map(exp => ({ user_id: user.id, payee: exp.payee, category: exp.category, amount: exp.amount, date: exp.date, ref: exp.ref, status: exp.status, method: exp.method })));
        }

        for (const exp of toUpdate) {
          await supabase.from('expenses').update({ payee: exp.payee, category: exp.category, amount: exp.amount, date: exp.date, status: exp.status, method: exp.method }).eq('user_id', user.id).eq('ref', exp.ref);
        }
      }
    } catch (e) { console.warn(`Supabase sync skipped for ${field}:`, e.message); }
  };

  // --- Auth state listener ---
  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return; }
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const userId = session.user.id;
        const email = session.user.email || "";
        let displayName = session.user.user_metadata?.full_name || session.user.user_metadata?.owner_name || email.split('@')[0] || "User";
        try {
          const { data: prof, error: profErr } = await supabase.from('profiles').select('*').eq('id', userId).single();
          if (!profErr && prof) {
            setProfile(prev => ({ ...prev, businessName: prof.business_name || prev.businessName || "My Business", ownerName: prof.owner_name || prev.ownerName || displayName, email: prof.email || prev.email || email, phone: prof.phone || prev.phone, address: prof.address || prev.address, logo: prof.logo || prev.logo }));
            if (prof.owner_name) displayName = prof.owner_name;
          } else {
            setProfile(prev => ({ ...prev, ownerName: displayName, email, businessName: session.user.user_metadata?.business_name || prev.businessName || "My Business" }));
          }
          // Products loading handled globally on start
          const { data: invoicesData, error: invErr } = await supabase.from('invoices').select('*').eq('user_id', userId);
          if (!invErr && invoicesData && invoicesData.length > 0) {
            setInvoices(invoicesData.map(inv => ({ id: inv.id, customer: inv.customer, company: inv.company, date: inv.date, due: inv.due, item: inv.item, qty: inv.qty, subtotal: Number(inv.subtotal), gst: Number(inv.gst), discount: Number(inv.discount), amount: Number(inv.amount), profit: Number(inv.profit), method: inv.method, status: inv.status, time: inv.time, notes: inv.notes })));
          }
          const { data: expensesData, error: expErr } = await supabase.from('expenses').select('*').eq('user_id', userId);
          if (!expErr && expensesData && expensesData.length > 0) {
            setExpenses(expensesData.map(exp => ({ payee: exp.payee, category: exp.category, amount: Number(exp.amount), date: exp.date, ref: exp.ref, status: exp.status, method: exp.method })));
          }
        } catch (err) { console.warn("Supabase download warning:", err.message); }
        const newLogin = { email, name: displayName, timestamp: Date.now() };
        setActiveLogin(newLogin);
        localStorage.setItem("agent_ceo_active_login", JSON.stringify(newLogin));
      } else {
        setActiveLogin(null);
        localStorage.removeItem("agent_ceo_active_login");
      }
      setAuthLoading(false);
    });
    return () => subscription?.unsubscribe();
  }, []);

  // --- LocalStorage + Supabase sync hooks ---
  useEffect(() => { localStorage.setItem("agent_ceo_theme", theme); }, [theme]);
  useEffect(() => { localStorage.setItem("agent_ceo_state_invoices", JSON.stringify(invoices)); syncToSupabase('invoices', invoices); }, [invoices]);
  useEffect(() => { localStorage.setItem("agent_ceo_state_expenses", JSON.stringify(expenses)); syncToSupabase('expenses', expenses); }, [expenses]);
  useEffect(() => { localStorage.setItem("agent_ceo_state_notifications", JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem("agent_ceo_state_chathistory", JSON.stringify(chatHistory)); }, [chatHistory]);
  useEffect(() => { localStorage.setItem("agent_ceo_registered_profile", JSON.stringify(profile)); syncToSupabase('profile', profile); }, [profile]);

  const triggerConfetti = () => confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });

  const addNotification = (text, type = "info") => {
    setNotifications(prev => [{ id: Date.now(), text, type, time: "Just now" }, ...prev]);
  };

  // --- Quick Sale ---
  const recordQuickSale = (customer, sku, qty, method, priceOverride = null, discount = 0, taxRate = 18, notes = "") => {
    const prodIndex = products.findIndex(p => p.sku === sku);
    if (prodIndex === -1) return false;
    const prod = products[prodIndex];
    if (prod.quantity < qty) return false;
    const finalQty = prod.quantity - qty;
    changeProductQuantity(prod.sku, -qty);
    setStockHistory(prev => [{ sku: prod.sku, name: prod.name, change: -qty, type: "Sale", date: new Date().toISOString().substring(0, 10), ref: `INV-${String(invoices.length + 1001)}` }, ...prev]);
    const newId = `INV-${String(invoices.length + 1001)}`;
    const sellPrice = priceOverride !== null ? Number(priceOverride) : prod.price;
    const subtotal = (sellPrice * qty) - discount;
    const gstAmt = Math.round(subtotal * (taxRate / 100));
    const amount = subtotal + gstAmt;
    const profit = ((sellPrice - prod.cost) * qty) - discount;
    const today = new Date().toISOString().substring(0, 10);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setInvoices(prev => [{ id: newId, customer: customer || "Walk-in Buyer", company: "Direct OS Sale", date: today, due: today, item: prod.name, qty, subtotal, gst: gstAmt, discount, amount, profit, method: method || "UPI", status: "Paid", time: timeStr, notes }, ...prev]);
    addNotification(`Quick Sale: ${newId} (${prod.name} x${qty}).`, "success");
    if (finalQty <= prod.minStock) addNotification(`${prod.name} stock warning (${finalQty} left).`, "warning");
    triggerConfetti();
    return true;
  };

  // --- Helper: clean search string ---
  const cleanStr = (str) => str.toLowerCase().replace(/\b(packets?|packs?|bags?|units?|items?|kgs?|kilos?|grams?)\b/g, '').replace(/\s+/g, ' ').trim();

  // --- Supabase operations for Products ---
  const loadProducts = async () => {
    setProductsLoading(true);
    try {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
      } else if (data) {
        const mapped = data.map(p => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          category: p.category,
          cost: Number(p.cost),
          price: Number(p.price),
          quantity: Number(p.quantity),
          minStock: Number(p.min_stock),
          supplier: p.supplier || "",
          barcode: p.barcode || "",
          description: p.description || "",
          status: p.status || "In Stock",
          image: p.image || "",
          unit: p.unit || "units",
          createdDate: p.created_at ? p.created_at.substring(0, 10) : "",
          updatedDate: p.updated_at ? p.updated_at.substring(0, 10) : ""
        }));
        setProducts(mapped);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProductsLoading(false);
    }
  };

  const addProduct = async (productData) => {
    try {
      if (!supabase) return;
      const row = {
        name: productData.name,
        sku: productData.sku,
        category: productData.category,
        cost: Number(productData.cost),
        price: Number(productData.price),
        quantity: Number(productData.quantity),
        min_stock: Number(productData.minStock),
        supplier: productData.supplier || "",
        barcode: productData.barcode || "",
        description: productData.description || "",
        status: productData.status || "In Stock",
        image: productData.image || "",
        unit: productData.unit || "units"
      };
      const { error } = await supabase.from('products').insert([row]);
      if (error) {
        console.error(error);
      } else {
        await loadProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateProduct = async (sku, productData) => {
    try {
      if (!supabase) return;
      const row = {
        name: productData.name,
        category: productData.category,
        cost: Number(productData.cost),
        price: Number(productData.price),
        quantity: Number(productData.quantity),
        min_stock: Number(productData.minStock),
        supplier: productData.supplier || "",
        barcode: productData.barcode || "",
        description: productData.description || "",
        status: productData.status || "In Stock",
        image: productData.image || "",
        unit: productData.unit || "units",
        updated_at: new Date().toISOString()
      };
      const { error } = await supabase.from('products').update(row).eq('sku', sku);
      if (error) {
        console.error(error);
      } else {
        await loadProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteProduct = async (sku) => {
    try {
      if (!supabase) return;
      const { error } = await supabase.from('products').delete().eq('sku', sku);
      if (error) {
        console.error(error);
      } else {
        await loadProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const changeProductQuantity = async (sku, change) => {
    try {
      if (!supabase) return;
      const { data, error: fetchErr } = await supabase
        .from('products')
        .select('quantity, min_stock')
        .eq('sku', sku)
        .single();
      if (fetchErr) {
        console.error(fetchErr);
        return;
      }
      if (data) {
        const nextQty = Math.max(0, Number(data.quantity) + change);
        const calculatedStatus = nextQty === 0 ? "Out of Stock" : (nextQty <= Number(data.min_stock) ? "Low Stock" : "In Stock");
        const { error: updateErr } = await supabase
          .from('products')
          .update({
            quantity: nextQty,
            status: calculatedStatus,
            updated_at: new Date().toISOString()
          })
          .eq('sku', sku);
        if (updateErr) {
          console.error(updateErr);
        } else {
          await loadProducts();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const upsertProduct = async (name, cost, price, qty) => {
    try {
      if (!supabase) return;
      const { data, error: fetchErr } = await supabase
        .from('products')
        .select('*')
        .ilike('name', name)
        .limit(1);
      
      if (fetchErr) {
        console.error(fetchErr);
        return;
      }

      if (data && data.length > 0) {
        const existing = data[0];
        const nextQty = Math.max(0, Number(existing.quantity) + qty);
        const calculatedStatus = nextQty === 0 ? "Out of Stock" : (nextQty <= Number(existing.min_stock) ? "Low Stock" : "In Stock");
        const { error: updateErr } = await supabase
          .from('products')
          .update({
            cost: Number(cost),
            price: Number(price),
            quantity: nextQty,
            status: calculatedStatus,
            updated_at: new Date().toISOString()
          })
          .eq('id', existing.id);
        if (updateErr) {
          console.error(updateErr);
        } else {
          await loadProducts();
        }
      } else {
        const newSku = `${name.substring(0, 3).toUpperCase().replace(/\s/g, '')}-${String(products.length + 1).padStart(2, '0')}`;
        const row = {
          name,
          sku: newSku,
          category: "Groceries",
          cost: Number(cost),
          price: Number(price),
          quantity: Number(qty),
          min_stock: 5,
          supplier: "Direct Procurement",
          barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
          description: name,
          status: Number(qty) > 0 ? "In Stock" : "Out of Stock",
          image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=150&q=80",
          unit: "kg"
        };
        const { error: insertErr } = await supabase.from('products').insert([row]);
        if (insertErr) {
          console.error(insertErr);
        } else {
          await loadProducts();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // --- AI Command Engine ---
  const runAiCommand = async (text) => {
    const raw = text.trim();
    if (!raw) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatHistory(prev => [...prev, { sender: "user", text: raw, time: timeStr }]);

    // Show loading bubble
    setChatHistory(prev => [...prev, { sender: "ai", text: "Thinking...", time: timeStr, isLoading: true }]);

    const updateAiResponse = (content) => {
      setChatHistory(prev => {
        const next = [...prev];
        const idx = next.findIndex(m => m.sender === 'ai' && m.isLoading);
        if (idx !== -1) next[idx] = { sender: 'ai', text: content, time: timeStr };
        else next.push({ sender: 'ai', text: content, time: timeStr });
        return next;
      });
    };

    const lowerRaw = raw.toLowerCase();
    const today = new Date().toISOString().substring(0, 10);

    // --- Live stats ---
    const todaySalesSum = invoices.filter(i => i.date === today && i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
    const todayExpensesSum = expenses.filter(e => e.date === today).reduce((s, e) => s + e.amount, 0);
    const todayProfitSum = todaySalesSum - todayExpensesSum;
    const totalSalesSum = invoices.reduce((s, i) => s + i.amount, 0);
    const totalExpensesSum = expenses.reduce((s, e) => s + e.amount, 0);
    const lowStockList = products.filter(p => p.quantity <= p.minStock);
    const lowStockCount = lowStockList.length;

    const statsText = `Today's Sales: ₹${todaySalesSum.toLocaleString('en-IN')}, Expenses: ₹${todayExpensesSum.toLocaleString('en-IN')}, Profit: ₹${todayProfitSum.toLocaleString('en-IN')}. Total Products: ${products.length}. Low Stock: ${lowStockCount} items.`;
    const productContext = products.map(p => `"${p.name}" SKU:${p.sku} cost:₹${p.cost} price:₹${p.price} stock:${p.quantity}${p.unit || 'units'}`).join(' | ');

    // Recent chat for context (last 10 msgs)
    const historyText = chatHistory.slice(-10).map(m => `${m.sender === 'user' ? 'User' : 'Agent'}: ${m.text}`).join('\n');

    // --- Try AI API (Gemini first, then Grok) ---
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const grokKey = import.meta.env.VITE_GROK_API_KEY;
    let parsed = null;

    const prompt = `You are Agent CEO Co-pilot. Business data: ${statsText} Products: ${productContext}

Recent conversation:
${historyText}

User says: "${raw}"

Rules:
- sale: user sold/sell/deduct items → action="sale", sku=<matching SKU>, qty=<number>
- restock: user bought/purchased/received items → action="restock", sku=<matching SKU>, qty=<number>
- expense: user spent/paid amount → action="expense", payee=<who>, amount=<number>, category=<type>
- add_product: user wants to add/create/register a new product
  * If you have product name AND both cost(buying price) AND price(selling price) from current message OR conversation history → action="add_product", productName=<name>, cost=<number>, price=<number>, quantity=<number or 0>
  * If any of cost or price is MISSING → action="general", response="Please tell me the buying price (cost) and selling price for <product name>. Example: cost is 40, selling price is 60"
- delete_product: user wants to delete/remove/discard a product → action="delete_product", productName=<name>
- update_category: user wants to change/update category of an item → action="update_category", productName=<name>, category=<new category name>
- query: user asks about specific product stock → action="query", sku=<SKU>
- general: all other questions/chat

Return ONLY raw JSON (no markdown):
{"action":"...","sku":null,"qty":1,"payee":null,"amount":null,"category":null,"productName":null,"cost":null,"price":null,"quantity":0,"response":"..."}`;

    if (geminiKey && geminiKey.trim() && geminiKey !== "your-gemini-api-key") {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey.trim()}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } })
        });
        if (res.ok) {
          const d = await res.json();
          let txt = d.candidates[0].content.parts[0].text.trim().replace(/^```json\n?|^```\n?|```$/g, '').trim();
          try { parsed = JSON.parse(txt); } catch { const m = txt.match(/\{[\s\S]*\}/); if (m) parsed = JSON.parse(m[0]); }
        }
      } catch (e) { console.warn("Gemini error:", e); }
    }

    if (!parsed && grokKey && grokKey.trim() && grokKey !== "your-grok-api-key") {
      try {
        const res = await fetch("/xai-api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${grokKey.trim()}` },
          body: JSON.stringify({ model: "grok-beta", messages: [{ role: "user", content: prompt }], temperature: 0.1 })
        });
        if (res.ok) {
          const d = await res.json();
          let txt = d.choices[0].message.content.trim().replace(/^```json\n?|^```\n?|```$/g, '').trim();
          try { parsed = JSON.parse(txt); } catch { const m = txt.match(/\{[\s\S]*\}/); if (m) parsed = JSON.parse(m[0]); }
        }
      } catch (e) { console.warn("Grok error:", e); }
    }

    // --- Execute parsed API result ---
    if (parsed) {
      try {
        if (parsed.action === 'sale' && parsed.sku) {
          const success = recordQuickSale("AI Agent", parsed.sku, Number(parsed.qty) || 1, "UPI");
          updateAiResponse(success ? (parsed.response || `✓ Sale of ${parsed.qty || 1} units logged.`) : `⚠️ Insufficient stock for this sale.`);
          return;
        }

        if (parsed.action === 'restock' && parsed.sku) {
          const idx = products.findIndex(p => p.sku === parsed.sku);
          if (idx > -1) {
            const prod = products[idx];
            const newQty = prod.quantity + (Number(parsed.qty) || 1);
            setProducts(prev => { const u = [...prev]; u[idx] = { ...prod, quantity: newQty, status: "In Stock", updatedDate: today }; return u; });
            const costAmt = (parsed.amount || prod.cost) * (Number(parsed.qty) || 1);
            setExpenses(prev => [{ payee: parsed.payee || prod.supplier || "Supplier", category: "Inventory Purchases", amount: costAmt, date: today, ref: `EXP-${String(prev.length + 1).padStart(3, '0')}`, status: "Paid", type: "Expense", method: "UPI" }, ...prev]);
            addNotification("Restock saved.", "info");
            triggerConfetti();
          }
          updateAiResponse(parsed.response || `✓ Restocked ${parsed.qty || 1} units.`);
          return;
        }

        if (parsed.action === 'add_product' && parsed.productName && parsed.cost != null && parsed.price != null) {
          const name = String(parsed.productName).trim();
          const cost = Number(parsed.cost);
          const price = Number(parsed.price);
          const qty = Number(parsed.quantity || 0);
          upsertProduct(name, cost, price, qty);
          addNotification(`✓ Product "${name}" saved to inventory.`, "success");
          triggerConfetti();
          updateAiResponse(parsed.response || `✓ **${name}** added to your inventory!\n- Buying Price: ₹${cost}\n- Selling Price: ₹${price}\n- Stock: ${qty} kg\n\nGo to **Products** tab to see it.`);
          return;
        }

        if (parsed.action === 'delete_product' && parsed.productName) {
          const name = String(parsed.productName).trim();
          const idx = products.findIndex(p => p.name.toLowerCase() === name.toLowerCase() || p.sku.toLowerCase() === name.toLowerCase());
          if (idx > -1) {
            const prod = products[idx];
            await deleteProduct(prod.sku);
            addNotification(`✓ Product "${prod.name}" removed from inventory.`, "info");
            updateAiResponse(parsed.response || `✓ **${prod.name}** was successfully removed from your products list.`);
            return;
          } else {
            updateAiResponse(parsed.response || `⚠️ Could not find a product named "${name}" in your inventory to remove.`);
            return;
          }
        }

        if (parsed.action === 'update_category' && parsed.productName && parsed.category) {
          const name = String(parsed.productName).trim();
          const cat = String(parsed.category).trim();
          const idx = products.findIndex(p => p.name.toLowerCase() === name.toLowerCase() || p.sku.toLowerCase() === name.toLowerCase());
          if (idx > -1) {
            const prod = products[idx];
            const formattedCategory = cat.charAt(0).toUpperCase() + cat.slice(1);
            (async () => {
              try {
                await supabase.from('products').update({ category: formattedCategory, updated_at: new Date().toISOString() }).eq('sku', prod.sku);
                await loadProducts();
              } catch (e) {
                console.error(e);
              }
            })();
            addNotification(`✓ Product "${prod.name}" category updated to "${formattedCategory}".`, "success");
            triggerConfetti();
            updateAiResponse(parsed.response || `✓ Category of **${prod.name}** updated to **${formattedCategory}**.`);
            return;
          }
        }

        if (parsed.action === 'expense' && parsed.amount != null) {
          const ref = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;
          setExpenses(prev => [{ payee: parsed.payee || "Miscellaneous", category: parsed.category || "General", amount: Number(parsed.amount), date: today, ref, status: "Paid", type: "Expense", method: "UPI" }, ...prev]);
          addNotification(`Expense ${ref} filed.`, "info");
          triggerConfetti();
          updateAiResponse(parsed.response || `✓ Expense of ₹${parsed.amount} filed as ${ref}.`);
          return;
        }

        if (parsed.action === 'query' && parsed.sku) {
          const prod = products.find(p => p.sku === parsed.sku);
          if (prod) {
            updateAiResponse(`📦 **${prod.name}**\n- Stock: **${prod.quantity} ${prod.unit || 'units'}**\n- Buy Price: ₹${prod.cost} | Sell Price: ₹${prod.price}\n- Status: ${prod.quantity <= prod.minStock ? '⚠️ Low Stock' : '✅ In Stock'}`);
            return;
          }
        }

        // general / asking for more info
        if (parsed.response) {
          updateAiResponse(parsed.response);
          return;
        }
      } catch (err) {
        console.warn("Error executing parsed action:", err);
      }
    }

    // --- Offline Fallback Regex Engine ---
    let responseText = "";
    let isSuccess = false;

    // ---- Multi-turn Add Product Context Recovery ----
    // Scan the last 14 messages (user + agent) from newest to oldest.
    // Stop scanning once we encounter a completed product tick (✓).
    const recentHistory = [...chatHistory.slice(-14), { sender: "user", text: raw }].reverse();

    // Helper to extract a number after a keyword from a string
    const extractNum = (str, ...patterns) => {
      for (const p of patterns) {
        const m = str.match(p);
        if (m) return parseInt(m[1] || m[2]);
      }
      return null;
    };

    // Collect context values from ALL recent messages
    let ctxName = null;
    let ctxCost = null;
    let ctxPrice = null;
    let ctxQty = 0;
    let agentAskedForProduct = false;

    for (const msg of recentHistory) {
      if (msg.sender === 'ai' && msg.text.includes("✓")) {
        break; // Stop parsing older completed product flows
      }
      const t = msg.text.toLowerCase();

      // If agent asked "what is the buying price" etc — this is an active product flow
      // Avoid matching positive successful notifications starting with ✓
      if (msg.sender === 'ai' && !msg.text.includes("✓") && (t.includes("buying price") || t.includes("selling price") || t.includes("please tell me") || t.includes("please provide") || t.includes("what is the cost") || t.includes("what is the price"))) {
        agentAskedForProduct = true;
        // Try to extract product name from agent message
        if (!ctxName) {
          const nm = msg.text.match(/\*\*([A-Za-z][\w\s\-]{1,30}?)\*\*\s*(?:to|added|product|in inventory|\?|!)/i)
            || msg.text.match(/add\s+\*?\*?([A-Za-z][\w\s\-]{1,25}?)\*?\*?\s*(?:to|product|in)/i)
            || msg.text.match(/for\s+\*\*([A-Za-z][\w\s\-]{1,25}?)\*\*/i);
          if (nm) ctxName = nm[1].replace(/\b(product|item|new|a|an|the)\b/gi, '').trim();
        }
      }

      // If user mentioned a product name explicitly
      if (msg.sender === 'user') {
        if (!ctxName) {
          const nm =
            t.match(/(?:add|create|register|new)\s+(?:a\s+)?(?:new\s+)?(?:product|item)\s+(?:called\s+|named\s+)?([a-z][\w\s\-]{1,25})/i) ||
            t.match(/(?:add|create|register)\s+([a-z][\w\s\-]{1,25})\s+(?:as\s+)?(?:a\s+)?(?:new\s+)?(?:product|item)/i) ||
            t.match(/(?:add|create)\s+([a-z][\w\s\-]{1,20})\s+product/i);
          if (nm) ctxName = nm[1].replace(/\b(product|item|new|a|an|the)\b/gi, '').trim();
        }

        // Extract cost from any user message
        if (ctxCost == null) {
          ctxCost = extractNum(t,
            /(?:cost(?:ing)?|buying\s*(?:price)?|buy(?:ing)?\s*(?:at|for|price)?|purchase\s*(?:price)?)\s*(?:is|:|=|-|of)?\s*(?:rs\.?|₹)?\s*(\d+)/i,
            /(\d+)\s+is\s+(?:the\s+)?(?:cost|buying|purchase)\s*(?:price)?/i,
            /cost\s*[=:]\s*(\d+)/i
          );
        }

        // Extract selling price from any user message
        if (ctxPrice == null) {
          ctxPrice = extractNum(t,
            /(?:selling?\s*(?:price)?|sell(?:ing)?\s*(?:at|for|price)?|retail\s*(?:price)?|mrp|price)\s*(?:is|:|=|-|of)?\s*(?:rs\.?|₹)?\s*(\d+)/i,
            /(\d+)\s+is\s+(?:the\s+)?(?:selling?|retail|sell|price)/i,
            /price\s*[=:]\s*(\d+)/i
          );
        }

        // Extract quantity from any user message
        if (ctxQty === 0) {
          const q = extractNum(t,
            /(?:quantity|qty|stock|count|initial\s*stock)\s*(?:is|:|=|-)?\s*(\d+)/i,
            /(\d+)\s+(?:in\s+)?(?:stock|qty|quantity|units?|kgs?)/i
          );
          if (q) ctxQty = q;
        }
      }
    }

    // Also scan current message for any values not yet found
    if (ctxCost == null) ctxCost = extractNum(lowerRaw,
      /(?:cost(?:ing)?|buying\s*(?:price)?|buy(?:ing)?\s*(?:at|for|price)?|purchase\s*(?:price)?)\s*(?:is|:|=|-|of)?\s*(?:rs\.?|₹)?\s*(\d+)/i,
      /(\d+)\s+is\s+(?:the\s+)?(?:cost|buying|purchase)\s*(?:price)?/i,
      /cost\s*[=:]\s*(\d+)/i
    );
    if (ctxPrice == null) ctxPrice = extractNum(lowerRaw,
      /(?:selling?\s*(?:price)?|sell(?:ing)?\s*(?:at|for|price)?|retail\s*(?:price)?|mrp|price)\s*(?:is|:|=|-|of)?\s*(?:rs\.?|₹)?\s*(\d+)/i,
      /(\d+)\s+is\s+(?:the\s+)?(?:selling?|retail|sell|price)/i,
      /price\s*[=:]\s*(\d+)/i
    );
    if (ctxQty === 0) {
      const q = extractNum(lowerRaw,
        /(?:quantity|qty|stock|count|initial\s*stock)\s*(?:is|:|=|-)?\s*(\d+)/i,
        /(\d+)\s+(?:in\s+)?(?:stock|qty|quantity|units?|kgs?)/i
      );
      if (q) ctxQty = q;
    }

    // Also detect name from current message if not found yet
    if (!ctxName) {
      const nm =
        raw.match(/(?:add|create|register|new)\s+(?:a\s+)?(?:new\s+)?(?:product|item)\s+(?:called\s+|named\s+)?([A-Za-z][\w\s\-]{1,25})/i) ||
        raw.match(/(?:add|create|register)\s+([A-Za-z][\w\s\-]{1,25})\s+(?:as\s+)?(?:a\s+)?(?:new\s+)?(?:product|item)/i) ||
        raw.match(/(?:add|create)\s+([A-Za-z][\w\s\-]{1,20})\s+product/i);
      if (nm) ctxName = nm[1].replace(/\b(product|item|new|a|an|the)\b/gi, '').trim();
    }

    // If in an active add_product flow and user sent bare numbers (e.g. "40 60" or "40" or "60 and 20")
    if (agentAskedForProduct && ctxName) {
      const nums = [...raw.matchAll(/\b(\d+)\b/g)].map(m => parseInt(m[1]));
      if (ctxCost == null && ctxPrice == null && nums.length >= 2) {
        ctxCost = nums[0]; ctxPrice = nums[1]; if (nums[2]) ctxQty = nums[2];
      } else if (ctxCost == null && ctxPrice != null && nums.length >= 1) {
        ctxCost = nums[0];
      } else if (ctxCost != null && ctxPrice == null && nums.length >= 1) {
        ctxPrice = nums[0];
        if (nums[1] && ctxQty === 0) ctxQty = nums[1];
      }
    }

    // Delete Product Handler
    // Matches patterns like: "delete product pencil", "remove wheat from products", "delete whole milk"
    const deleteMatch = raw.match(/(?:delete|remove|discard|destroy)\s+(?:product|item)?\s*([A-Za-z][\w\s\-]{1,25})(?:\s+from\s+(?:products|inventory))?/i);

    if (!isSuccess && deleteMatch) {
      const prodName = deleteMatch[1].replace(/\b(product|item|new|a|an|the)\b/gi, '').trim();
      const idx = products.findIndex(p => p.name.toLowerCase() === prodName.toLowerCase() || p.name.toLowerCase().includes(prodName.toLowerCase()) || p.sku.toLowerCase() === prodName.toLowerCase());
      if (idx > -1) {
        const prod = products[idx];
        (async () => {
          try {
            await deleteProduct(prod.sku);
          } catch(e) { console.error(e); }
        })();
        addNotification(`✓ Product "${prod.name}" removed from inventory.`, "info");
        responseText = `✓ **Product Removed**. Successfully removed **${prod.name}** from your list of products.`;
        isSuccess = true;
      } else {
        responseText = `⚠️ I couldn't find a product named **"${prodName}"** in your inventory to remove.`;
        isSuccess = true;
      }
    }

    // Category Update Handler
    // Matches patterns like: "change category of books to education", "update books category to study", "set category of rice as grains"
    const catMatch = raw.match(/(?:change|update|set)\s+(?:the\s+)?category\s+of\s+([A-Za-z][\w\s\-]{1,25}?)\s+to\s+([A-Za-z][\w\s\-]{1,25})/i) ||
                     raw.match(/(?:change|update|set)\s+([A-Za-z][\w\s\-]{1,25}?)\s+category\s+to\s+([A-Za-z][\w\s\-]{1,25})/i) ||
                     raw.match(/(?:set|mark)\s+([A-Za-z][\w\s\-]{1,25}?)\s+(?:category\s+)?as\s+([A-Za-z][\w\s\-]{1,25})/i);

    if (!isSuccess && catMatch) {
      const prodName = catMatch[1].replace(/\b(product|item|new|a|an|the)\b/gi, '').trim();
      const newCategory = catMatch[2].trim();
      
      const idx = products.findIndex(p => p.name.toLowerCase() === prodName.toLowerCase() || p.name.toLowerCase().includes(prodName.toLowerCase()) || p.sku.toLowerCase() === prodName.toLowerCase());
      if (idx > -1) {
        const prod = products[idx];
        const formattedCategory = newCategory.charAt(0).toUpperCase() + newCategory.slice(1);
        (async () => {
          try {
            await supabase.from('products').update({ category: formattedCategory, updated_at: new Date().toISOString() }).eq('sku', prod.sku);
            await loadProducts();
          } catch (e) {
            console.error(e);
          }
        })();
        addNotification(`✓ Product "${prod.name}" category updated to "${formattedCategory}".`, "success");
        triggerConfetti();
        responseText = `✓ **Category Updated**. Successfully updated the category of **${prod.name}** to **${formattedCategory}**.`;
        isSuccess = true;
      } else {
        responseText = `⚠️ I couldn't find a product named **"${prodName}"** in your inventory to update its category.`;
        isSuccess = true;
      }
    }

    // We only trigger add flow if:
    // 1. Explicit add command was used
    // 2. OR agent had previously asked for product details AND current raw input is providing numbers / values to reply
    const currentHasPricing = lowerRaw.match(/(?:cost|price|buying|selling|buy|sell|qty|quantity|₹|rs\.?|\b\d+\b)/i);
    const isAddIntent = !!(agentAskedForProduct && ctxName && currentHasPricing) || !!(ctxName && (
      lowerRaw.includes("add") || lowerRaw.includes("create") || lowerRaw.includes("register") || lowerRaw.includes("new product")
    ));

    if (!isSuccess && isAddIntent && ctxName) {
      if (ctxCost == null && ctxPrice == null) {
        responseText = `Sure! To add **${ctxName}** to your inventory, please tell me:\n- **Buying price** (what you pay to purchase it)\n- **Selling price** (what you charge the customer)\n- **Initial stock quantity** (optional)\n\nYou can reply in steps — e.g. *"buying price 40"* or give all at once: *"cost 40, sell 60, quantity 20"*`;
        isSuccess = true;
      } else if (ctxCost == null) {
        responseText = `Got the selling price (₹${ctxPrice}) for **${ctxName}**. Now what is the **buying price (cost)**?`;
        isSuccess = true;
      } else if (ctxPrice == null) {
        responseText = `Got the buying price (₹${ctxCost}) for **${ctxName}**. What is the **selling price**?`;
        isSuccess = true;
      } else {
        upsertProduct(ctxName, ctxCost, ctxPrice, ctxQty);
        addNotification(`✓ Product "${ctxName}" saved.`, "success");
        triggerConfetti();
        responseText = `✓ **${ctxName}** added to your inventory!\n\n- **Buying Price**: ₹${ctxCost}\n- **Selling Price**: ₹${ctxPrice}\n- **Stock**: ${ctxQty} ${ctxQty === 0 ? 'kg (update stock when received)' : 'kg'}\n\nGo to the **Products** tab to see it now. 🎉`;
        isSuccess = true;
      }
    }

    // Business Summary
    if (!isSuccess && (lowerRaw.includes("summary") || lowerRaw.includes("business status") || lowerRaw.includes("how is my business"))) {
      responseText = `📊 **Business Summary**\n\n• **Today's Sales**: ₹${todaySalesSum.toLocaleString('en-IN')}\n• **Today's Expenses**: ₹${todayExpensesSum.toLocaleString('en-IN')}\n• **Today's Net Profit**: **₹${todayProfitSum.toLocaleString('en-IN')}**\n• **Total Products**: ${products.length}\n• **Low Stock**: ${lowStockCount} items`;
      isSuccess = true;
    }

    // Profit
    if (!isSuccess && (lowerRaw.includes("profit") || lowerRaw.includes("net income") || lowerRaw.includes("gains"))) {
      responseText = `📈 **Today's Net Profit**: **₹${todayProfitSum.toLocaleString('en-IN')}**`;
      isSuccess = true;
    }

    // Sales
    if (!isSuccess && (lowerRaw.includes("sales") || lowerRaw.includes("revenue") || lowerRaw.includes("earnings")) && !lowerRaw.match(/(?:sold|sell)\s+\d+/)) {
      responseText = `💰 **Today's Gross Sales**: **₹${todaySalesSum.toLocaleString('en-IN')}**`;
      isSuccess = true;
    }

    // Expenses
    if (!isSuccess && (lowerRaw.includes("expense") || lowerRaw.includes("outflow")) && !lowerRaw.match(/(?:paid|spent)\s+\d+/)) {
      responseText = `💸 **Today's Expenses**: **₹${todayExpensesSum.toLocaleString('en-IN')}**`;
      isSuccess = true;
    }

    // Low stock
    if (!isSuccess && (lowerRaw.includes("low stock") || lowerRaw.includes("stock health") || lowerRaw.includes("alert"))) {
      responseText = lowStockCount === 0
        ? `✅ All products are above minimum stock levels.`
        : `⚠️ **Low Stock Alert**:\n` + lowStockList.map(p => `• **${p.name}**: ${p.quantity} ${p.unit || 'units'} remaining`).join('\n');
      isSuccess = true;
    }

    // Greeting
    if (!isSuccess && (lowerRaw === "hi" || lowerRaw === "hello" || lowerRaw.startsWith("hi ") || lowerRaw.startsWith("hello "))) {
      responseText = `👔 **Welcome back, CEO!**\n\nTry commands like:\n- *"Add new product Wheat"*\n- *"I sold 3 basmati rice bags"*\n- *"Show today profit"*`;
      isSuccess = true;
    }

    // Stock query
    if (!isSuccess && (lowerRaw.includes("how much") || lowerRaw.includes("how many") || (lowerRaw.includes("stock") && !lowerRaw.includes("low stock") && !lowerRaw.includes("restock")))) {
      const best = products
        .map(p => ({ p, s: lowerRaw.includes(p.name.toLowerCase()) ? 100 : p.name.toLowerCase().split(' ').filter(w => w.length > 2 && lowerRaw.includes(w)).length }))
        .filter(x => x.s > 0).sort((a, b) => b.s - a.s)[0]?.p;
      if (best) {
        responseText = `📦 **${best.name}**\n- Stock: **${best.quantity} ${best.unit || 'units'}**\n- Sell Price: ₹${best.price}\n- Status: ${best.quantity <= best.minStock ? '⚠️ Low Stock' : '✅ In Stock'}`;
        isSuccess = true;
      }
    }

    // Sale regex
    if (!isSuccess) {
      const saleMatch = raw.match(/(?:sold|sell|sale)\s+(\d+)\s+([\w\s"'.\-]+)/i);
      if (saleMatch) {
        const qty = parseInt(saleMatch[1]);
        const search = cleanStr(saleMatch[2]);
        const idx = products.findIndex(p => p.name.toLowerCase().includes(search) || p.sku.toLowerCase() === search);
        if (idx > -1) {
          const prod = products[idx];
          if (prod.quantity >= qty) {
            const finalQty = prod.quantity - qty;
            changeProductQuantity(prod.sku, -qty);
            const newId = `INV-${invoices.length + 1001}`;
            const subtotal = prod.price * qty;
            const gstAmt = Math.round(subtotal * 0.18);
            setInvoices(prev => [{ id: newId, customer: "Walk-in", company: "AI Sale", date: today, due: today, item: prod.name, qty, subtotal, gst: gstAmt, discount: 0, amount: subtotal + gstAmt, profit: (prod.price - prod.cost) * qty, method: "UPI", status: "Paid", time: timeStr }, ...prev]);
            addNotification("Sale recorded.", "success");
            triggerConfetti();
            responseText = `✓ **${qty} × ${prod.name}** sold.\n- Remaining stock: **${finalQty} ${prod.unit || 'units'}**`;
            isSuccess = true;
          } else {
            responseText = `⚠️ Only **${prod.quantity} ${prod.unit || 'units'}** of **${prod.name}** available.`;
            isSuccess = true;
          }
        }
      }
    }

    // Restock regex
    if (!isSuccess) {
      const buyMatch = raw.match(/(?:purchased?|bought|reordered?|restocked?|received?)\s+(\d+)\s+([\w\s"'.\-]+)/i);
      if (buyMatch) {
        const qty = parseInt(buyMatch[1]);
        const search = cleanStr(buyMatch[2]);
        const idx = products.findIndex(p => p.name.toLowerCase().includes(search) || p.sku.toLowerCase() === search);
        if (idx > -1) {
          const prod = products[idx];
          const finalQty = prod.quantity + qty;
          changeProductQuantity(prod.sku, qty);
          const costAmt = prod.cost * qty;
          const ref = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;
          setExpenses(prev => [{ payee: prod.supplier || "Supplier", category: "Inventory Purchases", amount: costAmt, date: today, ref, status: "Paid", type: "Expense", method: "UPI" }, ...prev]);
          addNotification("Restock saved.", "info");
          triggerConfetti();
          responseText = `✓ Restocked **+${qty}** of **${prod.name}**\n- New stock: **${finalQty} ${prod.unit || 'units'}**\n- Expense: ₹${costAmt.toLocaleString('en-IN')}`;
          isSuccess = true;
        }
      }
    }

    // Expense regex
    if (!isSuccess) {
      const expMatch = raw.match(/(?:spent|paid|cost)\s+(?:₹|rs\.?\s*)?(\d+)\s+(?:on|for)\s+([\w\s\-]+)/i);
      if (expMatch) {
        const amt = parseInt(expMatch[1]);
        const purpose = expMatch[2].trim();
        const ref = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;
        setExpenses(prev => [{ payee: purpose, category: "General", amount: amt, date: today, ref, status: "Paid", type: "Expense", method: "UPI" }, ...prev]);
        addNotification(`Expense ${ref} filed.`, "info");
        triggerConfetti();
        responseText = `✓ Expense of **₹${amt}** filed as **${ref}** for ${purpose}.`;
        isSuccess = true;
      }
    }

    // General / Conversational Questions fallback
    if (!isSuccess) {
      // Help / capabilities
      if (lowerRaw.includes("help") || lowerRaw.includes("what can you do") || lowerRaw.includes("how can you help") || lowerRaw.includes("capabilities") || lowerRaw.includes("features")) {
        responseText = `👔 **I'm your Agent CEO Co-pilot!** Here's what I can do:\n\n**📦 Inventory**\n- *"Add new product Wheat"* — Create new product\n- *"How much rice stock?"* — Check stock levels\n\n**🛒 Sales**\n- *"I sold 5 milk packets"* — Record a sale\n\n**📥 Restocking**\n- *"I purchased 20 rice bags"* — Log a purchase\n\n**💸 Expenses**\n- *"I spent ₹500 on electricity"* — Log an expense\n\n**📊 Reports**\n- *"Show today's profit"* — Financial summary\n- *"Show low stock warnings"* — Stock alerts`;
        isSuccess = true;
      }
      // What products do we have
      else if (lowerRaw.includes("list") || lowerRaw.includes("show all products") || lowerRaw.includes("all products") || lowerRaw.includes("what products") || lowerRaw.includes("my products")) {
        responseText = `📋 **Your Product Catalog** (${products.length} items):\n\n` + products.map((p, i) => `${i + 1}. **${p.name}** — Stock: ${p.quantity} ${p.unit || 'units'} | Price: ₹${p.price}`).join('\n');
        isSuccess = true;
      }
      // What is Agent CEO
      else if (lowerRaw.includes("what is agent ceo") || lowerRaw.includes("what are you") || lowerRaw.includes("who are you") || lowerRaw.includes("tell me about yourself")) {
        responseText = `🤖 **I'm Agent CEO** — your AI-powered business operations assistant.\n\nI help you manage your entire business from one place:\n- 📦 Track inventory & stock levels\n- 🛒 Record sales instantly\n- 💰 Monitor profits & expenses\n- 📊 View financial reports\n- 🤖 Answer business questions\n\nJust tell me what you need in plain English!`;
        isSuccess = true;
      }
      // Time / date
      else if (lowerRaw.includes("what time") || lowerRaw.includes("what date") || lowerRaw.includes("today's date") || lowerRaw === "time" || lowerRaw === "date") {
        const now = new Date();
        responseText = `🕐 **Current Time**: ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}\n📅 **Today's Date**: ${now.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`;
        isSuccess = true;
      }
      // Thank you
      else if (lowerRaw.includes("thank") || lowerRaw.includes("thanks") || lowerRaw.includes("great") || lowerRaw.includes("awesome") || lowerRaw.includes("perfect")) {
        responseText = `😊 You're welcome! Let me know if there's anything else I can help you with.`;
        isSuccess = true;
      }
      // Recommendation / advice
      else if (lowerRaw.includes("recommend") || lowerRaw.includes("suggest") || lowerRaw.includes("advice") || lowerRaw.includes("what should i")) {
        const lowItems = lowStockList.length;
        responseText = `💡 **Business Recommendations:**\n\n` +
          (lowItems > 0 ? `- ⚠️ **Restock needed**: ${lowStockList.map(p => p.name).join(', ')} are running low.\n` : `- ✅ All stock levels look good.\n`) +
          `- 📊 Today's net profit: **₹${todayProfitSum.toLocaleString('en-IN')}**\n` +
          `- 🗂️ You have **${products.length} products** registered.\n\nKeep monitoring your stock and logging sales daily for accurate reports!`;
        isSuccess = true;
      }
    }

    if (!isSuccess) {
      responseText = `🤖 I'm not sure how to help with that. Try:\n- *"How can you help me?"* — See all capabilities\n- *"Add new product Wheat"* — Add inventory\n- *"I sold 3 rice bags"* — Record a sale\n- *"Show today's profit"* — Financial report`;
    }

    updateAiResponse(responseText);
  };

  const logOut = async () => {
    if (supabase) { try { await supabase.auth.signOut(); } catch (e) { console.warn("Supabase signout failed:", e); } }
    setProfile({ businessName: "", ownerName: "", email: "", phone: "", gst: "", address: "", hours: "9:00 AM - 9:00 PM", subscription: "Enterprise Tier", employees: "0 Staff Members", logo: "👔" });
    setProducts([]);
    loadProducts();
    setInvoices(defaultInvoices);
    setExpenses(defaultExpenses);
    setNotifications(defaultNotifications);
    setChatHistory(defaultChat);
    setActiveLogin(null);
    localStorage.removeItem("agent_ceo_active_login");
    setActiveTab("overview");
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <AppContext.Provider value={{
      theme, setTheme,
      activeTab, setActiveTab,
      activeLogin, logOut,
      authLoading, setAuthLoading,
      profile, setProfile,
      products, setProducts,
      productsLoading,
      loadProducts,
      addProduct,
      updateProduct,
      deleteProduct,
      changeProductQuantity,
      invoices, setInvoices,
      expenses, setExpenses,
      notifications, setNotifications,
      chatHistory, setChatHistory,
      activeCampaigns, setActiveCampaigns,
      stockHistory, setStockHistory,
      runAiCommand,
      upsertProduct,
      recordQuickSale,
      addNotification,
      formatDate
    }}>
      {children}
    </AppContext.Provider>
  );
};
