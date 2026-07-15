import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Briefcase, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Shield, 
  Users, 
  Check, 
  LogOut 
} from 'lucide-react';

const Profile = () => {
  const { profile, setProfile, logOut, addNotification } = useContext(AppContext);
  const [form, setForm] = useState({ ...profile });

  const handleSave = (e) => {
    e.preventDefault();
    setProfile(form);
    localStorage.setItem("agent_ceo_registered_profile", JSON.stringify(form));
    addNotification("Business Profile records updated.", "success");
  };

  return (
    <div className="crm-page" style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>Business Profile</h2>
          <p>Supervise your subscription tier, company details, tax registration profiles, and operational parameters.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px', alignItems: 'start', marginBottom: '24px' }}>
        
        {/* Left Side Avatar & Sub Card */}
        <div className="card glass-panel" style={{ textAlign: 'center', padding: '24px 16px' }}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '24px',
            background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
            color: '#fff', fontSize: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px'
          }}>
            {profile.logo || "👔"}
          </div>
          <h3 className="font-poppins" style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>{profile.businessName || "My Business"}</h3>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>{profile.subscription || 'Enterprise Tier'}</span>

          <div style={{ borderTop: '1px solid var(--border)', marginTop: '16px', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}><Users size={12} /> <span>{profile.employees || '14 Employees'}</span></div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}><Shield size={12} /> <span>GST Active</span></div>
          </div>

          <button 
            onClick={logOut} 
            className="btn btn-ghost w-full mt-6 flex-center gap-2 text-danger" 
            style={{ border: '1px solid rgba(239,68,68,0.2)', fontSize: '0.75rem' }}
          >
            <LogOut size={12} /> Session Log Out
          </button>
        </div>

        {/* Right Side Form Card */}
        <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 className="font-poppins" style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>General Profile Ledger</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label><Briefcase size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Business Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label><User size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Owner Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label><Phone size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Phone Contact</label>
              <input 
                type="text" 
                className="form-control" 
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label><Mail size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Business Email</label>
              <input 
                type="email" 
                className="form-control" 
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label><Shield size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> GSTIN Registration</label>
              <input 
                type="text" 
                className="form-control" 
                value={form.gst}
                onChange={(e) => setForm({ ...form, gst: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label><Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Business Hours</label>
              <input 
                type="text" 
                className="form-control" 
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label><MapPin size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Registered Address</label>
              <input 
                type="text" 
                className="form-control" 
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="submit" className="btn btn-primary"><Check size={14} style={{ marginRight: 6 }} /> Save Business Profile</button>
          </div>
        </form>

      </div>

    </div>
  );
};

export default Profile;
