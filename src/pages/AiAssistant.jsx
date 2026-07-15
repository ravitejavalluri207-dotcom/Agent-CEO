import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Bot, 
  Send, 
  Mic, 
  Paperclip, 
  Sparkles, 
  Plus, 
  MessageSquare,
  Clock,
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  Zap,
  Trash2
} from 'lucide-react';

const AiAssistant = () => {
  const { 
    chatHistory, 
    runAiCommand, 
    products, 
    invoices, 
    expenses, 
    setChatHistory,
    profile 
  } = useContext(AppContext);

  const [input, setInput] = useState("");
  const [showVoice, setShowVoice] = useState(false);
  const [voiceText, setVoiceText] = useState("Listening naturally...");
  const messagesEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    runAiCommand(input);
    setInput("");
  };

  const handlePreset = (text) => {
    runAiCommand(text);
  };

  // Simulate Voice input trigger
  const triggerVoiceSimulation = () => {
    setShowVoice(true);
    setVoiceText("Listening naturally... Speak now.");
    
    // Choose a random command to speak
    const speechTemplates = [
      "I sold 3 Basmati Rice bags.",
      "I purchased 10 milk packets.",
      "I spent ₹350 on transport.",
      "I sold 4 Whole Milk Pack."
    ];
    const spoken = speechTemplates[Math.floor(Math.random() * speechTemplates.length)];

    setTimeout(() => {
      setVoiceText(`Recognized speech: "${spoken}"`);
    }, 1800);

    setTimeout(() => {
      setShowVoice(false);
      runAiCommand(spoken);
    }, 3200);
  };

  // Actual voice speech recognition
  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Web Speech API not supported. Falling back to simulation.");
      triggerVoiceSimulation();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN'; // Optimized for English with Indian dialects

      recognition.onstart = () => {
        setShowVoice(true);
        setVoiceText("Listening naturally... Speak now.");
      };

      recognition.onerror = (e) => {
        console.error("Speech Recognition Error:", e.error);
        if (e.error === 'not-allowed') {
          setVoiceText("Microphone access denied. Running simulation...");
        } else {
          setVoiceText(`Speech error: ${e.error}. Running simulation...`);
        }
        setTimeout(() => {
          triggerVoiceSimulation();
        }, 2000);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setVoiceText(`Recognized speech: "${transcript}"`);
        setTimeout(() => {
          setShowVoice(false);
          runAiCommand(transcript);
        }, 1500);
      };

      recognition.start();
    } catch (err) {
      console.error("Speech initiation failed, triggering simulation:", err);
      triggerVoiceSimulation();
    }
  };

  // Quick stats calculations
  const todaySales = invoices.filter(i => i.date === "2026-07-07" && i.status === "Paid").reduce((s, i) => s + i.amount, 0);
  const todayProfit = todaySales - expenses.filter(e => e.date === "2026-07-07").reduce((s, e) => s + e.amount, 0);
  const pendingPayments = invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
  const lowStock = products.filter(p => p.quantity <= p.minStock).length;

  return (
    <div className="ai-assistant-page" style={{ display: 'grid', gridTemplateColumns: '260px 1fr 300px', height: 'calc(100vh - var(--header-height))', overflow: 'hidden' }}>
      
      {/* LEFT PANEL: Chat history and Pinned items */}
      <div style={{ borderRight: '1px solid var(--border)', background: 'var(--card-bg)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <button 
          onClick={() => handlePreset("Show business status summary")}
          className="btn btn-primary w-full flex-center gap-2"
          style={{ padding: '10px' }}
        >
          <Plus size={16} /> New Chat Audit
        </button>

        <div>
          <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '10px' }}>Pinned Chats</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button className="btn btn-ghost text-left w-full flex-center gap-2" style={{ fontSize: '0.78rem', justifyContent: 'flex-start' }}>
              <MessageSquare size={14} className="text-primary" /> Q2 Financial Audits
            </button>
            <button className="btn btn-ghost text-left w-full flex-center gap-2" style={{ fontSize: '0.78rem', justifyContent: 'flex-start' }}>
              <MessageSquare size={14} className="text-orange" /> Safety Stock Reorders
            </button>
          </div>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <button 
            onClick={() => setChatHistory([{ sender: 'ai', text: 'Chat session reset.', time: 'Just now' }])}
            className="btn btn-ghost text-left w-full flex-center gap-2 text-danger" 
            style={{ fontSize: '0.78rem', border: '1px dashed rgba(239,68,68,0.3)' }}
          >
            <Trash2 size={14} /> Clear Cache
          </button>
        </div>
      </div>

      {/* CENTER PANEL: Active Conversational Window */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', background: 'var(--background)' }}>
        
        {/* Chat window messages */}
        <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {chatHistory.map((chat, idx) => (
            <div 
              key={idx} 
              style={{
                display: 'flex',
                justifyContent: chat.sender === 'user' ? 'flex-end' : 'flex-start',
                alignItems: 'flex-start',
                gap: '12px'
              }}
            >
              {chat.sender === 'ai' && (
                <div style={{
                  width: '32px', height: '32px', borderRadius: '10px',
                  background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Bot size={16} />
                </div>
              )}
              <div style={{
                maxWidth: '70%',
                background: chat.sender === 'user' ? 'var(--primary)' : 'var(--card-bg)',
                color: chat.sender === 'user' ? '#fff' : 'var(--text)',
                borderRadius: '16px',
                padding: '12px 18px',
                boxShadow: 'var(--shadow-sm)',
                border: chat.sender === 'ai' ? '1px solid var(--border)' : 'none'
              }}>
                <div 
                  style={{ fontSize: '0.85rem', lineHeight: 1.5, whiteSpace: 'pre-line' }}
                  dangerouslySetInnerHTML={{ __html: chat.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>') }}
                />
                <span style={{ 
                  display: 'block', textAlign: 'right', fontSize: '0.65rem', 
                  color: chat.sender === 'user' ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
                  marginTop: '4px' 
                }}>
                  {chat.time}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Prompt Chips */}
        <div style={{ padding: '0 24px', display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
          <button className="badge badge-primary" onClick={() => handlePreset("Show stock health warning alerts")} style={{ border: 'none', cursor: 'pointer' }}>⚠️ Low Stock Warnings</button>
          <button className="badge badge-success" onClick={() => handlePreset("Show gross revenue totals")} style={{ border: 'none', cursor: 'pointer' }}>📊 Cash Balance Ledger</button>
          <button className="badge badge-warning" onClick={() => handlePreset("sold 1 basmati rice")} style={{ border: 'none', cursor: 'pointer' }}>🛒 Sell Rice bag</button>
          <button className="badge badge-neutral" onClick={() => handlePreset("restock 10 whole milk")} style={{ border: 'none', cursor: 'pointer' }}>🥛 Buy Milk pack</button>
        </div>

        {/* Input Message Form */}
        <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border)', background: 'var(--card-bg)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', alignItems: 'center', background: 'var(--background)', borderRadius: '12px', border: '1px solid var(--border)', padding: '6px 12px' }}>
            <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} title="Attach file">
              <Paperclip size={18} />
            </button>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell Agent CEO: 'I sold 3 basmati rice packs', 'I spent ₹350 on transport'..."
              style={{ flex: 1, border: 'none', background: 'transparent', color: 'var(--text)', outline: 'none', fontSize: '0.83rem' }}
            />
            <button 
              type="button" 
              onClick={startSpeechRecognition}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              title="Speak voice command"
            >
              <Mic size={18} />
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ width: '32px', height: '32px', borderRadius: '8px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT PANEL: Live snapshot dashboard summary */}
      <div style={{ borderLeft: '1px solid var(--border)', background: 'var(--card-bg)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
        
        {/* Radial business index */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '18px' }}>
          <div style={{ position: 'relative', width: '80px', height: '80px', marginBottom: '8px' }}>
            <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
              <circle stroke="var(--border)" strokeWidth="5" fill="transparent" r="32" cx="40" cy="40"/>
              <circle stroke="var(--primary)" strokeWidth="5" fill="transparent" r="32" cx="40" cy="40" strokeDasharray="200" strokeDashoffset="16"/>
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '1.2rem', color: 'var(--text)', fontWeight: 700 }}>92%</div>
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{profile.businessName || "My Business"} Health</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Autopilot Active</span>
        </div>

        {/* Live figures metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Today's Sales</span>
            <strong style={{ color: 'var(--emerald)' }}>₹{todaySales.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Today's Profit</span>
            <strong>₹{todayProfit.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Pending Dues</span>
            <strong style={{ color: '#ef4444' }}>₹{pendingPayments.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Low Stock Items</span>
            <strong style={{ color: '#ef4444' }}>{lowStock} items</strong>
          </div>
        </div>

        {/* AI Quick Tools */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '8px' }}>AI Operations</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button className="btn btn-ghost" onClick={() => handlePreset("Show business status summary")} style={{ fontSize: '0.72rem', padding: '6px' }}>
              <TrendingUp size={12} style={{ marginRight: 4 }} /> Ledger
            </button>
            <button className="btn btn-ghost" onClick={() => handlePreset("Show stock health warning alerts")} style={{ fontSize: '0.72rem', padding: '6px' }}>
              <AlertTriangle size={12} style={{ marginRight: 4 }} /> Alerts
            </button>
          </div>
        </div>
      </div>

      {/* Voice Mode active wave Overlay */}
      {showVoice && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(9, 13, 22, 0.92)',
          zIndex: 1000, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', color: '#fff'
        }}>
          <div style={{
            width: '100px', height: '100px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', marginBottom: '24px', boxShadow: '0 0 40px rgba(37,99,235,0.6)'
          }} className="font-pulse">
            <Mic size={36} />
          </div>
          <h3 className="font-poppins" style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Voice Command Mode</h3>
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', fontStyle: 'italic' }}>{voiceText}</p>
        </div>
      )}

    </div>
  );
};

export default AiAssistant;
