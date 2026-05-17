import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5001/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (data.success) {
        alert("✅ Welcome back, Administrator.");
        navigate("/admin-dashboard");
      } else {
        alert("❌ Login Failed: " + data.error);
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("❌ Server connection failed");
    }
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#0d0f1a',
      background: 'radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 80%)'
    }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ 
          width: '90%', maxWidth: '400px', textAlign: 'center', padding: '40px',
          background: '#181c35', borderRadius: '30px', border: '1px solid rgba(139,92,246,0.3)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
        }}
      >
        <div style={{ 
          width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(139,92,246,0.1)', 
          display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px', color: '#8b5cf6'
        }}>
          <ShieldCheck size={40} />
        </div>
        <h2 style={{ color: '#fff', marginBottom: '10px' }}>System Admin</h2>
        <p style={{ color: '#94a3b8', marginBottom: '30px', fontSize: '14px' }}>Authorized personnel only</p>
        
        <form onSubmit={handleLogin}>
          <div style={{ position: 'relative', marginBottom: '15px' }}>
            <User size={20} style={{ position: 'absolute', left: '15px', top: '15px', color: '#94a3b8' }} />
            <input 
              type="text" 
              placeholder="Admin ID" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
              style={{
                width: '100%', padding: '15px 15px 15px 45px', 
                background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', 
                color: '#fff', borderRadius: '12px', fontSize: '15px'
              }} 
            />
          </div>
          
          <div style={{ position: 'relative', marginBottom: '25px' }}>
            <Lock size={20} style={{ position: 'absolute', left: '15px', top: '15px', color: '#94a3b8' }} />
            <input 
              type="password" 
              placeholder="Security Key" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              style={{
                width: '100%', padding: '15px 15px 15px 45px', 
                background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', 
                color: '#fff', borderRadius: '12px', fontSize: '15px'
              }} 
            />
          </div>

          <button type="submit" style={{
            width: '100%', padding: '15px', borderRadius: '50px', border: 'none',
            background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', color: 'white', 
            fontSize: '16px', fontWeight: 'bold', cursor: 'pointer',
            boxShadow: '0 5px 15px rgba(139,92,246,0.4)'
          }}>Authenticate</button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
