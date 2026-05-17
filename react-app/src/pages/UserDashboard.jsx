import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Calendar, FileText, Activity, CreditCard, MessageSquare, User, Bell, LogOut, Star } from 'lucide-react';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [showAllAppointments, setShowAllAppointments] = useState(false);
  const [records, setRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const username = localStorage.getItem('caregate_user');
    if (!username) { navigate('/user-login'); return; }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`http://localhost:5001/user-profile?username=${username}`);
        const data = await res.json();
        if (data.success) setUser(data.user);
        else navigate('/user-login');
      } catch (err) {
        console.error(err);
        // fallback to demo data if server unreachable
        setUser({ name: 'Patient', healthScore: 85, bloodType: 'B+', billStatus: 'Pending', totalPaid: '₹0', nextAppointment: 'Not scheduled' });
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await fetch('http://localhost:5001/appointments');
        const data = await res.json();
        if (data.success) setAppointments(data.appointments);
      } catch (err) { console.error(err); }
    };
    fetchAppointments();
  }, []);

  useEffect(() => {
    // Fetch records for the logged-in patient.
    // Using 'Alice Johnson' as the default demo patient name.
    const fetchRecords = async () => {
      try {
        const res = await fetch('http://localhost:5001/medical-records?patientName=Alice Johnson');
        const data = await res.json();
        if (data.success) setRecords(data.records);
      } catch (err) { console.error(err); }
    };
    fetchRecords();
  }, []);

  const handleSubmitFeedback = (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem('caregate_feedback') || '[]');
    const newFeedback = {
      id: Date.now(),
      user: user?.name || 'Patient',
      comment: comment,
      rating: rating,
      date: new Date().toLocaleDateString()
    };
    localStorage.setItem('caregate_feedback', JSON.stringify([newFeedback, ...existing]));
    setSubmitted(true);
    setComment('');
    setTimeout(() => setSubmitted(false), 3000);
  };

  if (!user) return null;

  return (
    <div style={{ background: '#0a0f16', minHeight: '100vh', padding: '40px', color: '#fff', fontFamily: "'Outfit', sans-serif" }}>
      {/* Top Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, #a855f7, #fb7185)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '24px' }}>
            👤
          </div>
          <div>
            <h1 style={{ fontSize: '28px', margin: 0 }}>Welcome back, {user.username || 'User'}</h1>
            <p style={{ color: '#94a3b8', margin: 0 }}>Your health journey is looking great today.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '12px', cursor: 'pointer' }}><Bell size={20} /></button>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', padding: '12px 20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </motion.header>

      {/* Main Navigation Tabs */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
        {['Overview', 'Feedback'].map(tab => (
          <button 
            key={tab} onClick={() => setActiveTab(tab)}
            style={{ 
              padding: '12px 25px', borderRadius: '50px', fontWeight: 'bold', cursor: 'pointer',
              background: activeTab === tab ? '#a855f7' : 'rgba(255,255,255,0.05)',
              color: activeTab === tab ? '#fff' : '#94a3b8', border: 'none'
            }}>
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'Overview' && (
          <motion.div key="overview" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {/* Main Grid Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
              
              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                {/* Health Overview Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                  {[
                    { icon: <HeartPulse size={24} color="#ef4444" />, title: "Health Score", value: (user.healthScore || 0) + "%", bg: "rgba(239,68,68,0.1)" },
                    { icon: <Activity size={24} color="#a855f7" />, title: "Blood Type", value: user.bloodType || 'N/A', bg: "rgba(168,85,247,0.1)" },
                    { icon: <CreditCard size={24} color="#10b981" />, title: "Billing", value: user.billStatus || 'Pending', sub: user.totalPaid, bg: user.billStatus === 'Paid' ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)" }
                  ].map((stat, i) => (
                    <motion.div 
                      key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                      style={{ background: '#121722', padding: '25px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      <div style={{ width: '50px', height: '50px', borderRadius: '15px', background: stat.bg, display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '15px' }}>
                        {stat.icon}
                      </div>
                      <p style={{ color: '#94a3b8', margin: '0 0 5px 0', fontSize: '14px' }}>{stat.title}</p>
                      <h3 style={{ margin: 0, fontSize: '22px' }}>{stat.value}</h3>
                      {stat.sub && <p style={{ color: '#10b981', margin: '5px 0 0 0', fontSize: '13px' }}>{stat.sub}</p>}
                    </motion.div>
                  ))}
                </div>

                {/* AI Chatbot Launchpad */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(139,92,246,0.1))',
                    border: '1px solid rgba(139,92,246,0.3)', padding: '40px', borderRadius: '25px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: '24px', marginBottom: '10px', color: '#fff' }}>MindEase AI Assistant</h2>
                    <p style={{ color: '#94a3b8', maxWidth: '400px', lineHeight: '1.6' }}>
                      Your personal AI health companion is ready. Analyze symptoms, track your mood, or get immediate medical insights based on your profile.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigate('/chatbot')}
                    style={{ 
                      background: 'linear-gradient(90deg, #a855f7, #ec4899)', color: '#fff', border: 'none',
                      padding: '18px 40px', borderRadius: '50px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer',
                      boxShadow: '0 10px 25px rgba(168,85,247,0.4)', display: 'flex', alignItems: 'center', gap: '10px'
                    }}
                  >
                    <MessageSquare size={20} /> Talk to me: MINDEASE AI
                  </button>
                </motion.div>
              </div>

              {/* Right Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                {/* Upcoming Appointment */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                  style={{ background: '#121722', padding: '30px', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}><Calendar size={20} color="#a855f7"/> Upcoming Visit</h3>
                    <button onClick={() => setShowAllAppointments(true)} style={{ color: '#a855f7', fontSize: '14px', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 'bold' }}>View All →</button>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '15px' }}>
                    {appointments.length > 0 ? (
                      <>
                    <p style={{ color: '#10b981', fontWeight: 'bold', margin: '0 0 8px 0' }}>{user.nextAppointment || 'Not scheduled'}</p>
                        <h4 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>{appointments[0].name}</h4>
                        <p style={{ color: '#94a3b8', margin: 0, fontSize: '14px' }}>{appointments[0].type || 'Consultation'} • {appointments[0].status}</p>
                      </>
                    ) : (
                      <>
                        <p style={{ color: '#10b981', fontWeight: 'bold', margin: '0 0 10px 0' }}>{user.nextAppointment}</p>
                        <h4 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>Dr. Priya Sharma</h4>
                        <p style={{ color: '#94a3b8', margin: 0, fontSize: '14px' }}>General Checkup • CareGate Clinic</p>
                      </>
                    )}
                  </div>
                </motion.div>

                {/* Recent Records */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
                  style={{ background: '#121722', padding: '30px', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.05)', flex: 1 }}
                >
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}><FileText size={20} color="#8b5cf6"/> Medical Records</h3>
                  {records.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '14px' }}>
                      No records yet. Your doctor will add them here.
                    </div>
                  ) : (
                    records.map((record, i) => (
                      <motion.div
                        key={record.id}
                        whileHover={{ background: 'rgba(139,92,246,0.05)', x: 3 }}
                        onClick={() => setSelectedRecord(record)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 10px', borderBottom: i !== records.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', cursor: 'pointer', borderRadius: '10px', transition: 'all 0.2s' }}
                      >
                        <div>
                          <p style={{ margin: '0 0 4px 0', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={14} color="#8b5cf6" />
                            {record.title}
                          </p>
                          <p style={{ color: '#94a3b8', margin: 0, fontSize: '12px' }}>{record.type} • {record.date}</p>
                        </div>
                        <span style={{ color: record.status === 'Available' ? '#10b981' : '#f59e0b', fontSize: '12px', background: record.status === 'Available' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', padding: '5px 10px', borderRadius: '20px', whiteSpace: 'nowrap' }}>
                          {record.status} →
                        </span>
                      </motion.div>
                    ))
                  )}
                </motion.div>

              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'Feedback' && (
          <motion.div key="feedback" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(16,185,129,0.1))', padding: '40px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h2 style={{ marginBottom: '15px' }}>Share Your Feedback</h2>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <div style={{ color: '#10b981', fontSize: '50px', marginBottom: '20px' }}>✓</div>
                  <h3>Submitted!</h3>
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback}>
                  <div style={{ marginBottom: '25px' }}>
                    <label style={{ display: 'block', marginBottom: '10px' }}>Rating</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {[1, 2, 3, 4, 5].map(s => (
                        <button key={s} type="button" onClick={() => setRating(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: s <= rating ? '#f59e0b' : '#334155' }}>
                          <Star fill={s <= rating ? '#f59e0b' : 'none'} size={30} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea required value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tell us how we can improve..." style={{ width: '100%', padding: '15px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '15px', minHeight: '120px', marginBottom: '20px', fontFamily: 'inherit' }}></textarea>
                  <button type="submit" style={{ width: '100%', padding: '16px', borderRadius: '50px', background: 'linear-gradient(90deg, #a855f7, #10b981)', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '16px' }}>Submit Review</button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All Appointments Modal */}
      {showAllAppointments && (
        <div onClick={() => setShowAllAppointments(false)} style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100000
        }}>
          <motion.div
            onClick={e => e.stopPropagation()}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            style={{ width: '90%', maxWidth: '600px', background: '#121722', borderRadius: '25px', padding: '35px', border: '1px solid rgba(168,85,247,0.3)', maxHeight: '80vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><Calendar size={22} color="#a855f7" /> All Appointments</h2>
              <button onClick={() => setShowAllAppointments(false)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '35px', height: '35px', borderRadius: '50%', cursor: 'pointer', fontSize: '16px' }}>✕</button>
            </div>

            {appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px', color: '#94a3b8' }}>
                <Calendar size={40} style={{ marginBottom: '15px', opacity: 0.4 }} />
                <p>No appointments found.</p>
                <p style={{ fontSize: '13px' }}>Your doctor will schedule appointments for you.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {appointments.map((app, i) => (
                  <motion.div
                    key={app.id || i}
                    initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                    style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(168,85,247,0.15)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#a855f7' }}>{(app.time || '10 AM').split(' ')[0]}</span>
                        <span style={{ fontSize: '10px', color: '#64748b' }}>{(app.time || '10 AM').split(' ')[1] || 'AM'}</span>
                      </div>
                      <div>
                        <h4 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>{app.name}</h4>
                        <p style={{ color: '#94a3b8', margin: 0, fontSize: '13px' }}>{app.type || 'Consultation'} • {app.date}</p>
                      </div>
                    </div>
                    <span style={{
                      padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold',
                      background: app.status === 'Confirmed' ? 'rgba(16,185,129,0.15)' : app.status === 'Cancelled' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                      color: app.status === 'Confirmed' ? '#10b981' : app.status === 'Cancelled' ? '#ef4444' : '#f59e0b'
                    }}>{app.status}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Medical Record Detail Modal */}
      {selectedRecord && (
        <div onClick={() => setSelectedRecord(null)} style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100001
        }}>
          <motion.div
            onClick={e => e.stopPropagation()}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            style={{ width: '90%', maxWidth: '600px', background: '#121722', borderRadius: '25px', padding: '40px', border: '1px solid rgba(139,92,246,0.4)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', maxHeight: '85vh', overflowY: 'auto' }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>{selectedRecord.type}</span>
                  <span style={{ color: selectedRecord.status === 'Available' ? '#10b981' : '#f59e0b', fontSize: '12px', fontWeight: 'bold' }}>● {selectedRecord.status}</span>
                </div>
                <h2 style={{ margin: 0, fontSize: '22px' }}>{selectedRecord.title}</h2>
              </div>
              <button onClick={() => setSelectedRecord(null)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '16px', flexShrink: 0 }}>✕</button>
            </div>

            {/* Metadata Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '25px' }}>
              {[
                { label: 'Date', value: selectedRecord.date },
                { label: 'Doctor', value: selectedRecord.doctor },
                { label: 'Patient', value: selectedRecord.patientName },
                { label: 'Report Type', value: selectedRecord.type }
              ].map((item, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <p style={{ color: '#94a3b8', margin: '0 0 5px 0', fontSize: '12px' }}>{item.label}</p>
                  <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>{item.value}</p>
                </div>
              ))}
            </div>

            {/* Report Details */}
            <div style={{ background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '15px', padding: '22px', marginBottom: '25px' }}>
              <p style={{ color: '#8b5cf6', fontSize: '12px', fontWeight: 'bold', margin: '0 0 14px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>📋 Report Details</p>
              <pre style={{ color: '#e2e8f0', margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: '2', fontSize: '14px' }}>{selectedRecord.details}</pre>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => window.print()}
                style={{ flex: 1, padding: '14px', background: 'linear-gradient(90deg, #a855f7, #fb7185)', border: 'none', borderRadius: '12px', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px', boxShadow: '0 5px 15px rgba(168,85,247,0.3)' }}>
                🖨️ Print / Save Report
              </button>
              <button
                onClick={() => setSelectedRecord(null)}
                style={{ padding: '14px 25px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#94a3b8', cursor: 'pointer', fontSize: '14px' }}>
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
