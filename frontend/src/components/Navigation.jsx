import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Building2, Heart, MessageSquare, Shield, User, LogOut, ChevronDown, Bell } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import NotificationCenter from './NotificationCenter';

const Navigation = () => {
  const { user, admin, role, isAuthenticated, isAdmin, isMainAdmin, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <div className="brand-logo-badge">
            <Building2 size={22} />
          </div>
          <div>
            <span>MAYA</span> <span style={{ color: 'var(--accent)', fontWeight: '400' }}>INFRACORE</span>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/properties" className={`nav-link ${isActive('/properties') ? 'active' : ''}`}>
            Properties
          </Link>

          {isAuthenticated && !isAdmin && (
            <Link to="/saved" className={`nav-link ${isActive('/saved') ? 'active' : ''}`}>
              <Heart size={16} /> Saved
            </Link>
          )}

          <Link to="/chat" className={`nav-link ${isActive('/chat') ? 'active' : ''}`}>
            <MessageSquare size={16} /> Support Chat
          </Link>

          {/* Admin Navigation Links */}
          {isAdmin && (
            <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
              <Shield size={16} /> Admin Portal
            </Link>
          )}

          {isMainAdmin && (
            <Link to="/admin/main" className={`nav-link ${isActive('/admin/main') ? 'active' : ''}`} style={{ color: '#b45309', fontWeight: '700' }}>
              👑 Main Admin
            </Link>
          )}
        </div>

        {/* Actions (Notification + User / Admin Login) */}
        <div className="nav-actions">
          {/* Notification Center */}
          <NotificationCenter />

          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                  {(admin ? admin.name : user.name || 'U').charAt(0).toUpperCase()}
                </div>
                <span style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {admin ? admin.name : user.name || user.phone}
                </span>
                <ChevronDown size={14} />
              </button>

              {userDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '44px',
                    right: '0',
                    background: '#ffffff',
                    boxShadow: 'var(--shadow-xl)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    width: '210px',
                    zIndex: 100,
                    overflow: 'hidden'
                  }}
                >
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', background: '#f8fafc' }}>
                    <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{admin ? admin.name : user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {admin ? `${admin.role === 'main_admin' ? 'Main Admin' : 'Admin'} (${admin.department})` : user.phone}
                    </div>
                  </div>

                  {!isAdmin && (
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid #f1f5f9' }}
                    >
                      <User size={15} /> My Profile
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid #f1f5f9' }}
                    >
                      <Shield size={15} /> Admin Dashboard
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--danger)', width: '100%', background: 'transparent', textAlign: 'left' }}
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-accent btn-sm">
              Sign In / Register
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

