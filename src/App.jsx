import React, { useContext, useEffect, useState } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import Auth from './components/Auth';

// Pages
import Dashboard from './pages/Dashboard';
import AiAssistant from './pages/AiAssistant';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Finance from './pages/Finance';
import Calendar from './pages/Calendar';
import Profile from './pages/Profile';

// Tabs
import ReportsTab from './tabs/ReportsTab';
import MarketingTab from './tabs/MarketingTab';
import SettingsTab from './tabs/SettingsTab';

// Lucide icon
import { 
  Sparkles, Menu, X, 
  LayoutDashboard, Bot, Package, Receipt, CreditCard, 
  BarChart2, Sun, Moon, Calendar as CalendarIcon
} from 'lucide-react';

// Mobile top nav bar component
const MobileNavBar = ({ onMenuOpen, profile, theme, setTheme }) => {
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <div className="mobile-nav-bar">
      <button className="mobile-menu-toggle" onClick={onMenuOpen} aria-label="Open menu" id="mobileMenuBtn">
        <Menu size={22} />
      </button>

      <div className="mobile-logo">
        <span style={{ fontSize: '1.3rem' }}>{profile.logo || '👔'}</span>
        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>
          {profile.businessName || 'Agent CEO'}
        </span>
      </div>

      <button className="mobile-menu-toggle" onClick={toggleTheme} aria-label="Toggle theme" id="mobileThemeBtn">
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </div>
  );
};

// Mobile bottom navigation bar for quick access
const MobileBottomNav = ({ activeTab, setActiveTab }) => {
  const bottomTabs = [
    { id: 'overview',      label: 'Home',      icon: LayoutDashboard },
    { id: 'ai-assistant',  label: 'AI',        icon: Bot },
    { id: 'inventory',     label: 'Products',  icon: Package },
    { id: 'sales',         label: 'Sales',     icon: Receipt },
    { id: 'calendar',      label: 'Calendar',  icon: CalendarIcon },
  ];

  return (
    <nav className="mobile-bottom-nav" id="mobileBottomNav">
      {bottomTabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`mobile-bottom-tab ${isActive ? 'active' : ''}`}
            id={`mobileTab-${tab.id}`}
          >
            <Icon size={20} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

const MainAppLayout = () => {
  const { activeLogin, activeTab, setActiveTab, theme, setTheme, profile, authLoading } = useContext(AppContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initialize data-theme in documentElement on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Close sidebar on tab change (mobile UX)
  useEffect(() => {
    setSidebarOpen(false);
  }, [activeTab]);

  // Initialization Loading Guard
  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #090d16 0%, #111827 50%, #030712 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontFamily: 'sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="font-pulse" style={{ fontSize: '2.5rem', marginBottom: '16px' }}>👔</div>
          <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)' }}>Initializing Business OS...</div>
        </div>
      </div>
    );
  }

  // Auth Guard
  if (!activeLogin) {
    return <Auth />;
  }

  // Active view router
  const renderActiveView = () => {
    switch (activeTab) {
      case "overview":    return <Dashboard />;
      case "ai-assistant": return <AiAssistant />;
      case "inventory":   return <Inventory />;
      case "sales":       return <Sales />;
      case "finance":     return <Finance />;
      case "calendar":    return <Calendar />;
      case "profile":     return <Profile />;
      case "reports":     return <ReportsTab />;
      case "marketing":   return <MarketingTab />;
      case "settings":    return <SettingsTab />;
      default:            return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      {/* Mobile top nav bar (hidden on desktop) */}
      <MobileNavBar 
        onMenuOpen={() => setSidebarOpen(true)} 
        profile={profile}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Sidebar overlay backdrop (mobile) */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content viewport */}
      <div className="main-wrapper" id="mainWrapper">
        <TopHeader />
        <main style={{ flex: 1, paddingBottom: '80px', overflowY: 'auto' }}>
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile bottom navigation (hidden on desktop) */}
      <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Floating AI assistant shortcut bubble (desktop only or when not on AI tab) */}
      {activeTab !== 'ai-assistant' && (
        <button 
          onClick={() => setActiveTab("ai-assistant")}
          className="fab-ai font-pulse" 
          title="Command Agent CEO"
          id="fabAiBtn"
          style={{
            position: 'fixed',
            bottom: '84px',  // above bottom nav on mobile
            right: '24px',
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
            color: '#fff',
            border: 'none',
            boxShadow: '0 8px 30px rgba(37,99,235,0.4)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999
          }}
        >
          <Sparkles size={20} />
        </button>
      )}
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <MainAppLayout />
    </AppProvider>
  );
};

export default App;
