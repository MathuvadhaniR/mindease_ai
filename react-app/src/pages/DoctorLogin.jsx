import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Stethoscope, Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DoctorLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5001/login-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('caregate_doctor', JSON.stringify({ username, name: data.doctor.name, specialty: data.doctor.specialty, hospital: data.doctor.hospital }));
        alert(`Welcome back, ${data.doctor.name}! ✅`);
        navigate("/doctor-dashboard");
      } else {
        alert("❌ Login Failed: " + data.error + "\n\n⚠️ If you believe this is a mistake, contact your Hospital Administrator.");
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
      background: 'linear-gradient(135deg, #e0f7fa, #ffffff)'
    }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card" style={{ width: '90%', maxWidth: '400px', textAlign: 'center', padding: '40px' }}
      >
        <div style={{ 
          width: '80px', height: '80px', borderRadius: '50%', background: '#e0f2f1', 
          display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px', color: '#00695c'
        }}>
          <Stethoscope size={40} />
        </div>
        <h2 style={{ color: '#00695c', marginBottom: '25px' }}>Doctor Login</h2>
        
        <form onSubmit={handleLogin}>
          <div style={{ position: 'relative', marginBottom: '15px' }}>
            <User size={20} style={{ position: 'absolute', left: '15px', top: '15px', color: '#666' }} />
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
              style={{
                width: '100%', padding: '15px 15px 15px 45px', border: '1px solid #ccc', borderRadius: '12px', fontSize: '16px'
              }} 
            />
          </div>
          
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <Lock size={20} style={{ position: 'absolute', left: '15px', top: '15px', color: '#666' }} />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              style={{
                width: '100%', padding: '15px 15px 15px 45px', border: '1px solid #ccc', borderRadius: '12px', fontSize: '16px'
              }} 
            />
          </div>

          <button type="submit" style={{
            width: '100%', padding: '15px', borderRadius: '50px', border: 'none', cursor: 'pointer',
            background: 'linear-gradient(90deg, #00695c, #00acc1)', color: 'white', fontSize: '18px', fontWeight: '600'
          }}>Login</button>
        </form>
        
        <div style={{ marginTop: '20px', color: '#666', fontSize: '14px' }}>
          Forgot password? <a href="#" style={{ color: '#00695c' }}>Reset here</a>
        </div>
      </motion.div>
    </div>
  );
};

export default DoctorLogin;

