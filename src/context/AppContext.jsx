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
    } catch (e) {
      return null;
    }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_registered_profile");
      return saved ? JSON.parse(saved) : {
        businessName: "",
        ownerName: "",
        email: "",
        phone: "",
        gst: "",
        address: "",
        hours: "9:00 AM - 9:00 PM",
        subscription: "Enterprise Tier",
        employees: "0 Staff Members",
        logo: "👔"
      };
    } catch(e) {
      return { businessName: "", ownerName: "", logo: "👔" };
    }
  });

  // --- Active campaigns list (for marketing broadcasts) ---
  const [activeCampaigns, setActiveCampaigns] = useState([
    { id: 1, name: "Basmati Rice Restock Blast", channel: "WhatsApp", recipients: 280, schedule: "Immediate", status: "Active", preview: "Special wholesale promotion alert!" },
    { id: 2, name: "Q2 Retention Email Coupon", channel: "Corporate Email", recipients: 450, schedule: "Immediate", status: "Active", preview: "Free shipping code inside!" }
  ]);

  // --- Stock History list ---
  const [stockHistory, setStockHistory] = useState([
    { sku: "MLK-WHL-01", name: "Whole Milk Pack (1L)", change: -5, type: "Sale", date: "2026-07-07", ref: "INV-1001" },
    { sku: "RIC-BAS-01", name: "Premium Basmati Rice", change: -100, type: "Sale", date: "2026-07-07", ref: "INV-2026-001" },
    { sku: "MLK-WHL-01", name: "Whole Milk Pack (1L)", change: 10, type: "Restock", date: "2026-07-06", ref: "EXP-003" }
  ]);

  // --- Mock Database Initial States (With barcodes, descriptions, and timestamps) ---
  const defaultProducts = [
    { name: "Rice", sku: "RIC-01", category: "Groceries", cost: 45, price: 60, quantity: 25, minStock: 5, supplier: "Bharat Agrotech", barcode: "890101230109", description: "Standard white rice grain.", status: "In Stock", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "kg" },
    { name: "Whole Milk Pack (1L)", sku: "MLK-WHL-01", category: "Groceries", cost: 40, price: 60, quantity: 20, minStock: 5, supplier: "Krishna Dairy", barcode: "890101230105", description: "Pasteurized whole cream milk pack.", status: "In Stock", image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "packets" },
    { name: "Premium Basmati Rice", sku: "RIC-BAS-01", category: "Groceries", cost: 80, price: 120, quantity: 25, minStock: 5, supplier: "Bharat Agrotech", barcode: "890101230101", description: "Long-grain aromatic rice, raw aged.", status: "In Stock", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "bags" },
    { name: "Ergonomic Mesh Chair", sku: "CHR-ERG-01", category: "Furniture", cost: 1500, price: 2500, quantity: 18, minStock: 3, supplier: "Comfort Seating", barcode: "890101230102", description: "Adjustable backrest mesh chair.", status: "In Stock", image: "https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "units" },
    { name: "4K IPS USB-C Monitor 27\"", sku: "MON-27-IPS", category: "Electronics", cost: 3000, price: 4400, quantity: 12, minStock: 2, supplier: "Nexus Displays", barcode: "890101230103", description: "UltraHD USB-C hub gaming monitor.", status: "In Stock", image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "units" },
    { name: "Pro Ultra Laptop 16\"", sku: "LAP-UL-16", category: "Electronics", cost: 10000, price: 12580, quantity: 8, minStock: 2, supplier: "Zenith Laptops", barcode: "890101230104", description: "Developer workspace ultra notebook.", status: "In Stock", image: "https://images.unsplash.com/photo-1496181130204-7552cc14ac4b?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "units" },
    { name: "Organic Refined Oil (1L)", sku: "OIL-REF-01", category: "Groceries", cost: 90, price: 130, quantity: 4, minStock: 8, supplier: "Bharat Agrotech", barcode: "890101230106", description: "Double filtered organic soyabean oil.", status: "Low Stock", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=150&q=80", createdDate: "2026-07-01", updatedDate: "2026-07-07", unit: "bottles" }
  ];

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
    { sender: "ai", text: "Chief Executive Agent fully loaded. Direct operations active. Try speaking or writing instructions like: *'I sold 3 milk packets'* or *'I purchased 20 rice bags'*.", time: "10:00 AM" }
  ];

  // --- State Initialization with Sync ---
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_state_products");
      return saved ? JSON.parse(saved) : defaultProducts;
    } catch(e) { return defaultProducts; }
  });

  const [invoices, setInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_state_invoices");
      return saved ? JSON.parse(saved) : defaultInvoices;
    } catch(e) { return defaultInvoices; }
  });

  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_state_expenses");
      return saved ? JSON.parse(saved) : defaultExpenses;
    } catch(e) { return defaultExpenses; }
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_state_notifications");
      return saved ? JSON.parse(saved) : defaultNotifications;
    } catch(e) { return defaultNotifications; }
  });

  const [chatHistory, setChatHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("agent_ceo_state_chathistory");
      return saved ? JSON.parse(saved) : defaultChat;
    } catch(e) { return defaultChat; }
  });

  // --- Supabase Sync Engine ---
  const syncToSupabase = async (field, data) => {
    if (!supabase) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) return;

      if (field === 'profile') {
        await supabase.from('profiles').upsert({
          id: user.id,
          business_name: data.businessName,
          owner_name: data.ownerName,
          email: data.email,
          phone: data.phone,
          address: data.address,
          logo: data.logo
        });
      } else if (field === 'products') {
        await supabase.from('products').delete().eq('user_id', user.id);
        if (data.length > 0) {
          const rows = data.map(p => ({
            user_id: user.id,
            name: p.name,
            sku: p.sku,
            category: p.category,
            cost: p.cost,
            price: p.price,
            quantity: p.quantity,
            min_stock: p.minStock,
            supplier: p.supplier,
            barcode: p.barcode,
            description: p.description,
            status: p.status,
            image: p.image,
            unit: p.unit
          }));
          await supabase.from('products').insert(rows);
        }
      } else if (field === 'invoices') {
        await supabase.from('invoices').delete().eq('user_id', user.id);
        if (data.length > 0) {
          const rows = data.map(inv => ({
            id: inv.id,
            user_id: user.id,
            customer: inv.customer,
            company: inv.company,
            date: inv.date,
            due: inv.due,
            item: inv.item,
            qty: inv.qty,
            subtotal: inv.subtotal,
            gst: inv.gst,
            discount: inv.discount,
            amount: inv.amount,
            profit: inv.profit,
            method: inv.method,
            status: inv.status,
            time: inv.time,
            notes: inv.notes
          }));
          await supabase.from('invoices').insert(rows);
        }
      } else if (field === 'expenses') {
        await supabase.from('expenses').delete().eq('user_id', user.id);
        if (data.length > 0) {
          const rows = data.map(exp => ({
            user_id: user.id,
            payee: exp.payee,
            category: exp.category,
            amount: exp.amount,
            date: exp.date,
            ref: exp.ref,
            status: exp.status,
            method: exp.method
          }));
          await supabase.from('expenses').insert(rows);
        }
      }
    } catch (e) {
      console.warn(`Supabase sync skipped for ${field}:`, e.message);
    }
  };

  // Sync auth state & retrieve Supabase documents
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        console.log("Supabase Auth detected user session:", session.user.id);
        const userId = session.user.id;
        const email = session.user.email || "";
        let displayName = session.user.user_metadata?.full_name || session.user.user_metadata?.owner_name || email.split('@')[0] || "User";

        try {
          // Fetch Profile
          const { data: prof, error: profErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
          if (!profErr && prof) {
            setProfile(prev => ({
              ...prev,
              businessName: prof.business_name || prev.businessName || "My Business",
              ownerName: prof.owner_name || prev.ownerName || displayName,
              email: prof.email || prev.email || email,
              phone: prof.phone || prev.phone,
              address: prof.address || prev.address,
              logo: prof.logo || prev.logo
            }));
            if (prof.owner_name) {
              displayName = prof.owner_name;
            }
          } else {
            setProfile(prev => ({
              ...prev,
              ownerName: displayName,
              email: email,
              businessName: session.user.user_metadata?.business_name || prev.businessName || "My Business"
            }));
          }

          // Fetch Products
          const { data: productsData, error: prodErr } = await supabase
            .from('products')
            .select('*')
            .eq('user_id', userId);
          if (!prodErr && productsData && productsData.length > 0) {
            setProducts(productsData.map(p => ({
              name: p.name,
              sku: p.sku,
              category: p.category,
              cost: Number(p.cost),
              price: Number(p.price),
              quantity: p.quantity,
              minStock: p.min_stock,
              supplier: p.supplier,
              barcode: p.barcode,
              description: p.description,
              status: p.status,
              image: p.image,
              unit: p.unit
            })));
          }

          // Fetch Invoices
          const { data: invoicesData, error: invErr } = await supabase
            .from('invoices')
            .select('*')
            .eq('user_id', userId);
          if (!invErr && invoicesData && invoicesData.length > 0) {
            setInvoices(invoicesData.map(inv => ({
              id: inv.id,
              customer: inv.customer,
              company: inv.company,
              date: inv.date,
              due: inv.due,
              item: inv.item,
              qty: inv.qty,
              subtotal: Number(inv.subtotal),
              gst: Number(inv.gst),
              discount: Number(inv.discount),
              amount: Number(inv.amount),
              profit: Number(inv.profit),
              method: inv.method,
              status: inv.status,
              time: inv.time,
              notes: inv.notes
            })));
          }

          // Fetch Expenses
          const { data: expensesData, error: expErr } = await supabase
            .from('expenses')
            .select('*')
            .eq('user_id', userId);
          if (!expErr && expensesData && expensesData.length > 0) {
            setExpenses(expensesData.map(exp => ({
              payee: exp.payee,
              category: exp.category,
              amount: Number(exp.amount),
              date: exp.date,
              ref: exp.ref,
              status: exp.status,
              method: exp.method
            })));
          }
        } catch (err) {
          console.warn("Supabase download warning:", err.message);
        }

        const newLogin = { email, name: displayName, timestamp: Date.now() };
        setActiveLogin(newLogin);
        localStorage.setItem("agent_ceo_active_login", JSON.stringify(newLogin));
      } else {
        setActiveLogin(null);
        localStorage.removeItem("agent_ceo_active_login");
      }
      setAuthLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // --- LocalStorage + Supabase Sync Hooks ---
  useEffect(() => { localStorage.setItem("agent_ceo_theme", theme); }, [theme]);
  
  useEffect(() => { 
    localStorage.setItem("agent_ceo_state_products", JSON.stringify(products)); 
    syncToSupabase('products', products);
  }, [products]);

  useEffect(() => { 
    localStorage.setItem("agent_ceo_state_invoices", JSON.stringify(invoices)); 
    syncToSupabase('invoices', invoices);
  }, [invoices]);

  useEffect(() => { 
    localStorage.setItem("agent_ceo_state_expenses", JSON.stringify(expenses)); 
    syncToSupabase('expenses', expenses);
  }, [expenses]);

  useEffect(() => { 
    localStorage.setItem("agent_ceo_state_notifications", JSON.stringify(notifications)); 
  }, [notifications]);

  useEffect(() => { 
    localStorage.setItem("agent_ceo_state_chathistory", JSON.stringify(chatHistory)); 
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem("agent_ceo_registered_profile", JSON.stringify(profile));
    syncToSupabase('profile', profile);
  }, [profile]);

  useEffect(() => {
    // stockHistory not mapped to a table in schema yet, falls back to local storage sync
  }, [stockHistory]);

  const triggerConfetti = () => {
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });
  };

  const addNotification = (text, type = "info") => {
    setNotifications(prev => [
      { id: Date.now(), text, type, time: "Just now" },
      ...prev
    ]);
  };

  // --- Quick Sale state modifier ---
  const recordQuickSale = (customer, sku, qty, method, priceOverride = null, discount = 0, taxRate = 18, notes = "") => {
    const prodIndex = products.findIndex(p => p.sku === sku);
    if (prodIndex === -1) return false;
    const prod = products[prodIndex];
    if (prod.quantity < qty) return false;

    const finalQty = prod.quantity - qty;
    
    // Deduct stock
    setProducts(prev => {
      const updated = [...prev];
      updated[prodIndex] = {
        ...prod,
        quantity: finalQty,
        status: finalQty === 0 ? "Out of Stock" : (finalQty <= prod.minStock ? "Low Stock" : "In Stock"),
        updatedDate: new Date().toISOString().substring(0, 10)
      };
      return updated;
    });

    // Record stock history movement
    setStockHistory(prev => [
      { sku: prod.sku, name: prod.name, change: -qty, type: "Sale", date: new Date().toISOString().substring(0,10), ref: `INV-${String(invoices.length + 1001)}` },
      ...prev
    ]);

    const newId = `INV-${String(invoices.length + 1001)}`;
    const sellPrice = priceOverride !== null ? Number(priceOverride) : prod.price;
    const subtotal = (sellPrice * qty) - discount;
    const gstAmt = Math.round(subtotal * (taxRate / 100));
    const amount = subtotal + gstAmt;
    const profit = ((sellPrice - prod.cost) * qty) - discount;
    const today = new Date().toISOString().substring(0, 10);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newInv = {
      id: newId,
      customer: customer || "Walk-in Buyer",
      company: "Direct OS Sale",
      date: today,
      due: today,
      item: prod.name,
      qty: qty,
      subtotal: subtotal,
      gst: gstAmt,
      discount: discount,
      amount: amount,
      profit: profit,
      method: method || "UPI",
      status: "Paid",
      time: timeStr,
      notes: notes
    };

    setInvoices(prev => [newInv, ...prev]);
    addNotification(`Quick Sale generated: ${newId} (${prod.name} x${qty}).`, "success");
    if (finalQty <= prod.minStock) {
      addNotification(`${prod.name} stock warning (${finalQty} left).`, "warning");
    }

    triggerConfetti();
    return true;
  };

  // --- Autonomous NLP Command Action Parser ---
  const runAiCommand = async (text) => {
    const raw = text.trim();
    if (!raw) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatHistory(prev => [...prev, { sender: "user", text: raw, time: timeStr }]);

    const grokKey = import.meta.env.VITE_GROK_API_KEY;

    // Add loading indicator message
    setChatHistory(prev => [...prev, { sender: "ai", text: "Thinking...", time: timeStr, isLoading: true }]);

    // Helper to update or replace the temporary loading message
    const updateAiResponse = (content) => {
      setChatHistory(prev => {
        const next = [...prev];
        const lastIdx = next.findIndex(m => m.sender === 'ai' && m.isLoading);
        if (lastIdx !== -1) {
          next[lastIdx] = { sender: 'ai', text: content, time: timeStr };
        } else {
          next.push({ sender: 'ai', text: content, time: timeStr });
        }
        return next;
      });
    };

    if (grokKey && grokKey !== "your-grok-api-key" && grokKey.trim() !== "") {
      try {
        const productContext = products.map(p => `Name: "${p.name}", SKU: "${p.sku}", Price: ₹${p.price}, Cost: ₹${p.cost}, Stock: ${p.quantity} units, Supplier: "${p.supplier}"`).join('\n');

        const systemPrompt = `You are the Agent CEO Co-pilot, an intelligent business orchestrator.
Analyze the user's natural language business command and identify their operations.
Available products catalog:
${productContext}

You must return a raw JSON object and nothing else. Do not wrap it in markdown block text (like \`\`\`json). The JSON structure should be:
{
  "action": "sale" | "restock" | "expense" | "query" | "general",
  "sku": "matching SKU here if action is sale or restock, otherwise null",
  "qty": 3,
  "payee": "vendor/store name if action is expense or restock, otherwise null",
  "amount": 200,
  "category": "Rent" | "Marketing" | "Software" | "Electricity" | "Transport" | "Supplier Purchases" or other category for expense, otherwise null",
  "response": "A direct, short, professional 1-2 sentence response explaining what you did."
}

Rules:
1. For sale: deduct stock. Map SKU.
2. For restock: add stock. Map SKU.
3. For expense: store operational cost, vendor, amount.
4. For query: check stock or financials.
5. If the product is not in list but mentioned, try your best to map it.`;

        const apiResponse = await fetch("https://api.x.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${grokKey}`
          },
          body: JSON.stringify({
            model: "grok-beta",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: raw }
            ],
            temperature: 0.1
          })
        });

        if (!apiResponse.ok) {
          throw new Error(`Grok API error: ${apiResponse.status}`);
        }

        const resData = await apiResponse.json();
        let responseText = resData.choices[0].message.content.trim();
        
        // Strip markdown if model outputs it
        if (responseText.startsWith("```")) {
          responseText = responseText.replace(/```json|```/g, "").trim();
        }
        
        const parsed = JSON.parse(responseText);
        let actionTriggered = false;

        if (parsed.action === 'sale' && parsed.sku) {
          const success = recordQuickSale(
            "AI Assistant Agent",
            parsed.sku,
            parsed.qty || 1,
            "UPI"
          );
          if (success) {
            updateAiResponse(parsed.response || `Logged sale of ${parsed.qty} units.`);
            actionTriggered = true;
          } else {
            updateAiResponse(`⚠️ Stock inventory was insufficient for this sale.`);
            actionTriggered = true;
          }
        } else if (parsed.action === 'restock' && parsed.sku) {
          const prodIndex = products.findIndex(p => p.sku === parsed.sku);
          if (prodIndex > -1) {
            const prod = products[prodIndex];
            const finalQty = prod.quantity + (parsed.qty || 1);
            setProducts(prev => {
              const updated = [...prev];
              updated[prodIndex] = {
                ...prod,
                quantity: finalQty,
                status: "In Stock",
                updatedDate: new Date().toISOString().substring(0, 10)
              };
              return updated;
            });
            setStockHistory(prev => [
              { sku: prod.sku, name: prod.name, change: (parsed.qty || 1), type: "Restock", date: new Date().toISOString().substring(0,10), ref: `EXP-${expenses.length + 1}` },
              ...prev
            ]);
            const costAmt = (parsed.amount || prod.cost) * (parsed.qty || 1);
            setExpenses(prev => [{
              payee: parsed.payee || prod.supplier || "Supplier",
              category: "Inventory Purchases",
              amount: costAmt,
              date: new Date().toISOString().substring(0,10),
              ref: `EXP-${String(expenses.length + 1).padStart(3, '0')}`,
              status: "Paid",
              type: "Expense",
              method: "UPI"
            }, ...prev]);
            addNotification("Supplier purchase saved.", "info");
            updateAiResponse(parsed.response || `Restocked ${parsed.qty} units of ${prod.name}.`);
            triggerConfetti();
            actionTriggered = true;
          }
        } else if (parsed.action === 'expense' && parsed.amount) {
          const refCode = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;
          setExpenses(prev => [{
            payee: parsed.payee || "Miscellaneous",
            category: parsed.category || "Software",
            amount: parsed.amount,
            date: new Date().toISOString().substring(0,10),
            ref: refCode,
            status: "Paid",
            type: "Expense",
            method: "UPI"
          }, ...prev]);
          addNotification(`Logged expense ${refCode} of ₹${parsed.amount}.`, "info");
          updateAiResponse(parsed.response || `Logged expense: ₹${parsed.amount} code ${refCode} paid to ${parsed.payee || 'vendor'}.`);
          triggerConfetti();
          actionTriggered = true;
        } else if (parsed.action === 'query' && parsed.sku) {
          const prod = products.find(p => p.sku === parsed.sku);
          if (prod) {
            updateAiResponse(`**${prod.name}**\nStock level: **${prod.quantity} ${prod.unit || 'units'}**\nPrice: **₹${prod.price}**\nSupplier: **${prod.supplier}**`);
            actionTriggered = true;
          }
        }

        if (!actionTriggered) {
          updateAiResponse(parsed.response || `Query recognized: "${raw}". Action executed.`);
        }
        return;
      } catch (err) {
        console.warn("Grok processing error, falling back to local patterns:", err);
      }
    }

    // --- Fallback Regex Parser ---
    let responseText = "";
    let isSuccess = false;
    const lowerRaw = raw.toLowerCase();

    // 1. Verbatim Stock Query: "Show current stock of rice."
    if (lowerRaw.includes("show current stock of") || lowerRaw.includes("status of rice") || lowerRaw.includes("stock of rice")) {
      const prod = products.find(p => p.name.toLowerCase() === "rice");
      if (prod) {
        responseText = `**Rice**\n\nCurrent Stock: **${prod.quantity} kg**\nBuying Price: **₹${prod.cost}**\nSelling Price: **₹${prod.price}**\nStatus: **Healthy**`;
        isSuccess = true;
      }
    }

    // 2. Verbatim "add 1 kg Rice to today's sales" / "I sold 1 kg rice."
    if (!isSuccess && (lowerRaw.includes("add 1 kg rice to today's sales") || lowerRaw.includes("i sold 1 kg rice"))) {
      const prodIndex = products.findIndex(p => p.name.toLowerCase() === "rice");
      if (prodIndex > -1) {
        const prod = products[prodIndex];
        if (prod.quantity >= 1) {
          const finalQty = prod.quantity - 1;
          setProducts(prev => {
            const updated = [...prev];
            updated[prodIndex] = {
              ...prod,
              quantity: finalQty,
              status: finalQty === 0 ? "Out of Stock" : (finalQty <= prod.minStock ? "Low Stock" : "In Stock"),
              updatedDate: new Date().toISOString().substring(0, 10)
            };
            return updated;
          });

          // Stock movement
          setStockHistory(prev => [
            { sku: prod.sku, name: prod.name, change: -1, type: "Sale", date: new Date().toISOString().substring(0,10), ref: `INV-${invoices.length + 1001}` },
            ...prev
          ]);

          const newId = `INV-${invoices.length + 1001}`;
          const subtotal = prod.price;
          const gstAmt = Math.round(subtotal * 0.18);
          const amount = subtotal + gstAmt;
          const profit = prod.price - prod.cost;

          setInvoices(prev => [{
            id: newId,
            customer: "Walk-in Retailer",
            company: "AI Auto-generated",
            date: "2026-07-07",
            due: "2026-07-07",
            item: "Rice",
            qty: 1,
            subtotal: subtotal,
            gst: gstAmt,
            discount: 0,
            amount: amount,
            profit: profit,
            method: "UPI",
            status: "Paid",
            time: timeStr
          }, ...prev]);

          addNotification("Sale recorded successfully.", "success");
          
          if (lowerRaw.includes("add 1 kg rice")) {
            responseText = `Done.\n1 kg Rice sold successfully.\nCurrent Stock: **${finalQty} kg**\nRevenue Added: **₹${prod.price}**\nProfit Added: **₹${profit}**`;
          } else {
            responseText = `Sale recorded successfully. Rice remaining:\n**${finalQty} kg**.`;
          }
          isSuccess = true;
          triggerConfetti();
        } else {
          responseText = `⚠️ **Insufficient stock** for Rice. Stock is empty.`;
        }
      }
    }

    // 3. Verbatim Sale match: "I sold 3 milk packets"
    const saleRegex = /(?:sold|sell|sale)\s+(\d+)\s+([\w\s\"\'\d\.\-]+)/i;
    const saleMatch = raw.match(saleRegex);

    if (!isSuccess && saleMatch) {
      const qty = parseInt(saleMatch[1]);
      const prodSearchName = buyClean(saleMatch[2]);

      const prodIndex = products.findIndex(p => p.name.toLowerCase().includes(prodSearchName) || p.sku.toLowerCase() === prodSearchName);
      if (prodIndex > -1) {
        const prod = products[prodIndex];
        if (prod.quantity >= qty) {
          const finalQty = prod.quantity - qty;

          setProducts(prev => {
            const updated = [...prev];
            updated[prodIndex] = {
              ...prod,
              quantity: finalQty,
              status: finalQty === 0 ? "Out of Stock" : (finalQty <= prod.minStock ? "Low Stock" : "In Stock"),
              updatedDate: new Date().toISOString().substring(0, 10)
            };
            return updated;
          });

          // Stock movement
          setStockHistory(prev => [
            { sku: prod.sku, name: prod.name, change: -qty, type: "Sale", date: new Date().toISOString().substring(0,10), ref: `INV-${invoices.length + 1001}` },
            ...prev
          ]);

          const newId = `INV-${invoices.length + 1001}`;
          const subtotal = prod.price * qty;
          const gstAmt = Math.round(subtotal * 0.18);
          const amount = subtotal + gstAmt;
          const profit = (prod.price - prod.cost) * qty;

          setInvoices(prev => [{
            id: newId,
            customer: "Walk-in Retailer",
            company: "AI Auto-generated",
            date: "2026-07-07",
            due: "2026-07-07",
            item: prod.name,
            qty: qty,
            subtotal: subtotal,
            gst: gstAmt,
            discount: 0,
            amount: amount,
            profit: profit,
            method: "UPI",
            status: "Paid",
            time: timeStr
          }, ...prev]);

          addNotification("Sale recorded successfully.", "success");
          const noun = prod.name.includes("Milk") ? "packets" : "units";
          responseText = `Sale recorded successfully. ${prod.name.includes("Milk") ? "Milk" : prod.name} stock updated.\nRemaining quantity:\n**${finalQty} ${noun}**.`;
          isSuccess = true;
          triggerConfetti();
        } else {
          responseText = `⚠️ **Insufficient stock** for **${prod.name}**. Only ${prod.quantity} remain.`;
        }
      }
    }

    // 4. Verbatim Purchase Intent: "I purchased 20 milk packets."
    const buyRegex = /(?:purchased|bought|reordered|restock|add)\s+(\d+)\s+([\w\s\"\'\d\.\-]+)/i;
    const buyMatch = raw.match(buyRegex);

    if (!isSuccess && buyMatch) {
      const qty = parseInt(buyMatch[1]);
      const prodSearchName = buyClean(buyMatch[2]);

      const prodIndex = products.findIndex(p => p.name.toLowerCase().includes(prodSearchName) || p.sku.toLowerCase() === prodSearchName);
      if (prodIndex > -1) {
        const prod = products[prodIndex];
        const finalQty = prod.quantity + qty;

        setProducts(prev => {
          const updated = [...prev];
          updated[prodIndex] = {
            ...prod,
            quantity: finalQty,
            status: "In Stock",
            updatedDate: new Date().toISOString().substring(0, 10)
          };
          return updated;
        });

        // Stock movement
        setStockHistory(prev => [
          { sku: prod.sku, name: prod.name, change: qty, type: "Restock", date: new Date().toISOString().substring(0,10), ref: `EXP-${expenses.length + 1}` },
          ...prev
        ]);

        const costAmt = prod.cost * qty;
        const refCode = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;

        setExpenses(prev => [{
          payee: prod.supplier || "Krishna Dairy",
          category: "Inventory Purchases",
          amount: costAmt,
          date: "2026-07-07",
          ref: refCode,
          status: "Paid",
          type: "Expense",
          method: "UPI"
        }, ...prev]);

        addNotification("Supplier purchase saved.", "info");
        responseText = `✓ **Purchase Logged**. Restocked **+${qty} units** to **${prod.name}**.\n\n- **Current Stock**: ${finalQty} units.\n- **Ledger Expense**: \`${refCode}\` filed for ₹${costAmt.toLocaleString('en-IN')}.\n- **Supplier**: ${prod.supplier || 'N/A'}`;
        isSuccess = true;
        triggerConfetti();
      }
    }

    // 5. General Expense
    const expRegex = /(?:spent|spent|paid|spent|cost)\s+(?:₹|rs\.?\s*)?(\d+)\s+(?:on|for)\s+([\w\s\-]+)/i;
    const expMatch = raw.match(expRegex);

    if (!isSuccess && expMatch) {
      const amt = parseInt(expMatch[1]);
      const purpose = expMatch[2].trim();
      const refCode = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;

      setExpenses(prev => [{
        payee: purpose,
        category: "Software",
        amount: amt,
        date: "2026-07-07",
        ref: refCode,
        status: "Paid",
        type: "Expense",
        method: "UPI"
      }, ...prev]);

      addNotification(`Logged expense ${refCode} of ₹${amt} on ${purpose}.`, "info");
      responseText = `✓ **Expense Filed**. Filed ledger debit **₹${amt.toLocaleString('en-IN')}**.\n- **Reference**: \`${refCode}\` on ${purpose}.`;
      isSuccess = true;
      triggerConfetti();
    }

    if (!isSuccess) {
      responseText = `🤖 **Agent CEO Co-Pilot**: parsed query. Type e.g.:\n- *"sold 1 kg rice"* or *"add 1 kg Rice to today's sales"*\n- *"I purchased 20 milk packets"*\n- *"Show current stock of rice"*`;
    }

    updateAiResponse(responseText);
  };

  const buyClean = (str) => {
    return str.toLowerCase()
      .replace(/packets|packs|bags|units|items/g, '')
      .replace(/pack|bag/g, '')
      .trim();
  };

  const logOut = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn("Supabase signout failed:", e);
      }
    }
    setProfile({
      businessName: "",
      ownerName: "",
      email: "",
      phone: "",
      gst: "",
      address: "",
      hours: "9:00 AM - 9:00 PM",
      subscription: "Enterprise Tier",
      employees: "0 Staff Members",
      logo: "👔"
    });
    setProducts(defaultProducts);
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
      invoices, setInvoices,
      expenses, setExpenses,
      notifications, setNotifications,
      chatHistory, setChatHistory,
      activeCampaigns, setActiveCampaigns,
      stockHistory, setStockHistory,
      runAiCommand,
      recordQuickSale,
      addNotification,
      formatDate
    }}>
      {children}
    </AppContext.Provider>
  );
};
