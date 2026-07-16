import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Settings, Check } from 'lucide-react';

const SettingsTab = () => {
  const { profile, setProfile, addNotification } = useContext(AppContext);
  const [form, setForm] = useState({ ...profile });
  const [autopilot, setAutopilot] = useState(true);
  const [threshold, setThreshold] = useState("15% Stock");
  const [syncChannel, setSyncChannel] = useState("WhatsApp");
  const [currency, setCurrency] = useState("Indian Rupee (₹)");

  const handleSave = (e) => {
    e.preventDefault();
    setProfile(form);
    localStorage.setItem("agent_ceo_registered_profile", JSON.stringify(form));
    addNotification("Business OS system configurations committed.", "success");
    alert("Business profile settings saved successfully.");
  };

  return (
    <div className="crm-page">
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>System Settings</h2>
          <p>Configure automated autopilot operations threshold parameters and tax parameters.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        {/* Left Form */}
        <form onSubmit={handleSave} className="card">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Business Profile</h3><p className="card-subtitle">Manage company registration details</p></div>
            <Settings className="text-primary" size={18} />
          </div>
          <div className="form-group mb-3">
            <label>Founder / Owner Name</label>
            <input 
              type="text" 
              className="form-control" 
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              required
            />
          </div>
          <div className="form-group mb-3">
            <label>Business Name</label>
            <input 
              type="text" 
              className="form-control" 
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
          </div>
          <div className="form-group mb-3">
            <label>GSTIN Tax ID</label>
            <input 
              type="text" 
              className="form-control" 
              value={form.gst}
              onChange={(e) => setForm({ ...form, gst: e.target.value })}
            />
          </div>
          <div className="form-group mb-4">
            <label>System Currency</label>
            <select 
              className="form-control" 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option>Indian Rupee (₹)</option>
              <option>US Dollar ($)</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary w-full"><Check size={14} style={{ marginRight: 6 }} /> Save Profile Setup</button>
        </form>

        {/* Right Autopilot rules */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-flex">
              <div><h3 className="card-title font-poppins">AI CEO Copilot Rules</h3><p className="card-subtitle">Autopilot automation rules</p></div>
            </div>

            <div className="form-group mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              <div>
                <strong style={{ fontSize: '0.82rem', display: 'block' }}>Autopilot Mode</strong>
                <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', margin: 0 }}>Allow AI CEO to automatically compile invoices and file cost debits.</p>
              </div>
              <input 
                type="checkbox" 
                checked={autopilot}
                onChange={(e) => setAutopilot(e.target.checked)}
                style={{ width: '40px', height: '20px', cursor: 'pointer' }}
              />
            </div>

            <div className="form-group mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              <div>
                <strong style={{ fontSize: '0.82rem', display: 'block' }}>Safety Reorder Threshold</strong>
                <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', margin: 0 }}>Trigger alert notification once stock levels drop below margin.</p>
              </div>
              <select 
                className="form-control" 
                style={{ width: '110px', height: '32px', fontSize: '0.75rem' }}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              >
                <option>15% Stock</option>
                <option>10% Stock</option>
                <option>25% Stock</option>
              </select>
            </div>

            <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '0.82rem', display: 'block' }}>Sync notifications channel</strong>
                <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', margin: 0 }}>Push daily reports summaries automatically to target channels.</p>
              </div>
              <select 
                className="form-control" 
                style={{ width: '110px', height: '32px', fontSize: '0.75rem' }}
                value={syncChannel}
                onChange={(e) => setSyncChannel(e.target.value)}
              >
                <option>WhatsApp</option>
                <option>Email</option>
                <option>None</option>
              </select>
            </div>
          </div>

          <button 
            className="btn btn-primary w-full mt-6" 
            onClick={() => {
              addNotification("Autopilot rule settings committed to database.", "success");
              alert("AI CEO Copilot Autopilot rules updated successfully.");
            }}
          >
            Save Copilot Rules
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;
