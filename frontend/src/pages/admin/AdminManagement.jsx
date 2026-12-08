import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Shield, CheckCircle, Ban, Trash2, Mail, Phone, Lock, Edit, Check } from 'lucide-react';
import api from '../../services/api';
import { formatDate, formatTimeAgo } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { SPRING_SNAPPY } from '../../components/MotionPrimitives';

const AdminManagement = () => {
  const { admin } = useAuth();
  const [adminsList, setAdminsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [viewTab, setViewTab] = useState('admins'); // 'admins' | 'users'
  const [loading, setLoading] = useState(true);

  // New Admin Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminDepartment, setNewAdminDepartment] = useState('Residential Sales');
  const [newAdminRole, setNewAdminRole] = useState('admin');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await api.get('/main-admin/admins');
      if (res.data.success) {
        setAdminsList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admins:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/main-admin/users');
      if (res.data.success) {
        setUsersList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewTab === 'admins') {
      fetchAdmins();
    } else {
      fetchUsers();
    }
  }, [viewTab]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    try {
      const res = await api.post('/main-admin/admins', {
        name: newAdminName,
        email: newAdminEmail,
        phone: newAdminPhone,
        password: newAdminPassword,
        department: newAdminDepartment,
        role: newAdminRole,
        permissions: ['manage_properties', 'manage_inquiries']
      });

      if (res.data.success) {
        setSuccessMsg(`Admin account for ${newAdminName} created successfully.`);
        setModalOpen(false);
        setNewAdminName('');
        setNewAdminEmail('');
        setNewAdminPhone('');
        setNewAdminPassword('');
        fetchAdmins();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Error creating admin account.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (targetAdmin) => {
    const newStatus = targetAdmin.status === 'active' ? 'suspended' : 'active';
    if (!window.confirm(`Change status of ${targetAdmin.name} to "${newStatus}"?`)) return;

    try {
      const res = await api.put(`/main-admin/admins/${targetAdmin._id}`, { status: newStatus });
      if (res.data.success) {
        setAdminsList((prev) =>
          prev.map((a) => (a._id === targetAdmin._id ? { ...a, status: newStatus } : a))
        );
      }
    } catch (err) {
      alert('Failed to update admin status.');
    }
  };

  const handleDeleteAdmin = async (targetAdmin) => {
    if (!window.confirm(`Permanently delete admin account for ${targetAdmin.name} (${targetAdmin.email})? This action is irreversible.`)) return;

    try {
      const res = await api.delete(`/main-admin/admins/${targetAdmin._id}`);
      if (res.data.success) {
        setAdminsList((prev) => prev.filter((a) => a._id !== targetAdmin._id));
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete admin.');
    }
  };

  return (
    <div className="admin-layout">
      {/* Top Header */}
      <div className="admin-header-row">
        <div className="admin-title-area">
          <h1>Admin Team & User Governance</h1>
          <p>Create new admin credentials, manage role privileges, and oversee platform users.</p>
        </div>

        <button className="btn btn-accent" onClick={() => setModalOpen(true)}>
          <UserPlus size={18} /> Create New Admin Account
        </button>
      </div>

      {/* Admin Nav Tabs */}
      <div className="admin-nav-tabs">
        <Link to="/admin" className="admin-tab-link">
          Dashboard Overview
        </Link>
        <Link to="/admin/properties" className="admin-tab-link">
          Property Listings
        </Link>
        <Link to="/admin/inquiries" className="admin-tab-link">
          Client Inquiries
        </Link>
        <Link to="/admin/main" className="admin-tab-link">
          👑 Audit Logs & Analytics
        </Link>
        <Link to="/admin/management" className="admin-tab-link active">
          👥 Admin Team Management
        </Link>
      </div>

      {successMsg && (
        <div style={{ background: 'var(--badge-success-bg)', color: 'var(--badge-success-text)', padding: '14px 18px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Sub Tabs: Admins vs Users */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button
          onClick={() => setViewTab('admins')}
          className={`btn ${viewTab === 'admins' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Shield size={16} /> Admin Accounts ({adminsList.length})
        </button>
        <button
          onClick={() => setViewTab('users')}
          className={`btn ${viewTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Users size={16} /> Registered Customers ({usersList.length})
        </button>
      </div>

      {/* Admins Table */}
      {viewTab === 'admins' && (
        <div className="admin-card-table">
          <div className="table-header-bar">
            <div className="table-header-title">Maya Infracore Administrative Personnel</div>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Admin Name</th>
                  <th>Email & Phone</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                      Loading team directory...
                    </td>
                  </tr>
                ) : adminsList.map((adm) => (
                  <tr key={adm._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--text-heading)' }}>{adm.name}</div>
                      {adm._id === admin?._id && (
                        <span className="badge badge-gold" style={{ fontSize: '0.65rem', marginTop: '2px' }}>
                          Current Session
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{adm.email}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{adm.phone}</div>
                    </td>
                    <td>
                      <span className={`badge ${adm.role === 'main_admin' ? 'badge-gold' : 'badge-info'}`}>
                        {adm.role === 'main_admin' ? '👑 Main Admin' : 'Admin'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{adm.department}</td>
                    <td>
                      <span className={`badge ${adm.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                        {adm.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {adm.lastLogin ? formatTimeAgo(adm.lastLogin) : 'Never'}
                    </td>
                    <td>
                      {adm._id !== admin?._id && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleStatusToggle(adm)}
                            className="btn btn-outline btn-sm"
                            title={adm.status === 'active' ? 'Suspend admin access' : 'Activate admin access'}
                            style={{ padding: '6px 10px', color: adm.status === 'active' ? 'var(--warning)' : 'var(--success)' }}
                          >
                            {adm.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDeleteAdmin(adm)}
                            className="btn btn-outline btn-sm"
                            title="Delete admin account"
                            style={{ padding: '6px 10px', color: 'var(--danger)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Table */}
      {viewTab === 'users' && (
        <div className="admin-card-table">
          <div className="table-header-bar">
            <div className="table-header-title">Registered Customer Accounts (OTP Verified)</div>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Client Name</th>
                  <th>Verified Mobile</th>
                  <th>Email Address</th>
                  <th>Saved Properties</th>
                  <th>Registered On</th>
                  <th>Last Active</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                      Loading customer records...
                    </td>
                  </tr>
                ) : usersList.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No registered users found yet.
                    </td>
                  </tr>
                ) : (
                  usersList.map((u) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: '700' }}>{u.name || 'Guest User'}</td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontWeight: '600' }}>{u.phone}</span>
                      </td>
                      <td>{u.email || '—'}</td>
                      <td>
                        <span className="badge badge-gold">
                          {u.savedProperties?.length || 0} Saved
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatDate(u.createdAt)}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {u.lastLogin ? formatTimeAgo(u.lastLogin) : 'Recent'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Admin Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={SPRING_SNAPPY}
              className="modal-content"
              style={{ maxWidth: '520px' }}
            >
            <div className="modal-header">
              <h2 style={{ fontSize: '1.3rem', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserPlus size={20} style={{ color: 'var(--accent)' }} />
                Create New Admin Account
              </h2>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: 'var(--badge-danger-bg)', color: 'var(--badge-danger-text)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.85rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateAdmin}>
              <div className="form-group">
                <label className="form-label">Admin Full Name *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. Vikram Sharma"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Corporate Email Address *</label>
                <input
                  type="email"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="agent.name@mayainfracore.com"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Mobile Number *</label>
                <input
                  type="tel"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="+91 98765 00003"
                  value={newAdminPhone}
                  onChange={(e) => setNewAdminPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Initial Password (min 6 chars) *</label>
                <input
                  type="password"
                  minLength={6}
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="Enter secure password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={newAdminDepartment}
                    onChange={(e) => setNewAdminDepartment(e.target.value)}
                  >
                    <option value="Residential Sales">Residential Sales</option>
                    <option value="Commercial Leasing">Commercial Leasing</option>
                    <option value="Luxury Estates">Luxury Estates</option>
                    <option value="Operations & Legal">Operations & Legal</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">System Role</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value)}
                  >
                    <option value="admin">Admin (Property Manager)</option>
                    <option value="main_admin">Main Admin (Full Website Control)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-accent"
                >
                  {saving ? 'Creating Account...' : 'Create Admin Account'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminManagement;

