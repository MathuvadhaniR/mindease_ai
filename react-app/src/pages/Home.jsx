import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Hospital, User, Calendar, Phone, Mail, MapPin, ChevronDown, ChevronUp, LogIn, UserCircle, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { doctors, hospitals } from '../data/doctors';

const Home = () => {
  const [showContact, setShowContact] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); 
  const [patientData, setPatientData] = useState({
    name: '',
    age: '',
    gender: '',
    date: '',
    phone: ''
  });
  const navigate = useNavigate();

  const handleSendOTP = async () => {
    if (!email) return alert("Enter email");
    setOtp(''); // Clear any previous OTP
    try {
      const res = await fetch('http://localhost:5001/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.success) {
        setStep(2);
        alert("OTP sent to your email!");
      } else {
        alert("Failed to send OTP: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  const handleVerifyOTP = async () => {
    try {
      console.log("Attempting verification and booking...");
      const res = await fetch('http://localhost:5001/verify-and-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          otp,
          appointmentData: {
            ...patientData,
            email,
            doctor: selectedDoctor?.name,
            hospital: selectedDoctor?.hospital
          }
        })
      });
      const data = await res.json();
      
      if (data.success) {
        alert("Verification Successful! Appointment Confirmed ✅");
        setShowLoginModal(false);
        setStep(1);
        setPatientData({ name: '', age: '', gender: '', date: '', phone: '' });
        setEmail('');
        setOtp('');
      } else {
        alert(data.error || "Invalid OTP");
      }
    } catch (err) {
      console.error("Booking process failed:", err);
      alert("Error: Could not complete the booking. Please check if the server is running.");
    }
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    { icon: <Shield size={40} />, title: "OTP Authentication", text: "Secure patient verification system." },
    { icon: <Hospital size={40} />, title: "Hospital Integration", text: "Multiple hospitals integrated together." },
    { icon: <User size={40} />, title: "Doctors", text: "Find specialist doctors instantly." },
    { icon: <Calendar size={40} />, title: "Appointments", text: "Book appointments with live slots." },
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero" style={{
        minHeight: '90vh',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '70px 8%',
        background: 'radial-gradient(circle at 0% 0%, rgba(139, 92, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(236, 72, 153, 0.1) 0%, transparent 50%)'
      }}>
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="hero-text" style={{ width: '50%' }}
        >
          <h1 style={{ fontSize: '72px', lineHeight: '1.1', marginBottom: '25px', color: '#fff', fontFamily: "'Outfit', sans-serif" }}>
            <span style={{ color: '#ec4899' }}>Smart</span> <span style={{ color: '#8b5cf6' }}>Healthcare</span> <span style={{ color: '#ec4899' }}>Application</span>
          </h1>
          <p style={{ fontSize: '24px', lineHeight: '1.6', marginBottom: '35px', color: '#94a3b8' }}>
            Secure OTP based healthcare appointment booking platform.
          </p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(139,92,246,0.6)' }}
              whileTap={{ scale: 0.95 }}
              animate={{ boxShadow: ['0 4px 20px rgba(139,92,246,0.4)', '0 4px 40px rgba(139,92,246,0.7)', '0 4px 20px rgba(139,92,246,0.4)'] }}
              transition={{ duration: 2, repeat: Infinity }}
              onClick={() => scrollToSection('doctors')}
              className="hero-btn" style={{
                padding: '18px 45px',
                borderRadius: '50px',
                border: 'none',
                background: 'linear-gradient(90deg, #8b5cf6, #ec4899)',
                color: 'white',
                fontSize: '20px',
                cursor: 'pointer',
                fontWeight: '600'
              }}>
              Book Appointment
            </motion.button>
          </div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="hero-image" style={{ width: '42%', position: 'relative' }}
        >
          {/* Creative Element: Glowing Aura */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, transparent 70%)',
            filter: 'blur(40px)',
            zIndex: -1
          }}></div>

          <img src="https://cdn-icons-png.flaticon.com/512/2966/2966486.png" alt="Healthcare" style={{ width: '100%', filter: 'drop-shadow(0 0 30px rgba(139,92,241,0.2))' }} />

          {/* Creative Element: Floating Status Badges */}
          <motion.div 
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: 'absolute', top: '10%', right: '-10%',
              background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
              padding: '12px 20px', borderRadius: '15px', border: '1px solid rgba(139,92,246,0.3)',
              display: 'flex', alignItems: 'center', gap: '10px'
            }}
          >
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
            <span style={{ fontSize: '14px', fontWeight: '500' }}>AI Assistant Online</span>
          </motion.div>

          <motion.div 
            animate={{ y: [0, 15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            style={{
              position: 'absolute', bottom: '20%', left: '-15%',
              background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
              padding: '12px 20px', borderRadius: '15px', border: '1px solid rgba(236,72,153,0.3)',
              display: 'flex', alignItems: 'center', gap: '10px'
            }}
          >
            <Shield size={18} color="#ec4899" />
            <span style={{ fontSize: '14px', fontWeight: '500' }}>256-bit Secure</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ padding: '100px 8%', background: '#12152a' }}>
        <h2 className="section-title" style={{ color: '#fff', textAlign: 'center', fontSize: '48px', marginBottom: '60px' }}>Core Features</h2>
        <div className="grid-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '35px' }}>
          {features.map((f, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ 
                y: -15, 
                borderColor: '#8b5cf6',
                boxShadow: '0 0 30px rgba(139,92,246,0.3)'
              }}
              key={i} className="card" style={{ 
                textAlign: 'center', 
                background: '#181c35', 
                padding: '40px 30px', 
                borderRadius: '30px', 
                border: '1px solid rgba(255,255,255,0.05)',
                color: '#fff',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Decorative corner glow */}
              <div style={{
                position: 'absolute', top: '-20px', right: '-20px', width: '60px', height: '60px',
                background: 'rgba(139,92,246,0.1)', filter: 'blur(20px)', borderRadius: '50%'
              }}></div>

              <div style={{ fontSize: '55px', marginBottom: '20px', color: '#8b5cf6' }}>{f.icon}</div>
              <h3 style={{ fontSize: '24px', marginBottom: '12px' }}>{f.title}</h3>
              <p style={{ color: '#94a3b8', lineHeight: '1.6' }}>{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Hospitals Section */}
      <section id="hospitals" style={{ padding: '100px 8%', background: '#0d0f1a' }}>
        <h2 className="section-title" style={{ color: '#fff', textAlign: 'center', fontSize: '48px', marginBottom: '60px' }}>Partner Hospitals</h2>
        <div className="grid-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px' }}>
          {hospitals.map((h, i) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05, borderColor: '#ec4899' }}
              key={h.id} className="card" style={{ 
                textAlign: 'center', 
                background: 'rgba(255,255,255,0.02)', 
                backdropFilter: 'blur(10px)',
                padding: '35px', 
                borderRadius: '25px', 
                border: '1px solid rgba(255,255,255,0.05)',
                color: '#fff' 
              }}>
              <div style={{
                width: '100px', height: '100px', background: 'rgba(255,255,255,0.03)',
                borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center',
                margin: '0 auto 20px', border: '1px solid rgba(236,72,153,0.2)'
              }}>
                <img src={h.image} alt={h.name} style={{ width: '60px', filter: 'drop-shadow(0 0 10px rgba(236,72,153,0.3))' }} />
              </div>
              <h3 style={{ fontSize: '22px', marginBottom: '10px' }}>{h.name}</h3>
              <p style={{ color: '#94a3b8' }}>{h.location}</p>
              <div style={{ marginTop: '15px', fontSize: '12px', color: '#ec4899', fontWeight: 'bold', letterSpacing: '1px' }}>CERTIFIED PARTNER</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Available Doctors Section */}
      <section id="doctors" style={{ padding: '90px 8%', background: '#12152a', textAlign: 'center' }}>
        <h2 className="section-title" style={{ color: '#fff', fontSize: '48px', marginBottom: '60px' }}>Available Doctors</h2>
        <div className="grid-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', marginBottom: '60px' }}>
          {doctors.map((d, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.02, borderColor: '#8b5cf6', background: 'rgba(139,92,246,0.05)' }}
              onClick={() => {
                setSelectedDoctor(d);
                setStep(1);
                setOtp('');
                setShowLoginModal(true);
              }}
              key={d.id} className="card" style={{ 
                cursor: 'pointer', 
                background: '#181c35', 
                padding: '30px', 
                borderRadius: '25px', 
                border: '1px solid rgba(255,255,255,0.05)',
                color: '#fff',
                textAlign: 'left',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'absolute', top: '20px', right: '20px',
                display: 'flex', alignItems: 'center', gap: '5px',
                background: 'rgba(16,185,129,0.1)', padding: '5px 12px',
                borderRadius: '20px', border: '1px solid rgba(16,185,129,0.3)'
              }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 'bold' }}>LIVE</span>
              </div>

              <h3 style={{ color: '#ec4899', fontSize: '24px', marginBottom: '10px' }}>{d.name}</h3>
              <p style={{ color: '#94a3b8', marginBottom: '5px' }}><b>Specialist:</b> {d.specialist}</p>
              <p style={{ color: '#94a3b8' }}><b>Hospital:</b> {d.hospital}</p>
              
              <div style={{ 
                marginTop: '20px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <span style={{ fontSize: '13px', color: '#8b5cf6' }}>Book Slot</span>
                <Calendar size={18} color="#8b5cf6" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* SINGLE LOGIN BUTTON AFTER DOCTORS */}
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/login')}
          style={{
            padding: '20px 60px',
            borderRadius: '50px',
            border: 'none',
            background: 'linear-gradient(90deg, #8b5cf6, #ec4899)',
            color: 'white',
            fontSize: '22px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 10px 30px rgba(139, 92, 246, 0.4)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <LogIn size={24} /> Access Portals (Login)
        </motion.button>
      </section>



      {/* Contact Section */}
      <section style={{ padding: '80px 8%', background: '#0d0f1a' }}>
        <div 
          onClick={() => setShowContact(!showContact)}
          style={{
            background: 'rgba(139,92,246,0.1)',
            padding: '25px',
            borderRadius: '20px',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '28px',
            fontWeight: '600',
            color: '#fff',
            border: '1px solid rgba(139,92,246,0.2)'
          }}
        >
          <span>📩 Contact Us</span>
          {showContact ? <ChevronUp /> : <ChevronDown />}
        </div>
        {showContact && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            style={{ marginTop: '20px', background: '#181c35', padding: '30px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', color: '#94a3b8' }}
          >
            <p style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}><Phone size={20} /> +91 9876543210</p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}><Mail size={20} /> support@caregate.com</p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><MapPin size={20} /> Coimbatore, Tamil Nadu</p>
          </motion.div>
        )}
      </section>

      {/* Appointment Modal (Placeholder for logic) */}
      {showLoginModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10000
        }}>
          <div className="card" style={{ 
            width: '420px', position: 'relative', background: '#12152a', 
            border: '1px solid rgba(139,92,246,0.3)', color: '#fff', padding: '35px', borderRadius: '25px' 
          }}>
            <span 
              onClick={() => setShowLoginModal(false)}
              style={{ position: 'absolute', right: '20px', top: '15px', cursor: 'pointer', fontSize: '22px' }}
            >✖</span>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '15px' }}>Patient Verification</h2>
            <p style={{ color: '#94a3b8', marginBottom: '20px' }}>Booking for: <b style={{ color: '#fff' }}>{selectedDoctor?.name}</b></p>
            
            {step === 1 ? (
              <>
                <input 
                  type="text" 
                  placeholder="Full Name" 
                  value={patientData.name}
                  onChange={(e) => setPatientData({...patientData, name: e.target.value})}
                  style={{ width: '100%', padding: '15px', margin: '8px 0', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none' }} 
                />
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="number" 
                    placeholder="Age" 
                    value={patientData.age}
                    onChange={(e) => setPatientData({...patientData, age: e.target.value})}
                    style={{ width: '40%', padding: '15px', margin: '8px 0', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none' }} 
                  />
                  <select 
                    value={patientData.gender}
                    onChange={(e) => setPatientData({...patientData, gender: e.target.value})}
                    style={{ width: '60%', padding: '15px', margin: '8px 0', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none' }}>
                    <option value="">Select Gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                {/* CALENDAR PICKER */}
                <div style={{ textAlign: 'left', margin: '8px 0' }}>
                  <label style={{ fontSize: '13px', color: '#94a3b8', marginLeft: '5px' }}>Preferred Appointment Date</label>
                  <input 
                    type="date" 
                    value={patientData.date}
                    onChange={(e) => setPatientData({...patientData, date: e.target.value})}
                    style={{ 
                      width: '100%', padding: '15px', marginTop: '5px', borderRadius: '12px', 
                      border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', 
                      color: '#fff', outline: 'none', colorScheme: 'dark' 
                    }} 
                  />
                </div>
                <input 
                  type="email" 
                  placeholder="Email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '15px', margin: '8px 0', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none' }} 
                />
                <input 
                  type="text" 
                  placeholder="Phone Number" 
                  value={patientData.phone}
                  onChange={(e) => setPatientData({...patientData, phone: e.target.value})}
                  style={{ width: '100%', padding: '15px', margin: '8px 0', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff' }} 
                />
                <button 
                  onClick={handleSendOTP}
                  style={{ 
                    width: '100%', marginTop: '20px', padding: '15px', borderRadius: '15px', border: 'none',
                    background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', color: '#fff', fontWeight: 600, cursor: 'pointer'
                  }}>
                  Generate OTP
                </button>
              </>
            ) : (
              <>
                <p style={{ margin: '15px 0', color: '#94a3b8' }}>Enter the 4-digit OTP sent to {email}</p>
                <input 
                  key="otp-input"
                  id="otp"
                  name="otp"
                  type="tel" 
                  autoFocus
                  maxLength={4}
                  placeholder="Enter OTP" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleVerifyOTP();
                    }
                  }}
                  style={{ width: '100%', padding: '15px', textAlign: 'center', fontSize: '24px', letterSpacing: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none' }} 
                />
                <button 
                  onClick={handleVerifyOTP}
                  style={{ 
                    width: '100%', marginTop: '20px', padding: '15px', borderRadius: '15px', border: 'none',
                    background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', color: '#fff', fontWeight: 600, cursor: 'pointer'
                  }}>
                  Verify & Confirm
                </button>
                <button 
                  onClick={() => setStep(1)}
                  style={{ width: '100%', marginTop: '10px', background: 'transparent', color: '#8b5cf6', fontWeight: 600, border: 'none', cursor: 'pointer' }}>
                  Back to Details
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
