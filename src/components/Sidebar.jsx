import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Bot, 
  Package, 
  Receipt, 
  Users, 
  CreditCard, 
  Calendar as CalendarIcon, 
  BarChart2, 
  Megaphone, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  LogOut,
  X 
} from 'lucide-react';

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const { activeTab, setActiveTab, profile, logOut } = useContext(AppContext);
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("agent_ceo_sidebar_collapsed") === "true";
  });

  useEffect(() => {
    localStorage.setItem("agent_ceo_sidebar_collapsed", collapsed);
  }, [collapsed]);

  const menuItems = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "ai-assistant", label: "AI Assistant", icon: Bot, badge: "LIVE" },
    { id: "inventory", label: "Products", icon: Package },
    { id: "sales", label: "Sales", icon: Receipt },
    { id: "finance", label: "Finance", icon: CreditCard },
    { id: "calendar", label: "Calendar", icon: CalendarIcon },
    { id: "reports", label: "Reports", icon: BarChart2 },
    { id: "marketing", label: "Marketing", icon: Megaphone },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${isOpen ? 'active' : ''}`} id="sidebar">
      {/* Mobile close button */}
      <button
        className="sidebar-mobile-close"
        onClick={onClose}
        aria-label="Close sidebar"
        style={{ display: 'none' }}
      >
        <X size={18} />
      </button>

      {/* Brand Logo Header */}
      <div className="sidebar-brand">
        <div className="logo">
          <div className="logo-icon-wrap">
            <span className="logo-emoji">{profile.logo || "👔"}</span>
          </div>
          {!collapsed && (
            <div className="logo-info">
              <h1 className="logo-title">{profile.businessName || "My Business"}</h1>
              <span className="logo-tagline">Business OS</span>
            </div>
          )}
        </div>
      </div>

      {/* Nav Menu Links */}
      <nav className="sidebar-menu">
        {!collapsed && <div className="menu-label">Operations</div>}
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id || 
            (item.id === "overview" && ["reports", "marketing", "settings"].includes(activeTab)); // Sub-tabs fallbacks
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`menu-item ${isActive ? 'active' : ''}`}
              style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer' }}
            >
              <Icon size={18} />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.badge && <span className="badge badge-primary font-pulse">{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      {/* Collapse Toggle Trigger */}
      <button 
        className="sidebar-collapse-btn" 
        onClick={() => setCollapsed(!collapsed)}
        style={{ borderTop: '1px solid var(--border)', cursor: 'pointer' }}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        {!collapsed && <span>Collapse Sidebar</span>}
      </button>

      {/* Sidebar Footer User Info */}
      <div className="sidebar-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            fontWeight: 'bold',
            fontSize: '0.85rem'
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
          {!collapsed && (
            <div className="user-info">
              <span className="user-name" style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem' }}>
                {profile.ownerName || "User"}
              </span>
              <span className="user-role" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Owner & Founder
              </span>
            </div>
          )}
        </div>
        {!collapsed && (
          <button 
            onClick={logOut} 
            className="act-btn" 
            title="Log Out" 
            style={{ border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
