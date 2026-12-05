import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Heart, Bot, Shield, User, LogOut, ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import NotificationCenter from './NotificationCenter';
import { LUXURY_EASE, SPRING_SNAPPY } from './MotionPrimitives';

const Navigation = () => {
  const { user, admin, isAuthenticated, isAdmin, isMainAdmin, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const NavLinkItem = ({ to, children, style = {} }) => {
    const active = isActive(to);
    return (
      <Link
        to={to}
        className={`nav-link ${active ? 'active' : ''}`}
        style={{ position: 'relative', paddingBottom: '4px', ...style }}
      >
        {children}
        {active && (
          <motion.span
            layoutId="nav-active-underline"
            transition={SPRING_SNAPPY}
            style={{
              position: 'absolute',
              bottom: '-2px',
              left: 0,
              right: 0,
              height: '2.5px',
              borderRadius: '9999px',
              background: 'linear-gradient(90deg, #d97706, #fbbf24)'
            }}
          />
        )}
      </Link>
    );
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
            transition={{ duration: 0.45 }}
            className="brand-logo-badge"
          >
            <Building2 size={22} />
          </motion.div>
          <div>
            <span>MAYA</span> <span style={{ color: 'var(--accent)', fontWeight: '400' }}>INFRACORE</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="nav-links">
          <NavLinkItem to="/">Home</NavLinkItem>
          <NavLinkItem to="/properties">Properties</NavLinkItem>

          {isAuthenticated && !isAdmin && (
            <NavLinkItem to="/saved">
              <Heart size={16} /> Saved
            </NavLinkItem>
          )}

          <NavLinkItem to="/chat">
            <Bot size={16} /> AI Assistant
          </NavLinkItem>

          {isAdmin && (
            <NavLinkItem to="/admin">
              <Shield size={16} /> Admin Portal
            </NavLinkItem>
          )}

          {isMainAdmin && (
            <NavLinkItem to="/admin/main" style={{ color: '#b45309', fontWeight: '700' }}>
              👑 Main Admin
            </NavLinkItem>
          )}
        </div>

        {/* Actions */}
        <div className="nav-actions">
          <NotificationCenter />

          {isAuthenticated ? (
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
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
                <motion.span
                  animate={{ rotate: userDropdownOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ display: 'inline-flex' }}
                >
                  <ChevronDown size={14} />
                </motion.span>
              </motion.button>

              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: LUXURY_EASE }}
                    style={{
                      position: 'absolute',
                      top: '44px',
                      right: '0',
                      background: '#ffffff',
                      boxShadow: 'var(--shadow-xl)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      width: '220px',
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
                      <>
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid #f1f5f9' }}
                        >
                          <User size={15} /> My Profile
                        </Link>
                        <Link
                          to="/saved"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid #f1f5f9' }}
                        >
                          <Heart size={15} /> Saved Properties
                        </Link>
                      </>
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
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="btn btn-accent btn-sm">
              Sign In / Register
            </Link>
          )}

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="mobile-nav-drawer"
            style={{ overflow: 'hidden' }}
          >
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>
            <Link to="/properties" className={`nav-link ${isActive('/properties') ? 'active' : ''}`}>
              Properties
            </Link>
            {isAuthenticated && !isAdmin && (
              <Link to="/saved" className={`nav-link ${isActive('/saved') ? 'active' : ''}`}>
                <Heart size={16} /> Saved Properties
              </Link>
            )}
            <Link to="/chat" className={`nav-link ${isActive('/chat') ? 'active' : ''}`}>
              <Bot size={16} /> AI Assistant
            </Link>
            {isAdmin && (
              <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
                <Shield size={16} /> Admin Portal
              </Link>
            )}
            {isMainAdmin && (
              <Link to="/admin/main" className={`nav-link ${isActive('/admin/main') ? 'active' : ''}`} style={{ color: '#b45309', fontWeight: '700' }}>
                👑 Main Admin Control
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navigation;
