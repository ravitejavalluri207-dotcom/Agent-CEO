import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { supabase } from '../supabaseClient';
import { Bot, Mail, Lock, User, Briefcase, ArrowRight } from 'lucide-react';

const Auth = () => {
  const { addNotification } = useContext(AppContext);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [biz, setBiz] = useState("");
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

      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        addNotification("Supabase login authenticated successfully.", "success");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              owner_name: name,
              business_name: biz
            }
          }
        });
        if (error) throw error;
        
        if (data?.user) {
          try {
            await supabase.from('profiles').upsert({
              id: data.user.id,
              business_name: biz,
              owner_name: name,
              email: email
            });
          } catch (dbErr) {
            console.warn("Could not sync profile to Supabase database:", dbErr);
          }

          if (!data.session) {
            addNotification("Verification email sent! Please check your inbox.", "info");
            setErrorMsg("Verification email sent. Please check your inbox to confirm your email.");
            setLoading(false);
            return;
          }
        }
        addNotification("Supabase profile created successfully.", "success");
      }
    } catch (sbError) {
      console.error("Supabase Auth error:", sbError);
      setErrorMsg(sbError.message || "An authentication error occurred.");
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
            {isLogin ? 'Welcome back to Agent CEO' : 'Create Business OS Account'}
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>
            {isLogin ? 'Sign in to access your business co-pilot ledger.' : 'Register owner details to spin up custom OS databases.'}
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
          {!isLogin && (
            <>
              <div className="form-group">
                <label style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem' }}>Founder / Owner Name</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={14} style={{ position: 'absolute', left: '10px', color: 'rgba(255,255,255,0.4)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ paddingLeft: '32px', background: 'rgba(255,255,255,0.04)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }} 
                    placeholder="Ravi Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem' }}>Business Entity Name</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Briefcase size={14} style={{ position: 'absolute', left: '10px', color: 'rgba(255,255,255,0.4)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ paddingLeft: '32px', background: 'rgba(255,255,255,0.04)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }} 
                    placeholder="My Business"
                    value={biz}
                    onChange={(e) => setBiz(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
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
            {loading ? 'Processing...' : (isLogin ? 'Sign In to Operations' : 'Confirm Registration')} <ArrowRight size={14} />
          </button>
        </form>

        {/* Footer switch link */}
        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.78rem' }}>
          <button 
            onClick={() => setIsLogin(!isLogin)}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
