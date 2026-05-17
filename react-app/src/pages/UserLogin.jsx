import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Star, Send, MessageSquare, X } from 'lucide-react';

const UserLogin = () => {
  const navigate = useNavigate();
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const username = e.target[0].value;
    const password = e.target[1].value;

    try {
      const res = await fetch('http://localhost:5001/login-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('caregate_user', data.user.username);
        navigate("/user-dashboard");
      } else {
        alert("❌ Login Failed: " + data.error);
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("❌ Server connection failed");
    }
  };

  const submitFeedback = (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem('caregate_feedback') || '[]');
    const newF = {
      id: Date.now(),
      user: name || 'Guest User',
      comment: comment,
      rating: rating,
      date: new Date().toLocaleDateString()
    };
    localStorage.setItem('caregate_feedback', JSON.stringify([newF, ...existing]));
    alert("Thank you for your feedback! ❤️");
    setShowFeedback(false);
    setComment('');
    setName('');
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#0d0f1a',
      backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(139, 92, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(236, 72, 153, 0.1) 0%, transparent 50%)'
    }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ 
          width: '90%', maxWidth: '420px', textAlign: 'center', padding: '40px',
          background: '#181c35', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.05)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
        }}
      >
        <div style={{ fontSize: '70px', marginBottom: '20px', color: '#8b5cf6' }}>👤</div>
        <h2 style={{ color: '#fff', marginBottom: '25px', fontFamily: "'Outfit', sans-serif" }}>User Login</h2>
        <form onSubmit={handleLogin}>
          <input type="text" placeholder="Username" required style={{
            width: '100%', padding: '15px', margin: '12px 0', border: '1px solid rgba(255,255,255,0.1)', 
            borderRadius: '12px', fontSize: '16px', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none'
          }} />
          <input type="password" placeholder="Password" required style={{
            width: '100%', padding: '15px', margin: '12px 0', border: '1px solid rgba(255,255,255,0.1)', 
            borderRadius: '12px', fontSize: '16px', background: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none'
          }} />
          <button type="submit" style={{
            width: '100%', padding: '15px', marginTop: '20px', borderRadius: '50px', border: 'none',
            background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', color: 'white', fontSize: '18px',
            cursor: 'pointer', boxShadow: '0 4px 20px rgba(139,92,246,0.3)'
          }}>Login</button>
        </form>
        
        <div style={{ marginTop: '25px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ color: '#94a3b8' }}>
            Don't have an account? <a href="#" style={{ color: '#8b5cf6', fontWeight: 600 }}>Register</a>
          </div>
          <button 
            onClick={() => setShowFeedback(true)}
            style={{ 
              background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', padding: '10px', 
              borderRadius: '10px', border: '1px solid rgba(139,92,246,0.2)',
              cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' 
            }}
          >
            <MessageSquare size={14} /> Share Feedback
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showFeedback && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
          }}>
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              style={{ width: '400px', background: '#12152a', padding: '30px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ color: '#fff' }}>User Feedback</h3>
                <X style={{ cursor: 'pointer', color: '#94a3b8' }} onClick={() => setShowFeedback(false)} />
              </div>

              <form onSubmit={submitFeedback}>
                <div style={{ marginBottom: '15px' }}>
                  <input 
                    type="text"
                    required
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '12px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px' }}>
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star 
                      key={s} size={28} 
                      style={{ cursor: 'pointer' }}
                      fill={s <= rating ? '#f59e0b' : 'none'} 
                      color={s <= rating ? '#f59e0b' : '#334155'}
                      onClick={() => setRating(s)}
                    />
                  ))}
                </div>
                <textarea 
                  required
                  placeholder="Tell us about your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  style={{ width: '100%', padding: '15px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '15px', minHeight: '100px', outline: 'none', marginBottom: '20px' }}
                />
                <button type="submit" style={{ width: '100%', padding: '12px', background: '#8b5cf6', color: '#fff', borderRadius: '10px', border: 'none', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Send size={16} /> Submit Review
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserLogin;
