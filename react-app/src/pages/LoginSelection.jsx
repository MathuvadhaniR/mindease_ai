import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Stethoscope, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

const LoginSelection = () => {
  const navigate = useNavigate();

  const options = [
    {
      icon: <User size={65} />,
      title: "User Login",
      text: "Patients can access appointments, medical history and chatbot support.",
      path: "/user-login"
    },
    {
      icon: <Stethoscope size={65} />,
      title: "Doctor Login",
      text: "Doctors can manage patients, appointments and schedules.",
      path: "/doctor-login"
    },
    {
      icon: <Settings size={65} />,
      title: "Admin Login",
      text: "Admins can manage hospitals, analytics and complete system controls.",
      path: "/admin-dashboard"
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#0d0f1a',
      background: 'radial-gradient(circle at 0% 0%, rgba(139, 92, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(236, 72, 153, 0.1) 0%, transparent 50%)',
      padding: '40px 0'
    }}>
      <div className="grid-container" style={{ maxWidth: '1000px', width: '90%' }}>
        {options.map((opt, i) => (
          <motion.div 
            key={i}
            whileHover={{ y: -10, borderColor: '#8b5cf6' }}
            onClick={() => navigate(opt.path)}
            style={{ 
              textAlign: 'center', cursor: 'pointer', padding: '40px 30px',
              background: '#181c35', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.05)',
              transition: '0.3s', boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}
          >
            <div style={{ color: '#8b5cf6', marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
              {opt.icon}
            </div>
            <h2 style={{ color: '#fff', marginBottom: '15px', fontFamily: "'Outfit', sans-serif" }}>{opt.title}</h2>
            <p style={{ color: '#94a3b8', marginBottom: '25px', lineHeight: '1.6' }}>{opt.text}</p>
            <button style={{
              padding: '14px 30px',
              borderRadius: '50px',
              border: 'none',
              background: 'linear-gradient(90deg, #8b5cf6, #ec4899)',
              color: 'white',
              cursor: 'pointer',
              fontWeight: '600'
            }}>Open Portal</button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default LoginSelection;
