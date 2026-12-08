import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Heart, Bot, Shield, User, LogOut,
  ChevronDown, Menu, X, Sun, Moon, Clock
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import NotificationCenter from './NotificationCenter';
import { LUXURY_EASE, SPRING_SNAPPY } from './MotionPrimitives';

const Navigation = () => {
  const { user, admin, isAuthenticated, isAdmin, isMainAdmin, logout } = useAuth();
  const { themeMode, isDark, formattedTime, cycleThemeMode } = useTheme();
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

  const themeLabel =
    themeMode === 'auto'
      ? `Auto (${isDark ? 'Night' : 'Day'})`
      : themeMode === 'day'
        ? 'Bright Day'
        : 'Dark Night';

  const ThemeIcon = themeMode === 'auto' ? (isDark ? Moon : Sun) : themeMode === 'day' ? Sun : Moon;

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0], scale: 1.07 }}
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
            <NavLinkItem to="/admin/main" style={{ color: 'var(--accent)', fontWeight: '700' }}>
              👑 Main Admin
            </NavLinkItem>
          )}
        </div>

        {/* Actions: Theme Toggle + Notifications + Account */}
        <div className="nav-actions">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={cycleThemeMode}
            className="theme-toggle-pill"
            title={`Theme Mode: ${themeLabel} • Local Time ${formattedTime} (Click to switch: Auto → Day → Night)`}
            aria-label="Switch day or night theme"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={`${themeMode}-${isDark}`}
                initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'inline-flex', color: 'var(--accent)' }}
              >
                <ThemeIcon size={15} />
              </motion.span>
            </AnimatePresence>
            <span>{themeLabel}</span>
            {themeMode === 'auto' && (
              <Clock size={12} style={{ color: 'var(--text-muted)' }} />
            )}
          </motion.button>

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
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}>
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
                      background: 'var(--bg-card)',
                      boxShadow: 'var(--shadow-xl)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      width: '220px',
                      zIndex: 100,
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                      <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-heading)' }}>{admin ? admin.name : user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {admin ? `${admin.role === 'main_admin' ? 'Main Admin' : 'Admin'} (${admin.department})` : user.phone}
                      </div>
                    </div>

                    {!isAdmin && (
                      <>
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)' }}
                        >
                          <User size={15} /> My Profile
                        </Link>
                        <Link
                          to="/saved"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)' }}
                        >
                          <Heart size={15} /> Saved Properties
                        </Link>
                      </>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)' }}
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
              <Link to="/admin/main" className={`nav-link ${isActive('/admin/main') ? 'active' : ''}`} style={{ color: 'var(--accent)', fontWeight: '700' }}>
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
