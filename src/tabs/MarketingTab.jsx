import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Megaphone, Sparkles, Send, CheckCircle } from 'lucide-react';

const MarketingTab = () => {
  const { activeCampaigns, setActiveCampaigns, addNotification, profile } = useContext(AppContext);
  const [subject, setSubject] = useState("Promote 10% discount on Basmati Rice for local wholesale retail shops");
  const [channel, setChannel] = useState("whatsapp");
  const [output, setOutput] = useState("🌾 *Special Promotion!* 🌾\nWe are highlighting: *Promote 10% discount on Basmati Rice for local wholesale retail shops*!\n\n📞 Secure your order today. Reply to lock in high wholesale margins.\n_Automated via Agent CEO AI_");
  const [typing, setTyping] = useState(false);

  // --- Broadcast Modal State ---
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleGenerate = () => {
    setTyping(true);
    setOutput("AI Copywriter is thinking...");

    setTimeout(() => {
      setTyping(false);
      let pitch = "";
      const owner = profile.ownerName || "Owner";
      const bizName = profile.businessName || "My Business";

      if (channel === "whatsapp") {
        pitch = `🌾 *Special Promotion!* 🌾\nWe are highlighting: *${subject}*!\n\n📞 Secure your order today. Reply to lock in high wholesale margins.\n_Automated via Agent CEO AI_`;
      } else if (channel === "email") {
        pitch = `Subject: Restock Opportunity: ${subject}\n\nDear Partner,\n\nWe would like to share the following campaign opportunity with you:\n\n👉 *${subject}*\n\nRestock before weekend demand peaks to maintain baseline pricing.\n\nBest Regards,\n${owner}\nOwner, ${bizName}`;
      } else {
        pitch = `🚀 Expand retail margins! 🌾 ${subject} at ${bizName}. Procure safely prior to price fluctuations. #Wholesale #AgentCEO`;
      }
      setOutput(pitch);
      addNotification("AI Marketing Pitch generated successfully.", "success");
    }, 1200);
  };

  const handleOpenConfirm = () => {
    setShowConfirmModal(true);
  };

  const handleBroadcastNow = () => {
    const nextId = activeCampaigns.length + 1;
    const channelLabel = channel === "whatsapp" ? "WhatsApp" : (channel === "email" ? "Corporate Email" : "Meta Ads");
    const newCamp = {
      id: nextId,
      name: subject.substring(0, 30) + (subject.length > 30 ? "..." : ""),
      channel: channelLabel,
      recipients: channel === "whatsapp" ? 280 : (channel === "email" ? 450 : 1200),
      schedule: "Immediate",
      status: "Active",
      preview: output
    };

    setActiveCampaigns(prev => [newCamp, ...prev]);
    setShowConfirmModal(false);
    addNotification("Campaign queued successfully.", "success");
  };

  return (
    <div className="crm-page">
      <div className="page-header">
        <div className="page-header-left">
          <h2 className="font-poppins" style={{ fontSize: '1.8rem' }}>AI Marketing Studio</h2>
          <p>Compose targeted advertising pitches, WhatsApp broadcasts, and retargeting newsletters.</p>
        </div>
      </div>

      <div className="grid-2-col mb-6">
        {/* Input Copywriter panel */}
        <div className="card">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">AI Content Copywriter</h3><p className="card-subtitle">Generate high-converting marketing campaigns</p></div>
            <Megaphone className="text-primary" size={18} />
          </div>
          <div className="form-group mb-3">
            <label>Campaign Core Subject</label>
            <input 
              type="text" 
              className="form-control" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="What are you promoting?"
            />
          </div>
          <div className="form-group mb-4">
            <label>Channel Target Format</label>
            <select className="form-control" value={channel} onChange={(e) => setChannel(e.target.value)}>
              <option value="whatsapp">WhatsApp Broadcast Blast</option>
              <option value="email">Corporate Newsletter Email</option>
              <option value="meta">Meta Ads Pitch Copy</option>
            </select>
          </div>
          <button className="btn btn-secondary w-full mb-4" onClick={handleGenerate} disabled={typing}>
            <Sparkles size={14} style={{ marginRight: 6 }} /> Generate AI Pitch
          </button>

          <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Draft Output Preview</label>
          <div className="card glass-panel" style={{ padding: '14px', fontSize: '0.82rem', lineHeight: 1.45, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
            {output}
          </div>
          <button 
            className="btn btn-primary w-full mt-4" 
            onClick={handleOpenConfirm} 
            disabled={output.startsWith("AI Copywriter") || typing}
          >
            <Send size={14} style={{ marginRight: 6 }} /> Queue & Broadcast Campaign
          </button>
        </div>

        {/* Right Active campaign tracking */}
        <div className="card">
          <div className="card-header-flex">
            <div><h3 className="card-title font-poppins">Active Campaigns</h3><p className="card-subtitle">Timeline logs of current marketing campaigns</p></div>
            <span className="badge badge-success">Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {activeCampaigns.map(camp => (
              <div key={camp.id} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--background)' }}>
                <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '0.83rem' }}>{camp.name}</strong>
                  <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>{camp.channel}</span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Queue status: {camp.status}. Sent to {camp.recipients} contacts. Schedule: {camp.schedule}.
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog Modal */}
      {showConfirmModal && (
        <div className="modal-overlay open">
          <div className="modal-card" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h3 className="modal-title font-poppins">Confirm Campaign Dispatch</h3>
              <button className="modal-close" onClick={() => setShowConfirmModal(false)}>&times;</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Campaign Name:</span> <strong>{subject.substring(0, 45)}...</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Broadcast Channel:</span> <strong>{channel === 'whatsapp' ? 'WhatsApp blast' : (channel === 'email' ? 'Corporate Email' : 'Meta Ads')}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Target Recipients:</span> <strong>{channel === 'whatsapp' ? 280 : (channel === 'email' ? 450 : 1200)} users</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Schedule Timing:</span> <strong>Immediate</strong></div>
              </div>

              <div style={{ background: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)', padding: '12px' }}>
                <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Copy Preview</span>
                <p style={{ fontSize: '0.78rem', whiteSpace: 'pre-line', margin: '4px 0 0', color: 'var(--text-secondary)' }}>{output}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowConfirmModal(false)}>Cancel</button>
              <button className="btn btn-secondary" onClick={() => { addNotification("Campaign scheduled for later.", "success"); setShowConfirmModal(false); }}>Schedule Later</button>
              <button className="btn btn-primary" onClick={handleBroadcastNow}><CheckCircle size={14} style={{ marginRight: 6 }} /> Broadcast Now</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MarketingTab;
