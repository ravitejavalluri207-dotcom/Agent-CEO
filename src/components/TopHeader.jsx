import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Search, Bell, Sun, Moon, Info, AlertTriangle, CheckCircle } from 'lucide-react';

const TopHeader = () => {
  const { theme, setTheme, notifications, setNotifications, profile, setActiveTab, setChatHistory, runAiCommand } = useContext(AppContext);
  const [showNotif, setShowNotif] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const clearNotifs = () => {
    setNotifications([]);
    setShowNotif(false);
  };

  const getNotifIcon = (type) => {
    if (type === 'warning') return <AlertTriangle size={14} className="text-orange" />;
    if (type === 'urgent') return <AlertTriangle size={14} className="text-danger" />;
    if (type === 'success') return <CheckCircle size={14} className="text-emerald" />;
    return <Info size={14} className="text-primary" />;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const query = searchQuery;
    setSearchQuery("");
    setActiveTab("ai-assistant");
    
    // Add user message to chat history
    const userMsg = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };
    setChatHistory(prev => [...prev, userMsg]);
    
    // Run AI command handler
    runAiCommand(query);
  };

  return (
    <header className="top-header" style={{ position: 'relative', zIndex: 60 }}>
      {/* Search Input bar */}
      <div className="header-left">
        <form onSubmit={handleSearchSubmit} className="header-search-wrap">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search invoices, customers, inventory or say a command..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      {/* Actions and Notif Panel */}
      <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div className="business-selector-wrap">
          <select className="business-select">
            <option>{profile.businessName || "My Business"}</option>
            <option>Sandbox Environment</option>
            <option>Corporate Channels</option>
          </select>
        </div>

        {/* Theme toggler */}
        <button className="theme-toggle-header-btn" onClick={toggleTheme} title="Switch theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Icon and dropdown */}
        <div style={{ position: 'relative' }}>
          <button 
            className="icon-notification-btn" 
            onClick={() => setShowNotif(!showNotif)}
            title="Notifications alerts"
          >
            <Bell size={18} />
            {notifications.length > 0 && <span className="notif-badge"></span>}
          </button>

          {showNotif && (
            <div style={{
              position: 'absolute',
              top: '45px',
              right: '0',
              width: '320px',
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              boxShadow: 'var(--shadow-lg)',
              padding: '12px 16px',
              zIndex: 100
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Business Notifications</span>
                {notifications.length > 0 && (
                  <button 
                    onClick={clearNotifs}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', display: 'block', padding: '20px 0' }}>
                    No pending notifications.
                  </span>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      style={{ 
                        display: 'flex', 
                        gap: '8px', 
                        alignItems: 'flex-start', 
                        padding: '8px 10px', 
                        borderRadius: '8px', 
                        background: 'var(--background)',
                        border: '1px solid var(--border)'
                      }}
                    >
                      <div style={{ marginTop: '2px' }}>{getNotifIcon(n.type)}</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '0.78rem', margin: 0, color: 'var(--text)', lineHeight: 1.35 }}>{n.text}</p>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>{n.time}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User avatar circle */}
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--emerald), var(--primary))',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          fontSize: '0.8rem'
        }}>
          {(() => {
            const name = profile.ownerName || "";
            const parts = name.trim().split(/\s+/);
            if (parts.length >= 2 && parts[0][0] && parts[parts.length - 1][0]) {
              return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
            }
            return name.substring(0, 2).toUpperCase() || "US";
          })()}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
