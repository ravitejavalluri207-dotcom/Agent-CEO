import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { supabase } from '../supabaseClient';
import { Mail, Lock, ArrowRight } from 'lucide-react';

const Auth = () => {
  const { addNotification } = useContext(AppContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setErrorMsg("");

    try {
      if (!supabase) {
        setErrorMsg("Supabase is not configured. Please check environment variables.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      addNotification("Successfully authenticated.", "success");
    } catch (sbError) {
      console.error("Supabase Auth error:", sbError);
      setErrorMsg(sbError.message || "Invalid credentials. Access Denied.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #090d16 0%, #111827 50%, #030712 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      color: '#fff'
    }}>
      {/* Glassmorphic card */}
      <div className="card glass-panel" style={{
        maxWidth: '420px',
        width: '100%',
        padding: '32px 28px',
        borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(17, 24, 39, 0.7)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
      }}>
        {/* Header Logo */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
            color: '#fff', fontSize: '1.8rem', display: 'flex',
            alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px'
          }}>
            👔
          </div>
          <h2 className="font-poppins" style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', margin: 0 }}>
            Welcome to Agent CEO
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>
            Sign in using your assigned owner credentials.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {errorMsg && (
            <div style={{
              color: '#f87171',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '8px',
              padding: '10px',
              fontSize: '0.78rem',
              textAlign: 'center'
            }}>
              {errorMsg}
            </div>
          )}

          <div className="form-group">
            <label style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem' }}>Email Address</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={14} style={{ position: 'absolute', left: '10px', color: 'rgba(255,255,255,0.4)' }} />
              <input 
                type="email" 
                className="form-control" 
                style={{ paddingLeft: '32px', background: 'rgba(255,255,255,0.04)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }} 
                placeholder="ceo@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem' }}>Password</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock size={14} style={{ position: 'absolute', left: '10px', color: 'rgba(255,255,255,0.4)' }} />
              <input 
                type="password" 
                className="form-control" 
                style={{ paddingLeft: '32px', background: 'rgba(255,255,255,0.04)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }} 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-full flex-center gap-2 mt-4"
            disabled={loading}
            style={{ padding: '12px', justifyContent: 'center' }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Operations'} <ArrowRight size={14} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
