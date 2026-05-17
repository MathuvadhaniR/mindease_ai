import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, UserCheck, CreditCard, MessageSquare, 
  Settings as SettingsIcon, LogOut, Bell, Search, ShieldCheck,
  Edit3, Trash2, CheckCircle, ShieldAlert, ShieldX, Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Doctors');
  const [editingItem, setEditingItem] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [adminAvatar, setAdminAvatar] = useState(() => {
    return localStorage.getItem('admin_avatar') || null;
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdminAvatar(reader.result);
        localStorage.setItem('admin_avatar', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Load initial feedback from localStorage or use defaults
  const [feedbackList, setFeedbackList] = useState(() => {
    const saved = localStorage.getItem('caregate_feedback');
    return saved ? JSON.parse(saved) : [
      { id: 1, user: 'Alice Johnson', comment: 'Great service, the AI assistant is very helpful!', rating: 5 },
      { id: 2, user: 'Robert Smith', comment: 'Appointment booking was smooth, but doctor was a bit late.', rating: 4 },
    ];
  });

  // Sync feedback if changed in another tab (e.g. User Login)
  React.useEffect(() => {
    const syncFeedback = (e) => {
      if (e.key === 'caregate_feedback' && e.newValue) {
        setFeedbackList(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', syncFeedback);
    return () => window.removeEventListener('storage', syncFeedback);
  }, []);

  // Persist feedback to localStorage whenever it changes locally
  React.useEffect(() => {
    const saved = localStorage.getItem('caregate_feedback');
    const currentStr = JSON.stringify(feedbackList);
    if (saved !== currentStr) {
      localStorage.setItem('caregate_feedback', currentStr);
    }
  }, [feedbackList]);

  const [doctors, setDoctors] = useState([]);

  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:5001/users');
      const data = await res.json();
      if (data.success) {
        setUsers(data.users.map(u => ({
          ...u,
          duration: u.duration || '6 Months',
          totalPaid: u.totalPaid || '₹0',
          lastVisit: u.lastVisit || 'New Patient',
          billStatus: u.billStatus || 'Pending'
        })));
      }
    } catch (err) { console.error(err); }
  };

  React.useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleApproval = async (username, currentStatus) => {
    try {
      await fetch('http://localhost:5001/approve-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, approved: !currentStatus })
      });
      fetchUsers();
    } catch (err) { console.error(err); }
  };

  const [payments, setPayments] = useState([
    { id: 'TXN1024', user: 'Alice Johnson', amount: '₹1,500.00', date: '2024-05-12', status: 'Success' },
    { id: 'TXN1025', user: 'Emily Davis', amount: '₹2,000.00', date: '2024-05-14', status: 'Success' },
    { id: 'TXN1026', user: 'Robert Smith', amount: '₹750.00', date: '2024-05-10', status: 'Pending' },
  ]);

  const removeFeedback = (id) => {
    setFeedbackList(prev => prev.filter(f => f.id !== id));
  };

  const addTestFeedback = () => {
    const newF = {
      id: Date.now(),
      user: 'New Patient',
      comment: 'This is a simulated feedback for admin review.',
      rating: 5
    };
    setFeedbackList([newF, ...feedbackList]);
  };

  const saveAdminSettings = () => {
    alert("🛡️ Admin Security Settings Updated!\nSystem logs archived and security patches deployed.");
  };

  const approvePayment = (txnId, userName, amount) => {
    setPayments(prev => prev.map(p => p.id === txnId ? { ...p, status: 'Success' } : p));
    setUsers(prev => prev.map(u => u.name === userName ? { ...u, billStatus: 'Paid', totalPaid: amount } : u));
  };

  const handleMarkAsPaid = (userName) => {
    const amount = prompt(`Enter amount paid by ${userName}:`, "₹1,000");
    if (amount) {
      setUsers(prev => prev.map(u => u.name === userName ? { ...u, billStatus: 'Paid', totalPaid: amount } : u));
      // Also add a successful transaction record
      const newTxn = {
        id: 'TXN' + Math.floor(1000 + Math.random() * 9000),
        user: userName,
        amount: amount,
        date: new Date().toISOString().split('T')[0],
        status: 'Success'
      };
      setPayments([newTxn, ...payments]);
      alert(`✅ Payment of ${amount} recorded for ${userName}`);
    }
  };

  const handleEditDoctor = (e) => {
    e.preventDefault();
    const updated = {
      ...editingItem.data,
      name: e.target.name.value,
      specialty: e.target.specialty.value,
      hospital: e.target.hospital.value
    };
    setDoctors(prev => prev.map(d => d.username === updated.username ? updated : d));
    setEditingItem(null);
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const specialty = e.target.specialty.value;
    const hospital = e.target.hospital.value;
    const username = e.target.username.value;
    const password = e.target.password.value;

    try {
      const res = await fetch('http://localhost:5001/register-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, name, specialty, hospital })
      });
      const data = await res.json();
      
      if (data.success) {
        const newDoc = {
          id: Date.now(),
          name,
          specialty,
          hospital,
          status: 'Active',
          verified: false,
          username
        };
        setDoctors([...doctors, newDoc]);
        setShowAddModal(false);
        alert(`✅ Dr. ${name} registered successfully!\nStatus: Pending Verification\nCredentials saved to secure server.`);
      } else {
        alert("❌ Error: " + data.error);
      }
    } catch (err) {
      console.error("Failed to register doctor:", err);
      alert("❌ Server connection failed");
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch('http://localhost:5001/doctors');
      const data = await res.json();
      if (data.success) {
        setDoctors(data.doctors.map(d => ({
          ...d,
          specialty: d.specialty || 'General Medicine',
          hospital: d.hospital || 'CareGate Clinic',
          status: d.verified ? 'Active' : 'Pending'
        })));
      }
    } catch (err) { console.error(err); }
  };

  const toggleVerify = async (username, currentStatus) => {
    try {
      await fetch('http://localhost:5001/approve-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, verified: !currentStatus })
      });
      fetchDoctors();
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchDoctors();
    const interval = setInterval(fetchDoctors, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleEditPayment = (e) => {
    e.preventDefault();
    const newStatus = e.target.status.value;
    const newAmount = e.target.amount.value;
    const userName = editingItem.data.user;

    const updated = {
      ...editingItem.data,
      amount: newAmount,
      status: newStatus
    };

    setPayments(prev => prev.map(p => p.id === updated.id ? updated : p));
    
    // AUTOMATIC SYNC: If status becomes Success, update the User's billing status
    if (newStatus === 'Success') {
      setUsers(prev => prev.map(u => u.name === userName ? { ...u, billStatus: 'Paid', totalPaid: newAmount } : u));
    } else {
      setUsers(prev => prev.map(u => u.name === userName ? { ...u, billStatus: 'Pending', totalPaid: '₹0' } : u));
    }

    setEditingItem(null);
  };

  const feedback = [
    { id: 1, user: 'Alice Johnson', comment: 'Great service, the AI assistant is very helpful!', rating: 5 },
    { id: 2, user: 'Robert Smith', comment: 'Appointment booking was smooth, but doctor was a bit late.', rating: 4 },
  ];

  const sidebarItems = [
    { icon: <ShieldCheck size={20} />, label: 'Doctors' },
    { icon: <UserCheck size={20} />, label: 'Users' },
    { icon: <CreditCard size={20} />, label: 'Payments' },
    { icon: <MessageSquare size={20} />, label: 'Feedback' },
    { icon: <SettingsIcon size={20} />, label: 'Settings' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'Doctors':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ fontSize: '28px' }}>Manage Healthcare Providers</h2>
              <button 
                onClick={() => setShowAddModal(true)}
                style={{ background: '#8b5cf6', color: '#fff', padding: '12px 25px', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>+</span> Register Doctor
              </button>
            </div>
            <div style={{ background: '#181c35', borderRadius: '25px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                    <th style={{ padding: '20px' }}>Doctor Name</th>
                    <th style={{ padding: '20px' }}>Specialty</th>
                    <th style={{ padding: '20px' }}>Hospital</th>
                    <th style={{ padding: '20px' }}>Status</th>
                    <th style={{ padding: '20px' }}>Verification</th>
                    <th style={{ padding: '20px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map(d => (
                    <tr key={d.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '20px' }}>{d.name}</td>
                      <td style={{ padding: '20px' }}>{d.specialty}</td>
                      <td style={{ padding: '20px' }}>{d.hospital}</td>
                      <td style={{ padding: '20px' }}>
                        <span style={{ color: d.status === 'Active' ? '#10b981' : '#f59e0b' }}>{d.status}</span>
                      </td>
                      <td style={{ padding: '20px' }}>
                        <span style={{ color: d.verified ? '#10b981' : '#ef4444', fontSize: '12px', fontWeight: 'bold' }}>
                          {d.verified ? '✓ Verified' : 'Pending'}
                        </span>
                      </td>
                      <td style={{ padding: '20px', display: 'flex', gap: '15px' }}>
                        <button onClick={() => setEditingItem({ type: 'Doctor', data: d })} title="Edit Provider" style={{ color: '#8b5cf6', background: 'none', border: 'none', cursor: 'pointer' }}><Edit3 size={18} /></button>
                        <button onClick={() => toggleVerify(d.username, d.verified)} title={d.verified ? 'Suspend' : 'Verify'} style={{ color: d.verified ? '#ec4899' : '#10b981', background: 'none', border: 'none', cursor: 'pointer' }}>
                          {d.verified ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
                        </button>
                        <button title="Remove Doctor" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        );
      case 'Users':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 style={{ fontSize: '28px', marginBottom: '25px' }}>Registered Patients</h2>
            <div style={{ background: '#181c35', borderRadius: '25px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                    <th style={{ padding: '20px' }}>User Name</th>
                    <th style={{ padding: '20px' }}>Treatment Duration</th>
                    <th style={{ padding: '20px' }}>Total Paid</th>
                    <th style={{ padding: '20px' }}>Last Visit</th>
                    <th style={{ padding: '20px' }}>Approval</th>
                    <th style={{ padding: '20px' }}>Billing Status</th>
                    <th style={{ padding: '20px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '20px' }}>{u.name}</td>
                      <td style={{ padding: '20px', color: '#ec4899', fontWeight: 'bold' }}>{u.duration}</td>
                      <td style={{ padding: '20px', color: '#10b981', fontWeight: 'bold' }}>{u.totalPaid}</td>
                      <td style={{ padding: '20px', color: '#94a3b8' }}>{u.lastVisit}</td>
                      <td style={{ padding: '20px' }}>
                        <button 
                          onClick={() => toggleApproval(u.username, u.approved)}
                          style={{ 
                            padding: '6px 12px', borderRadius: '10px', fontSize: '12px', border: 'none', cursor: 'pointer',
                            background: u.approved ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                            color: u.approved ? '#10b981' : '#ef4444',
                            fontWeight: 'bold'
                          }}
                        >
                          {u.approved ? 'Approved' : 'Pending Approval'}
                        </button>
                      </td>
                      <td style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ 
                            padding: '5px 12px', borderRadius: '20px', fontSize: '12px', 
                            background: u.billStatus === 'Paid' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                            color: u.billStatus === 'Paid' ? '#10b981' : '#ef4444'
                          }}>{u.billStatus}</span>
                          {u.billStatus === 'Paid' && (
                            <div style={{ display: 'flex', gap: '5px' }}>
                              <button 
                                onClick={() => {
                                  const newAmount = prompt(`Correct the amount for ${u.name}:`, u.totalPaid);
                                  if (newAmount) {
                                    setUsers(prev => prev.map(user => user.id === u.id ? { ...user, totalPaid: newAmount } : user));
                                    setPayments(prev => {
                                      const latestTxn = prev.find(p => p.user === u.name && p.status === 'Success');
                                      if (latestTxn) {
                                        return prev.map(p => p.id === latestTxn.id ? { ...p, amount: newAmount } : p);
                                      }
                                      return prev;
                                    });
                                  }
                                }}
                                style={{ background: 'none', border: 'none', color: '#8b5cf6', cursor: 'pointer' }}
                                title="Edit Amount"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button 
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to revert ${u.name} to Pending? This will cancel their payment record.`)) {
                                    setUsers(prev => prev.map(user => user.id === u.id ? { ...user, billStatus: 'Pending', totalPaid: '₹0' } : user));
                                    setPayments(prev => prev.map(p => (p.user === u.name && p.status === 'Success') ? { ...p, status: 'Failed' } : p));
                                    alert("🔄 Billing status reset to Pending.");
                                  }
                                }}
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                                title="Revert to Unpaid"
                              >
                                <ShieldX size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '20px' }}>
                        {u.billStatus === 'Pending' && (
                          <button 
                            onClick={() => handleMarkAsPaid(u.name)}
                            style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '8px 15px', borderRadius: '10px', border: '1px solid rgba(16,185,129,0.2)', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                            Mark as Paid
                          </button>
                        )}
                        {u.billStatus === 'Paid' && <CheckCircle size={20} color="#10b981" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        );
      case 'Payments':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 style={{ fontSize: '28px', marginBottom: '25px' }}>Financial Transactions</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
              <div className="card" style={{ background: '#181c35', textAlign: 'center' }}>
                <p style={{ color: '#94a3b8' }}>Total Revenue</p>
                <h3 style={{ color: '#10b981', fontSize: '32px' }}>₹1,24,450.00</h3>
              </div>
              <div className="card" style={{ background: '#181c35', textAlign: 'center' }}>
                <p style={{ color: '#94a3b8' }}>Pending Bills</p>
                <h3 style={{ color: '#f59e0b', fontSize: '32px' }}>₹12,200.00</h3>
              </div>
              <div className="card" style={{ background: '#181c35', textAlign: 'center' }}>
                <p style={{ color: '#94a3b8' }}>Failed Txn</p>
                <h3 style={{ color: '#ef4444', fontSize: '32px' }}>3</h3>
              </div>
            </div>
            <div style={{ background: '#181c35', borderRadius: '25px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                    <th style={{ padding: '20px' }}>Transaction ID</th>
                    <th style={{ padding: '20px' }}>User</th>
                    <th style={{ padding: '20px' }}>Amount</th>
                    <th style={{ padding: '20px' }}>Date</th>
                    <th style={{ padding: '20px' }}>Status</th>
                    <th style={{ padding: '20px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '20px', color: '#94a3b8' }}>{p.id}</td>
                      <td style={{ padding: '20px' }}>{p.user}</td>
                      <td style={{ padding: '20px', fontWeight: 'bold' }}>{p.amount}</td>
                      <td style={{ padding: '20px' }}>{p.date}</td>
                      <td style={{ padding: '20px' }}>
                        <span style={{ color: p.status === 'Success' ? '#10b981' : p.status === 'Pending' ? '#f59e0b' : '#ef4444' }}>{p.status}</span>
                      </td>
                      <td style={{ padding: '20px', display: 'flex', gap: '15px' }}>
                        <button onClick={() => setEditingItem({ type: 'Payment', data: p })} title="Edit Transaction" style={{ color: '#8b5cf6', background: 'none', border: 'none', cursor: 'pointer' }}><Edit3 size={18} /></button>
                        {p.status === 'Pending' && (
                          <button 
                            onClick={() => approvePayment(p.id, p.user, p.amount)}
                            title="Approve Payment"
                            style={{ color: '#10b981', background: 'none', border: 'none', cursor: 'pointer' }}><CheckCircle size={18} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        );
      case 'Feedback':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ fontSize: '28px' }}>User Reviews & Feedback</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {feedbackList.map(f => (
                <div key={f.id} className="card" style={{ background: '#181c35', padding: '30px', position: 'relative' }}>
                  <button 
                    onClick={() => removeFeedback(f.id)}
                    style={{ position: 'absolute', top: '20px', right: '20px', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <Trash2 size={18} />
                  </button>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', paddingRight: '40px' }}>
                    <h4 style={{ color: '#fff' }}>{f.user}</h4>
                    <div style={{ color: '#f59e0b' }}>{'★'.repeat(f.rating)}</div>
                  </div>
                  <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>"{f.comment}"</p>
                </div>
              ))}
              {feedbackList.length === 0 && <p style={{ color: '#94a3b8', textAlign: 'center' }}>No feedback available.</p>}
            </div>
          </motion.div>
        );
      case 'Settings':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 style={{ fontSize: '28px', marginBottom: '25px' }}>Global System Settings</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              {/* Profile Section */}
              <div className="card" style={{ background: '#181c35', padding: '30px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '20px', color: '#8b5cf6' }}>Admin Profile</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  {adminAvatar ? (
                    <img src={adminAvatar} alt="Admin Avatar" style={{ width: '80px', height: '80px', borderRadius: '20px', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '80px', height: '80px', borderRadius: '20px', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '24px', fontWeight: 'bold' }}>AD</div>
                  )}
                  <div style={{ flex: 1 }}>
                    <input type="text" defaultValue="System Administrator" style={{ display: 'block', width: '100%', background: 'none', border: 'none', color: '#fff', fontSize: '20px', fontWeight: 'bold', marginBottom: '5px', padding: '5px' }} />
                    <p style={{ color: '#94a3b8' }}>Superuser Access • admin@caregate.system</p>
                  </div>
                  <label style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #8b5cf6', color: '#8b5cf6', background: 'none', cursor: 'pointer' }}>
                    Change Avatar
                    <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>

              {/* Notification Settings */}
              <div className="card" style={{ background: '#181c35', padding: '30px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '20px', color: '#8b5cf6' }}>System Notifications</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {[
                    { label: 'Critical System Alerts', desc: 'Notify on server downtime or security breaches' },
                    { label: 'New Doctor Registration', desc: 'Email when a new provider requests access' },
                    { label: 'Payment Failures', desc: 'Alert on failed financial transactions' }
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <div>
                        <p style={{ fontWeight: '600' }}>{item.label}</p>
                        <p style={{ fontSize: '12px', color: '#94a3b8' }}>{item.desc}</p>
                      </div>
                      <div style={{ width: '45px', height: '24px', background: '#8b5cf6', borderRadius: '20px', padding: '3px' }}>
                        <div style={{ width: '18px', height: '18px', background: '#fff', borderRadius: '50%', float: 'right' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security & System Section */}
              <div className="card" style={{ background: '#181c35', padding: '30px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '20px', color: '#8b5cf6' }}>Security & Maintenance</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <button onClick={saveAdminSettings} style={{ padding: '15px', background: 'rgba(139,92,246,0.1)', border: '1px solid #8b5cf6', color: '#fff', borderRadius: '12px', fontWeight: 'bold' }}>Change Admin Password</button>
                  <button onClick={saveAdminSettings} style={{ padding: '15px', background: 'rgba(236,72,153,0.1)', border: '1px solid #ec4899', color: '#fff', borderRadius: '12px', fontWeight: 'bold' }}>Backup System Data</button>
                </div>
              </div>

              <button 
                onClick={saveAdminSettings}
                style={{ padding: '18px', background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', color: '#fff', borderRadius: '50px', fontWeight: 'bold', fontSize: '16px', border: 'none', cursor: 'pointer', boxShadow: '0 10px 20px rgba(139,92,246,0.3)' }}
              >
                Save All Global Changes
              </button>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ background: '#0d0f1a', minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{ 
        width: '280px', background: '#12152a', borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', padding: '30px 20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '50px', padding: '0 10px' }}>
          <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>⚙️</div>
          <h2 style={{ fontSize: '20px', color: '#fff' }}>Admin Panel</h2>
        </div>

        <nav style={{ flex: 1 }}>
          {sidebarItems.map(item => (
            <button 
              key={item.label}
              onClick={() => setActiveTab(item.label)}
              style={{ 
                width: '100%', display: 'flex', alignItems: 'center', gap: '15px',
                padding: '15px 20px', borderRadius: '15px', marginBottom: '8px',
                background: activeTab === item.label ? 'rgba(139,92,246,0.1)' : 'transparent',
                color: activeTab === item.label ? '#8b5cf6' : '#94a3b8',
                fontWeight: activeTab === item.label ? '600' : '400',
                cursor: 'pointer', border: 'none'
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <button 
          onClick={() => navigate('/')}
          style={{ 
            width: '100%', display: 'flex', alignItems: 'center', gap: '15px',
            padding: '15px 20px', borderRadius: '15px', color: '#ef4444', marginTop: 'auto',
            cursor: 'pointer', background: 'none', border: 'none'
          }}>
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ 
          height: '80px', background: '#0d0f1a', borderBottom: '1px solid rgba(255,255,255,0.05)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px'
        }}>
          <div style={{ position: 'relative', width: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input type="text" placeholder="Search system logs..." style={{ 
              width: '100%', padding: '12px 12px 12px 45px', background: '#181c35', border: 'none', borderRadius: '50px', color: '#fff' 
            }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
            <Bell size={22} color="#94a3b8" />
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '14px', fontWeight: '600' }}>System Admin</p>
                <p style={{ fontSize: '12px', color: '#10b981' }}>Superuser</p>
              </div>
              {adminAvatar ? (
                <img src={adminAvatar} alt="Admin Avatar" style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: '#8b5cf6', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>AD</div>
              )}
            </div>
          </div>
        </header>

        <main style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </main>

        {/* Edit Modal */}
        {editingItem && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100000
          }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ width: '450px', background: '#12152a', borderRadius: '30px', border: '1px solid rgba(139,92,246,0.3)', padding: '40px' }}
            >
              <h2 style={{ marginBottom: '25px' }}>Edit {editingItem.type}</h2>
              <form onSubmit={editingItem.type === 'Doctor' ? handleEditDoctor : handleEditPayment}>
                {editingItem.type === 'Doctor' ? (
                  <>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Full Name</label>
                      <input name="name" required defaultValue={editingItem.data.name} style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Specialty</label>
                      <input name="specialty" required defaultValue={editingItem.data.specialty} style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Hospital</label>
                      <input name="hospital" required defaultValue={editingItem.data.hospital} style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Amount</label>
                      <input name="amount" required defaultValue={editingItem.data.amount} style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Status</label>
                      <select name="status" defaultValue={editingItem.data.status} style={{ width: '100%', padding: '12px', background: '#181c35', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}>
                        <option value="Success">Success</option>
                        <option value="Pending">Pending</option>
                        <option value="Failed">Failed</option>
                      </select>
                    </div>
                  </>
                )}
                <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                  <button type="button" onClick={() => setEditingItem(null)} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', color: '#fff' }}>Cancel</button>
                  <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', borderRadius: '10px', color: '#fff', fontWeight: 'bold' }}>Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Add Doctor Modal */}
        {showAddModal && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100000
          }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ width: '450px', background: '#12152a', borderRadius: '30px', border: '1px solid rgba(139,92,246,0.3)', padding: '40px' }}
            >
              <h2 style={{ marginBottom: '25px' }}>Register New Doctor</h2>
              <form onSubmit={handleAddDoctor}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Doctor Full Name</label>
                  <input name="name" required placeholder="e.g. Dr. Mathu Vadhani" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Specialty</label>
                  <input name="specialty" required placeholder="e.g. Neurologist" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Hospital Association</label>
                  <input name="hospital" required placeholder="e.g. KMCH Hospital" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }} />
                </div>
                <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(139,92,246,0.05)', borderRadius: '15px', border: '1px solid rgba(139,92,246,0.2)' }}>
                  <p style={{ fontSize: '12px', color: '#8b5cf6', marginBottom: '15px', fontWeight: 'bold' }}>LOGIN CREDENTIALS</p>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '13px' }}>Doctor Username</label>
                    <input name="username" required placeholder="e.g. docmathu" style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '13px' }}>Set Password</label>
                    <input name="password" required type="text" placeholder="e.g. password123" style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', color: '#fff' }}>Cancel</button>
                  <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', borderRadius: '10px', color: '#fff', fontWeight: 'bold' }}>Register Provider</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
