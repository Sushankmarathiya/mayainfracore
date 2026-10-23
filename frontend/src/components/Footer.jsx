import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Phone, Mail, MapPin, ShieldCheck, Clock } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Column 1: Brand */}
        <div>
          <div className="brand-logo" style={{ color: '#ffffff', marginBottom: '16px' }}>
            <div className="brand-logo-badge">
              <Building2 size={22} />
            </div>
            <span>MAYA INFRACORE</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '20px', lineHeight: '1.7' }}>
            Maya Infracore is a premier real estate development and advisory firm delivering architectural excellence, luxury residential estates, and grade-A commercial complexes across India.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <span className="badge badge-gold">RERA Registered</span>
            <span className="badge badge-success">ISO 9001:2026</span>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 style={{ color: '#ffffff', marginBottom: '18px', fontSize: '1.1rem' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <li><Link to="/properties" style={{ color: '#94a3b8', transition: 'color 0.2s' }}>Explore Listings</Link></li>
            <li><Link to="/properties?propertyType=Apartment" style={{ color: '#94a3b8' }}>Luxury Apartments</Link></li>
            <li><Link to="/properties?propertyType=Villa" style={{ color: '#94a3b8' }}>Private Villas</Link></li>
            <li><Link to="/properties?propertyType=Penthouse" style={{ color: '#94a3b8' }}>Signature Penthouses</Link></li>
            <li><Link to="/chat" style={{ color: '#94a3b8' }}>Live Support Chat</Link></li>
          </ul>
        </div>

        {/* Column 3: Corporate Portals */}
        <div>
          <h4 style={{ color: '#ffffff', marginBottom: '18px', fontSize: '1.1rem' }}>Administration</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <li><Link to="/login" style={{ color: '#94a3b8' }}>Client OTP Login</Link></li>
            <li><Link to="/login" style={{ color: '#94a3b8' }}>Admin Portal Access</Link></li>
            <li><Link to="/admin" style={{ color: '#94a3b8' }}>Property Management</Link></li>
            <li><Link to="/admin/main" style={{ color: '#94a3b8' }}>Main Admin Audit Console</Link></li>
          </ul>
        </div>

        {/* Column 4: Contact */}
        <div>
          <h4 style={{ color: '#ffffff', marginBottom: '18px', fontSize: '1.1rem' }}>Headquarters</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem', color: '#94a3b8' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <MapPin size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>Tower 1, Maya Infracore Plaza, Worli, Mumbai 400018</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Phone size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>+91 22 8900 1200 / +91 98765 43210</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Mail size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>concierge@mayainfracore.com</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Clock size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>Mon - Sat: 9:00 AM - 8:00 PM IST</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div>© {new Date().getFullYear()} Maya Infracore Pvt. Ltd. All rights reserved.</div>
        <div style={{ display: 'flex', gap: '20px' }}>
          <a href="#privacy" style={{ color: '#94a3b8' }}>Privacy Policy</a>
          <a href="#terms" style={{ color: '#94a3b8' }}>Terms of Service</a>
          <a href="#rera" style={{ color: '#94a3b8' }}>RERA Disclosures</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

