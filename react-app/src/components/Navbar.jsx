import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (id) => {
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/' + id); // Standard hash link behavior
      // Or navigate to '/' and then scroll
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <nav style={{
      width: '100%',
      padding: '20px 8%',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: 'rgba(13, 21, 26, 0.8)',
      backdropFilter: 'blur(20px)',
      position: 'sticky',
      top: 0,
      zIndex: 999,
      borderBottom: '1px solid rgba(255,255,255,0.08)'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '15px', color: 'white', fontSize: '30px', fontWeight: '700' }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '15px',
          background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '30px',
          fontWeight: 'bold',
          color: 'white',
          boxShadow: '0 0 20px rgba(139,92,246,0.3)'
        }}>
          <Activity size={30} />
        </div>
        CareGate+
      </Link>
      <ul style={{ display: 'flex', listStyle: 'none', gap: '35px' }}>
        <li><Link to="/" style={{ color: 'white', fontSize: '18px', textDecoration: 'none' }}>Home</Link></li>
        <li><button onClick={() => handleNavClick('features')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}>Features</button></li>
        <li><button onClick={() => handleNavClick('hospitals')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}>Hospitals</button></li>
        <li><button onClick={() => handleNavClick('doctors')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}>Doctors</button></li>
        <li><Link to="/login" style={{ color: 'white', fontSize: '18px', textDecoration: 'none' }}>Login</Link></li>
      </ul>
    </nav>
  );
};

export default Navbar;
