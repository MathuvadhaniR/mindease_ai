import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, Clock, BarChart, Settings as SettingsIcon, LogOut, Bell, Search, CheckCircle, XCircle, Plus } from 'lucide-react';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Appointments');
  const [showAddModal, setShowAddModal] = useState(null);
  const [profilePic, setProfilePic] = useState("https://i.pravatar.cc/150?u=dr-sarah");
  const [patientSearch, setPatientSearch] = useState('');
  const [notifications, setNotifications] = useState({ wrongLogin: true, appAlerts: true, email: true });
  const [selectedReport, setSelectedReport] = useState(null);
  const doctorProfile = JSON.parse(localStorage.getItem('caregate_doctor') || '{"name":"Dr. Specialist","specialty":"General Medicine","hospital":"CareGate Clinic","username":"doctor"}');
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const todayISO = new Date().toISOString().split('T')[0];
  const [appointmentList, setAppointmentList] = useState([]);
  const [patientList, setPatientList] = useState([
    { id: 1, name: 'Alice Johnson', age: 28, lastVisit: '2 days ago', sessions: 12, risk: 'Low' },
    { id: 2, name: 'Robert Smith', age: 45, lastVisit: '1 week ago', sessions: 5, risk: 'Medium' },
    { id: 3, name: 'Emily Davis', age: 34, lastVisit: 'Today', sessions: 8, risk: 'Low' },
    { id: 4, name: 'Chris Wilson', age: 52, lastVisit: '1 month ago', sessions: 15, risk: 'High' },
  ]);
  const [weeklySchedule] = useState([
    { day: 'Monday', patients: ['Alice Johnson', 'Robert Smith'] },
    { day: 'Tuesday', patients: ['Emily Davis'] },
    { day: 'Wednesday', patients: ['Chris Wilson', 'Sarah Connor'] },
    { day: 'Thursday', patients: ['Jessica Lee'] },
    { day: 'Friday', patients: ['David Miller', 'Kevin Hart'] }
  ]);

  const fetchAppointments = async () => {
    try {
      const res = await fetch('http://localhost:5001/appointments');
      const data = await res.json();
      if (data.success) {
        setAppointmentList(data.appointments.map(app => ({ ...app, time: app.time || '10:00 AM', type: app.type || 'Consultation' })));
      }
    } catch (err) { console.error("Failed to fetch appointments:", err); }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 3000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = (id, status) => setAppointmentList(prev => prev.map(a => a.id === id ? { ...a, status } : a));

  const addPatient = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const age = e.target.age.value;
    const username = e.target.username.value;
    const password = e.target.password.value;
    try {
      const res = await fetch('http://localhost:5001/register-user', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, name })
      });
      const data = await res.json();
      if (data.success) {
        setPatientList([...patientList, { id: Date.now(), name, age, lastVisit: 'Just now', sessions: 0, risk: 'Low' }]);
        setShowAddModal(null);
        alert(`✅ Patient ${name} registered!\nUsername: ${username}\nPassword: ${password}`);
      } else { alert("❌ Error: " + data.error); }
    } catch (err) { alert("❌ Server connection failed"); }
  };

  const addAppointment = (e) => {
    e.preventDefault();
    setAppointmentList([...appointmentList, { id: Date.now(), name: e.target.name.value, time: e.target.time.value, date: 'Today', type: 'Manual Entry', status: 'Confirmed' }]);
    setShowAddModal(null);
  };

  const sidebarItems = [
    { icon: <Calendar size={20} />, label: 'Appointments' },
    { icon: <Users size={20} />, label: 'Patients' },
    { icon: <Clock size={20} />, label: 'Schedule' },
    { icon: <BarChart size={20} />, label: 'Reports' },
    { icon: <SettingsIcon size={20} />, label: 'Settings' },
  ];

  const riskColor = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444' };

  const renderContent = () => {
    switch (activeTab) {
      case 'Appointments':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ fontSize: '28px' }}>Upcoming Appointments</h2>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={fetchAppointments} style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', padding: '10px 20px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)' }}>🔄 Refresh</button>
                <button onClick={() => setShowAddModal('Appointment')} style={{ background: '#8b5cf6', color: '#fff', padding: '10px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}><Plus size={18} /> New Appointment</button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {appointmentList.map(app => (
                <div key={app.id} style={{ background: '#181c35', padding: '20px 25px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0' }}>{app.name}</h3>
                    <p style={{ color: '#94a3b8', margin: 0, fontSize: '14px' }}>{app.type} • {app.date} at {app.time}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ color: app.status === 'Confirmed' ? '#10b981' : app.status === 'Cancelled' ? '#ef4444' : '#f59e0b', fontWeight: 'bold', fontSize: '14px' }}>{app.status}</span>
                    {app.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => updateStatus(app.id, 'Confirmed')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#10b981' }}><CheckCircle size={22} /></button>
                        <button onClick={() => updateStatus(app.id, 'Cancelled')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><XCircle size={22} /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {appointmentList.length === 0 && <div style={{ textAlign: 'center', padding: '50px', color: '#94a3b8', background: '#181c35', borderRadius: '20px' }}>No appointments yet. Book one from the landing page!</div>}
            </div>
          </motion.div>
        );

      case 'Patients':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ fontSize: '28px' }}>Patient Directory</h2>
              <button onClick={() => setShowAddModal('Patient')} style={{ background: '#8b5cf6', color: '#fff', padding: '12px 25px', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', border: 'none', cursor: 'pointer' }}><Plus size={18} /> Register Patient</button>
            </div>
            <div style={{ background: '#181c35', borderRadius: '25px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                    {['Patient', 'Age', 'Last Visit', 'Sessions', 'Risk Level'].map(h => <th key={h} style={{ padding: '20px', color: '#94a3b8', fontWeight: '600' }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {patientList.map(p => (
                    <tr key={p.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '20px' }}><strong>{p.name}</strong></td>
                      <td style={{ padding: '20px', color: '#94a3b8' }}>{p.age}</td>
                      <td style={{ padding: '20px', color: '#94a3b8' }}>{p.lastVisit}</td>
                      <td style={{ padding: '20px', color: '#94a3b8' }}>{p.sessions}</td>
                      <td style={{ padding: '20px' }}><span style={{ color: riskColor[p.risk], background: `${riskColor[p.risk]}20`, padding: '5px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' }}>{p.risk}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        );

      case 'Schedule':
        const todayAppts = appointmentList.filter(a => a.date === todayISO || a.date === 'Today');
        const upcomingAppts = appointmentList.filter(a => a.date !== todayISO && a.date !== 'Today');
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ fontSize: '28px' }}>Schedule</h2>
              <span style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', padding: '8px 18px', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold' }}>📅 {today}</span>
            </div>
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ color: '#10b981', marginBottom: '15px', fontSize: '16px' }}>Today's Appointments ({todayAppts.length})</h3>
              {todayAppts.length === 0 ? <div style={{ background: '#181c35', padding: '20px', borderRadius: '15px', color: '#94a3b8', textAlign: 'center' }}>No appointments today.</div> : todayAppts.map(app => (
                <div key={app.id} style={{ background: '#181c35', padding: '18px 22px', borderRadius: '15px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid #10b981' }}>
                  <div><strong>{app.name}</strong><p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: '13px' }}>{app.time} • {app.type}</p></div>
                  <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '13px' }}>{app.status}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 style={{ color: '#f59e0b', marginBottom: '15px', fontSize: '16px' }}>Upcoming ({upcomingAppts.length})</h3>
              {upcomingAppts.length === 0 ? <div style={{ background: '#181c35', padding: '20px', borderRadius: '15px', color: '#94a3b8', textAlign: 'center' }}>No upcoming appointments.</div> : upcomingAppts.map(app => (
                <div key={app.id} style={{ background: '#181c35', padding: '18px 22px', borderRadius: '15px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid #f59e0b' }}>
                  <div><strong>{app.name}</strong><p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: '13px' }}>{app.date} at {app.time}</p></div>
                  <span style={{ color: '#f59e0b', fontWeight: 'bold', fontSize: '13px' }}>{app.status}</span>
                </div>
              ))}
            </div>
          </motion.div>
        );

      case 'Reports':
        const filtered = patientSearch ? patientList.filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase())) : patientList;
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 style={{ fontSize: '28px', marginBottom: '20px' }}>Patient Reports</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '30px' }}>
              {[{ label: 'Total Patients', value: patientList.length, color: '#8b5cf6' }, { label: 'Confirmed Today', value: appointmentList.filter(a => a.status === 'Confirmed').length, color: '#10b981' }, { label: 'Pending Reviews', value: appointmentList.filter(a => a.status === 'Pending').length, color: '#f59e0b' }, { label: 'High Risk', value: patientList.filter(p => p.risk === 'High').length, color: '#ef4444' }].map((s, i) => (
                <div key={i} style={{ background: '#181c35', padding: '20px 25px', borderRadius: '18px', border: `1px solid ${s.color}30`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ color: '#94a3b8', margin: 0 }}>{s.label}</p>
                  <h2 style={{ color: s.color, fontSize: '36px', margin: 0 }}>{s.value}</h2>
                </div>
              ))}
            </div>
            <div style={{ position: 'relative', marginBottom: '20px' }}>
              <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input value={patientSearch} onChange={e => setPatientSearch(e.target.value)} placeholder="Search patient name to view report..." style={{ width: '100%', padding: '14px 14px 14px 45px', background: '#181c35', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '12px', fontSize: '15px' }} />
            </div>
            {filtered.map(p => {
              const appts = appointmentList.filter(a => a.name.toLowerCase() === p.name.toLowerCase());
              return (
                <div key={p.id} style={{ background: '#181c35', padding: '22px', borderRadius: '18px', marginBottom: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: appts.length ? '15px' : 0 }}>
                    <div><strong style={{ fontSize: '17px' }}>{p.name}</strong><span style={{ color: '#94a3b8', fontSize: '13px', marginLeft: '12px' }}>Age {p.age} • {p.sessions} sessions</span></div>
                    <span style={{ color: riskColor[p.risk], background: `${riskColor[p.risk]}20`, padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' }}>{p.risk} Risk</span>
                  </div>
                  {appts.map((a, i) => <div key={i} style={{ background: 'rgba(139,92,246,0.07)', padding: '10px 14px', borderRadius: '10px', marginTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#cbd5e1' }}><span>📅 {a.date} at {a.time}</span><span style={{ color: a.status === 'Confirmed' ? '#10b981' : '#f59e0b' }}>{a.status}</span></div>)}
                  {appts.length === 0 && <p style={{ color: '#64748b', margin: 0, fontSize: '13px' }}>No appointment records found.</p>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: '#94a3b8', fontSize: '13px' }}>Total Appointments: {appts.length}</span>
                    <button 
                      onClick={() => setSelectedReport({ ...p, appointments: appts })}
                      style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.3)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', transition: 'all 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(139,92,246,0.2)'}
                      onMouseOut={e => e.currentTarget.style.background = 'rgba(139,92,246,0.1)'}
                    >
                      📄 View Full Report
                    </button>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>No patients matching "{patientSearch}"</div>}
          </motion.div>
        );

      case 'Settings':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 style={{ fontSize: '28px', marginBottom: '25px' }}>Profile & Settings</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', maxWidth: '800px' }}>
              {/* Profile Card */}
              <div style={{ background: '#181c35', padding: '30px', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h3 style={{ color: '#8b5cf6', marginBottom: '20px', fontSize: '16px', textTransform: 'uppercase' }}>👤 Doctor Profile</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                  <img src={profilePic} alt="Profile" style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #8b5cf6' }} />
                  <label style={{ padding: '8px 16px', borderRadius: '10px', border: '1px solid #8b5cf6', color: '#8b5cf6', cursor: 'pointer', fontSize: '13px' }}>
                    Change Photo
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onloadend = () => setProfilePic(r.result); r.readAsDataURL(f); }}} />
                  </label>
                </div>
                {[{ label: 'Full Name', value: doctorProfile.name || 'Dr. Specialist' }, { label: 'Username', value: doctorProfile.username || 'doctor' }, { label: 'Specialty', value: doctorProfile.specialty || 'General Medicine' }, { label: 'Hospital', value: doctorProfile.hospital || 'CareGate Clinic' }, { label: 'Email', value: `${doctorProfile.username || 'doctor'}@caregate.health` }].map((f, i) => (
                  <div key={i} style={{ marginBottom: '14px' }}>
                    <p style={{ color: '#64748b', margin: '0 0 4px', fontSize: '12px', textTransform: 'uppercase' }}>{f.label}</p>
                    <p style={{ color: '#e2e8f0', margin: 0, fontWeight: '500' }}>{f.value}</p>
                  </div>
                ))}
              </div>
              {/* Notifications Card */}
              <div style={{ background: '#181c35', padding: '30px', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h3 style={{ color: '#8b5cf6', marginBottom: '20px', fontSize: '16px', textTransform: 'uppercase' }}>🔔 Notifications</h3>
                {[{ key: 'wrongLogin', label: 'Alert on Wrong Login Attempt', desc: 'Get notified when someone fails to log in' }, { key: 'appAlerts', label: 'App Alerts', desc: 'Appointment confirmations & cancellations' }, { key: 'email', label: 'Email Notifications', desc: 'Send updates to your registered email' }].map(n => (
                  <div key={n.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div>
                      <p style={{ margin: '0 0 3px', fontWeight: '500' }}>{n.label}</p>
                      <p style={{ color: '#64748b', margin: 0, fontSize: '12px' }}>{n.desc}</p>
                    </div>
                    <div onClick={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key] }))} style={{ width: '48px', height: '26px', borderRadius: '13px', background: notifications[n.key] ? '#8b5cf6' : '#334155', cursor: 'pointer', position: 'relative', transition: 'background 0.3s', flexShrink: 0 }}>
                      <div style={{ width: '20px', height: '20px', background: '#fff', borderRadius: '50%', position: 'absolute', top: '3px', left: notifications[n.key] ? '25px' : '3px', transition: 'left 0.3s' }} />
                    </div>
                  </div>
                ))}
                <button onClick={() => { if (notifications.appAlerts) alert('✅ Settings saved!\n🔔 Notifications configured.'); else alert('✅ Settings saved.'); }} style={{ width: '100%', padding: '14px', background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', border: 'none', borderRadius: '12px', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px', marginTop: '20px' }}>Save Settings</button>
              </div>
            </div>
          </motion.div>
        );

      default: return null;
    }
  };

  return (
    <div style={{ background: '#0d0f1a', minHeight: '100vh', display: 'flex', color: '#fff', fontFamily: "'Outfit', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ width: '280px', background: '#12152a', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', padding: '30px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '50px', padding: '0 10px' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>🩺</div>
          <h2 style={{ fontSize: '20px', color: '#fff' }}>Doctor Portal</h2>
        </div>
        <nav style={{ flex: 1 }}>
          {sidebarItems.map(item => (
            <button key={item.label} onClick={() => setActiveTab(item.label)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 20px', borderRadius: '15px', marginBottom: '8px', background: activeTab === item.label ? 'rgba(139,92,246,0.1)' : 'transparent', color: activeTab === item.label ? '#8b5cf6' : '#94a3b8', fontWeight: activeTab === item.label ? '600' : '400', cursor: 'pointer', border: 'none' }}>
              {item.icon}{item.label}
            </button>
          ))}
        </nav>
        <button onClick={() => navigate('/')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 20px', borderRadius: '15px', color: '#ef4444', cursor: 'pointer', background: 'none', border: 'none' }}>
          <LogOut size={20} /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ height: '80px', background: '#0d0f1a', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px' }}>
          <div style={{ position: 'relative', width: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input type="text" placeholder="Search patients..." style={{ width: '100%', padding: '12px 12px 12px 45px', background: '#181c35', border: 'none', borderRadius: '50px', color: '#fff' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Bell size={22} color="#94a3b8" />
            <img src={profilePic} alt="Doctor" style={{ width: '42px', height: '42px', borderRadius: '50%', border: '2px solid #8b5cf6', objectFit: 'cover' }} />
          </div>
        </header>
        <main style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
          <AnimatePresence mode="wait">{renderContent()}</AnimatePresence>
        </main>
      </div>

      {/* Add Patient Modal */}
      {showAddModal === 'Patient' && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100000 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ width: '450px', background: '#12152a', borderRadius: '30px', border: '1px solid rgba(139,92,246,0.3)', padding: '40px' }}>
            <h2 style={{ marginBottom: '25px' }}>Register New Patient</h2>
            <form onSubmit={addPatient}>
              {[{ label: 'Full Name', name: 'name', placeholder: 'e.g. Jane Doe' }, { label: 'Age', name: 'age', placeholder: 'e.g. 35' }].map(f => (
                <div key={f.name} style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>{f.label}</label>
                  <input name={f.name} required placeholder={f.placeholder} style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                </div>
              ))}
              <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(139,92,246,0.05)', borderRadius: '15px', border: '1px solid rgba(139,92,246,0.2)' }}>
                <p style={{ fontSize: '12px', color: '#8b5cf6', marginBottom: '15px', fontWeight: 'bold' }}>PORTAL CREDENTIALS</p>
                {[{ label: 'Username', name: 'username', placeholder: 'e.g. janedoe' }, { label: 'Password', name: 'password', placeholder: 'e.g. pass123' }].map(f => (
                  <div key={f.name} style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '13px' }}>{f.label}</label>
                    <input name={f.name} required placeholder={f.placeholder} style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <button type="button" onClick={() => setShowAddModal(null)} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', color: '#fff', border: 'none', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', borderRadius: '10px', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>Register Patient</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Appointment Modal */}
      {showAddModal === 'Appointment' && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100000 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ width: '400px', background: '#12152a', borderRadius: '30px', border: '1px solid rgba(139,92,246,0.3)', padding: '40px' }}>
            <h2 style={{ marginBottom: '25px' }}>New Appointment</h2>
            <form onSubmit={addAppointment}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Patient Name</label>
                <input name="name" required placeholder="Patient name" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
              </div>
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Time</label>
                <input name="time" required placeholder="e.g. 10:00 AM" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <button type="button" onClick={() => setShowAddModal(null)} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', color: '#fff', border: 'none', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', borderRadius: '10px', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>Add</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* PDF Report Modal */}
      {selectedReport && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(15px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100001, padding: '20px' }}>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            style={{ width: '100%', maxWidth: '850px', background: '#fff', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}
          >
            {/* Modal Controls (Not Printed) */}
            <div className="no-print" style={{ background: '#12152a', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '16px' }}>Medical Report Preview</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={() => window.print()}
                  style={{ background: '#8b5cf6', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  📥 Download PDF / Print
                </button>
                <button 
                  onClick={() => setSelectedReport(null)}
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>

            {/* Printable Area */}
            <div id="printable-report" style={{ padding: '60px', color: '#000', backgroundColor: '#fff', overflowY: 'auto', fontFamily: '"Times New Roman", serif' }}>
              <style>{`
                @media print {
                  .no-print { display: none !important; }
                  body * { visibility: hidden; }
                  #printable-report, #printable-report * { visibility: visible; }
                  #printable-report { position: absolute; left: 0; top: 0; width: 100%; padding: 0; margin: 0; }
                }
              `}</style>
              
              {/* Report Header */}
              <div style={{ borderBottom: '2px solid #000', paddingBottom: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '2px', color: '#000' }}>CareGate+ Medical Network</h1>
                  <p style={{ margin: 0, fontSize: '14px', color: '#333' }}>{doctorProfile.hospital || "City Health Center"}</p>
                  <p style={{ margin: 0, fontSize: '14px', color: '#333' }}>Department of {doctorProfile.specialty || "General Medicine"}</p>
                </div>
                <div style={{ textAlign: 'right', color: '#000' }}>
                  <p style={{ margin: 0, fontWeight: 'bold', fontSize: '14px' }}>REPORT ID: #RG-{Date.now().toString().slice(-6)}</p>
                  <p style={{ margin: 0, fontSize: '14px' }}>Date Issued: {new Date().toLocaleDateString()}</p>
                </div>
              </div>

              {/* Patient Info Section */}
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ background: '#f3f4f6', padding: '8px 15px', fontSize: '18px', marginBottom: '15px', borderLeft: '5px solid #000', color: '#000' }}>Patient Information</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '15px', color: '#000' }}>
                  <p style={{ margin: 0 }}><strong>Full Name:</strong> {selectedReport.name}</p>
                  <p style={{ margin: 0 }}><strong>Age:</strong> {selectedReport.age} Years</p>
                  <p style={{ margin: 0 }}><strong>Gender:</strong> {selectedReport.gender || "Not Specified"}</p>
                  <p style={{ margin: 0 }}><strong>Patient ID:</strong> P-10293{selectedReport.id}</p>
                  <p style={{ margin: 0 }}><strong>Risk Assessment:</strong> {selectedReport.risk}</p>
                  <p style={{ margin: 0 }}><strong>Last Visit:</strong> {selectedReport.lastVisit}</p>
                </div>
              </div>

              {/* Vitals Summary */}
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ background: '#f3f4f6', padding: '8px 15px', fontSize: '18px', marginBottom: '15px', borderLeft: '5px solid #000', color: '#000' }}>Clinical Summary</h2>
                <div style={{ border: '1px solid #e5e7eb', borderRadius: '4px', padding: '20px', color: '#000' }}>
                  <p style={{ margin: '0 0 15px 0', lineHeight: '1.6' }}>
                    Patient presented for follow-up and clinical review. Based on the longitudinal health data, 
                    the patient is currently categorized as <strong>{selectedReport.risk} Risk</strong>. 
                    Recommended continued monitoring and adherence to the prescribed wellness plan.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', textAlign: 'center' }}>
                    <div style={{ padding: '10px', border: '1px solid #eee' }}>
                      <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666' }}>Avg. Heart Rate</p>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>72 BPM</p>
                    </div>
                    <div style={{ padding: '10px', border: '1px solid #eee' }}>
                      <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666' }}>Blood Pressure</p>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>120/80 mmHg</p>
                    </div>
                    <div style={{ padding: '10px', border: '1px solid #eee' }}>
                      <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666' }}>SpO2 Level</p>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>98%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Appointment History Table */}
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ background: '#f3f4f6', padding: '8px 15px', fontSize: '18px', marginBottom: '15px', borderLeft: '5px solid #000', color: '#000' }}>Appointment History</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#000' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #000' }}>
                      <th style={{ padding: '10px 5px' }}>Date</th>
                      <th style={{ padding: '10px 5px' }}>Time</th>
                      <th style={{ padding: '10px 5px' }}>Type</th>
                      <th style={{ padding: '10px 5px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.appointments.map((a, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '10px 5px' }}>{a.date}</td>
                        <td style={{ padding: '10px 5px' }}>{a.time}</td>
                        <td style={{ padding: '10px 5px' }}>{a.type}</td>
                        <td style={{ padding: '10px 5px' }}>{a.status}</td>
                      </tr>
                    ))}
                    {selectedReport.appointments.length === 0 && (
                      <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>No appointment records found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer / Signature */}
              <div style={{ marginTop: '60px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', color: '#000' }}>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  <p style={{ margin: '0 0 5px 0' }}>Disclaimer: This is a computer-generated medical summary.</p>
                  <p style={{ margin: 0 }}>© 2026 CareGate+ Healthcare Solutions</p>
                </div>
                <div style={{ textAlign: 'center', borderTop: '1px solid #000', width: '250px', paddingTop: '10px' }}>
                  <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>{doctorProfile.name || "Authorized Physician"}</p>
                  <p style={{ margin: 0, fontSize: '13px' }}>Digital Signature Verified</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
