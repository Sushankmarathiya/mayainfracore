import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Lock, Mail, Shield, CheckCircle, ArrowRight, User, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import * as authService from '../services/auth';
import { LUXURY_EASE, SPRING_SNAPPY } from '../components/MotionPrimitives';

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('user'); // 'user' | 'admin'
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');

  // Admin credentials state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { loginWithOTP, loginAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect destination after login
  const from = location.state?.from?.pathname || '/';

  // Handle Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setLoading(true);
      const res = await authService.sendOTP(phone);
      if (res.success) {
        setOtpSent(true);
        if (res.otp) {
          setDevOtp(res.otp);
          setSuccessMsg(`OTP sent successfully! Demo OTP code: ${res.otp}`);
        } else {
          setSuccessMsg('OTP code sent successfully to your mobile.');
        }
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp || otp.length < 4) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      setLoading(true);
      const res = await loginWithOTP({ phone, otp, name });
      if (res.success) {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Admin Email/Password Login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!adminEmail || !adminPassword) {
      setError('Please provide your admin email and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await loginAdmin({ email: adminEmail, password: adminPassword });
      if (res.success) {
        if (res.admin.role === 'main_admin') {
          navigate('/admin/main', { replace: true });
        } else {
          navigate('/admin', { replace: true });
        }
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid credentials or inactive admin account.');
    } finally {
      setLoading(false);
    }
  };

  // Fast demo filler
  const fillUserDemo = () => {
    setActiveTab('user');
    setPhone('+919876543210');
    setName('Rohan Verma');
    setOtp('123456');
    setOtpSent(true);
    setDevOtp('123456');
    setError('');
    setSuccessMsg('Demo credentials loaded: Mobile +919876543210 & OTP 123456');
  };

  const fillMainAdminDemo = () => {
    setActiveTab('admin');
    setAdminEmail('admin@mayainfracore.com');
    setAdminPassword('Admin@123456');
    setError('');
    setSuccessMsg('Demo credentials loaded for Main Admin');
  };

  const fillAgentDemo = () => {
    setActiveTab('admin');
    setAdminEmail('agent.sharma@mayainfracore.com');
    setAdminPassword('Agent@123456');
    setError('');
    setSuccessMsg('Demo credentials loaded for Property Admin / Agent');
  };

  return (
    <div className="auth-page-wrapper">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: LUXURY_EASE }}
        className="auth-card"
      >
        {/* Tabs with Sliding Active Pill */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${activeTab === 'user' ? 'active' : ''}`}
            style={{ position: 'relative', background: 'transparent' }}
            onClick={() => { setActiveTab('user'); setError(''); setSuccessMsg(''); }}
          >
            {activeTab === 'user' && (
              <motion.span
                layoutId="auth-tab-pill"
                transition={SPRING_SNAPPY}
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: '#ffffff',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-sm)',
                  zIndex: 0
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>
              <User size={16} style={{ display: 'inline', marginRight: '6px' }} />
              Customer (Mobile OTP)
            </span>
          </button>
          <button
            type="button"
            className={`auth-tab ${activeTab === 'admin' ? 'active' : ''}`}
            style={{ position: 'relative', background: 'transparent' }}
            onClick={() => { setActiveTab('admin'); setError(''); setSuccessMsg(''); }}
          >
            {activeTab === 'admin' && (
              <motion.span
                layoutId="auth-tab-pill"
                transition={SPRING_SNAPPY}
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: '#ffffff',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-sm)',
                  zIndex: 0
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>
              <Shield size={16} style={{ display: 'inline', marginRight: '6px' }} />
              Admin Portal
            </span>
          </button>
        </div>

        {/* Alerts */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="auth-alert-box auth-alert-error"
            >
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="auth-alert-box auth-alert-info"
            >
              <CheckCircle size={16} />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab 1: User Mobile OTP Login */}
        <AnimatePresence mode="wait">
          {activeTab === 'user' ? (
            <motion.div
              key="user-tab"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.22, ease: LUXURY_EASE }}
            >
            <div className="auth-header">
              <h2>Welcome to Maya Infracore</h2>
              <p>Sign in or register securely using your mobile number.</p>
            </div>

            {!otpSent ? (
              <form onSubmit={handleSendOTP}>
                <div className="form-group">
                  <label className="form-label">Full Name (Optional for registration)</label>
                  <div className="input-with-icon">
                    <User size={18} className="input-icon" />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Rohan Verma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <div className="input-with-icon">
                    <Phone size={18} className="input-icon" />
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-accent"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  {loading ? 'Sending OTP...' : 'Send Verification Code'} <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP}>
                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    OTP sent to <strong>{phone}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    style={{ background: 'transparent', color: 'var(--accent)', fontSize: '0.82rem', marginLeft: '8px', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Change
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ textAlign: 'center' }}>
                    Enter 6-Digit OTP Code
                  </label>
                  <div className="input-with-icon">
                    <KeyRound size={18} className="input-icon" />
                    <input
                      type="text"
                      maxLength="6"
                      className="form-input"
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      style={{ letterSpacing: '4px', fontSize: '1.2rem', textAlign: 'center', fontWeight: '700' }}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-accent"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  {loading ? 'Verifying...' : 'Verify & Sign In'} <CheckCircle size={16} />
                </button>

                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                  <button
                    type="button"
                    onClick={handleSendOTP}
                    style={{ background: 'transparent', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Didn't receive code? Resend OTP
                  </button>
                </div>
              </form>
            )}
            </motion.div>
          ) : (
            <motion.div
              key="admin-tab"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: LUXURY_EASE }}
            >
            <div className="auth-header">
              <h2>Administrator Login</h2>
              <p>Secure executive portal for Maya Infracore administrators.</p>
            </div>

            <form onSubmit={handleAdminLogin}>
              <div className="form-group">
                <label className="form-label">Corporate Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    className="form-input"
                    placeholder="admin@mayainfracore.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px', marginTop: '10px' }}
              >
                {loading ? 'Signing in...' : 'Sign In as Administrator'} <ArrowRight size={16} />
              </button>
            </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Demo Credentials Panel for Pairing / Testing */}
        <div className="demo-credentials-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <Sparkles size={15} style={{ color: 'var(--accent)' }} />
            <h4>One-Click Demo Credentials:</h4>
          </div>
          <div>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} type="button" className="demo-pill-btn" onClick={fillMainAdminDemo}>
              👑 Main Admin (Full Control)
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} type="button" className="demo-pill-btn" onClick={fillAgentDemo}>
              👔 Admin (Property Manager)
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} type="button" className="demo-pill-btn" onClick={fillUserDemo}>
              👤 Customer (+919876543210)
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;

