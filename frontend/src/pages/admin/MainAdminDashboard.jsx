import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, Users, Activity, Building, TrendingUp, AlertCircle,
  Bell, CheckCircle2, Search, Filter, RefreshCw, Send, ChevronRight
} from 'lucide-react';
import api from '../../services/api';
import { formatINR, formatTimeAgo, formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';

const MainAdminDashboard = () => {
  const { admin, isMainAdmin } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logFilter, setLogFilter] = useState('');
  const [searchLog, setSearchLog] = useState('');

  // Broadcast Modal State
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastType, setBroadcastType] = useState('info');
  const [broadcastRecipient, setBroadcastRecipient] = useState('All');
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState('');

  const fetchMainAdminData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/main-admin/dashboard');
      if (res.data.success) {
        setDashboardData(res.data.data);
      }

      // Fetch audit logs
      const logParams = new URLSearchParams();
      if (logFilter) logParams.append('action', logFilter);
      if (searchLog) logParams.append('search', searchLog);
      const logsRes = await api.get(`/main-admin/activity-logs?${logParams.toString()}`);
      if (logsRes.data.success) {
        setActivityLogs(logsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load main admin telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMainAdminData();
  }, [logFilter, searchLog]);

  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) return;

    setBroadcasting(true);
    setBroadcastSuccess('');
    try {
      const res = await api.post('/notifications/broadcast', {
        title: broadcastTitle,
        message: broadcastMessage,
        type: broadcastType,
        recipientType: broadcastRecipient
      });
      if (res.data.success) {
        setBroadcastSuccess('Broadcast notification transmitted successfully to all active recipients!');
        setBroadcastTitle('');
        setBroadcastMessage('');
        setTimeout(() => {
          setBroadcastOpen(false);
          setBroadcastSuccess('');
        }, 2000);
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to broadcast notification');
    } finally {
      setBroadcasting(false);
    }
  };

  const getActionBadge = (action) => {
    switch (action) {
      case 'PROPERTY_CREATE':
        return <span className="activity-badge act-create">Property Added</span>;
      case 'PROPERTY_DELETE':
        return <span className="activity-badge act-delete">Property Removed</span>;
      case 'PROPERTY_UPDATE':
        return <span className="activity-badge act-update">Property Modified</span>;
      case 'ADMIN_CREATE':
        return <span className="activity-badge act-create">Admin Created</span>;
      case 'ADMIN_STATUS_CHANGE':
        return <span className="activity-badge act-update">Admin Status Changed</span>;
      case 'ADMIN_LOGIN':
        return <span className="activity-badge act-login">Admin Logged In</span>;
      default:
        return <span className="activity-badge">{action}</span>;
    }
  };

  return (
    <div className="admin-layout">
      {/* Top Header */}
      <div className="admin-header-row">
        <div className="admin-title-area">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>👑</span>
            <h1>Main Admin Control & Audit Center</h1>
          </div>
          <p>
            System-level supervision, admin activity tracking, and platform-wide broadcast controls.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-accent" onClick={() => setBroadcastOpen(true)}>
            <Bell size={16} /> Broadcast Notification
          </button>
          <Link to="/admin/management" className="btn btn-primary">
            <Users size={16} /> Manage Admin Accounts
          </Link>
        </div>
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
        <Link to="/admin/main" className="admin-tab-link active">
          👑 Audit Logs & Analytics
        </Link>
        <Link to="/admin/management" className="admin-tab-link">
          👥 Admin Team Management
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Retrieving executive metrics and audit logs...
        </div>
      ) : (
        <>
          {/* Executive Metrics Overview */}
          <div className="admin-stats-grid">
            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-gold">
                <TrendingUp size={26} />
              </div>
              <div>
                <div className="stat-number">
                  {formatINR(dashboardData?.summary?.totalValuation || 0)}
                </div>
                <div className="stat-label">Total Portfolio Inventory Valuation</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-blue">
                <Users size={26} />
              </div>
              <div>
                <div className="stat-number">{dashboardData?.summary?.totalAdmins || 0}</div>
                <div className="stat-label">
                  Active Admins ({dashboardData?.summary?.activeAdmins || 0} Online)
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-purple">
                <Users size={26} />
              </div>
              <div>
                <div className="stat-number">{dashboardData?.summary?.totalUsers || 0}</div>
                <div className="stat-label">Registered Customer Accounts</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-emerald">
                <Building size={26} />
              </div>
              <div>
                <div className="stat-number">{dashboardData?.summary?.totalProperties || 0}</div>
                <div className="stat-label">Verified Listings On Platform</div>
              </div>
            </div>
          </div>

          {/* Activity Log Monitor (Requirement: Main Admin can monitor all admin activities) */}
          <div className="admin-card-table">
            <div className="table-header-bar">
              <div>
                <div className="table-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={20} style={{ color: 'var(--accent)' }} />
                  <span>Admin Activity Audit Trail (Real-Time Monitor)</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Monitors properties added, properties removed, edits made by admins, and security events.
                </div>
              </div>

              <button
                className="btn btn-outline btn-sm"
                onClick={fetchMainAdminData}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <RefreshCw size={14} /> Refresh Logs
              </button>
            </div>

            {/* Filter Pills for Activity Logs */}
            <div style={{ padding: '12px 24px', background: '#f8fafc', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { label: 'All Activities', value: '' },
                { label: 'Properties Added', value: 'PROPERTY_CREATE' },
                { label: 'Properties Removed', value: 'PROPERTY_DELETE' },
                { label: 'Changes Made by Admins', value: 'PROPERTY_UPDATE' },
                { label: 'Admin Accounts Created', value: 'ADMIN_CREATE' },
                { label: 'Admin Logins', value: 'ADMIN_LOGIN' }
              ].map((btn) => (
                <button
                  key={btn.value}
                  onClick={() => setLogFilter(btn.value)}
                  className={`btn btn-sm ${logFilter === btn.value ? 'btn-primary' : 'btn-outline'}`}
                  style={{ fontSize: '0.78rem' }}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Logs Table */}
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Admin Name / Role</th>
                    <th>Activity Details & Changes</th>
                    <th>Entity Type</th>
                    <th>Client IP</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        No activity records found matching filter.
                      </td>
                    </tr>
                  ) : (
                    activityLogs.map((log) => (
                      <tr key={log._id}>
                        <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          <div>{formatDate(log.createdAt)}</div>
                          <div>{formatTimeAgo(log.createdAt)}</div>
                        </td>
                        <td>{getActionBadge(log.action)}</td>
                        <td>
                          <div style={{ fontWeight: '700' }}>{log.adminName}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {log.adminRole === 'main_admin' ? 'Main Admin' : 'Admin'} ({log.adminEmail})
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.88rem', fontWeight: '500', color: 'var(--text-main)' }}>
                            {log.details}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-info">{log.entityType}</span>
                        </td>
                        <td style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                          {log.ipAddress || '127.0.0.1'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Broadcast Notification Modal */}
      {broadcastOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.3rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={20} style={{ color: 'var(--accent)' }} />
                Platform Push Notification Broadcast
              </h2>
              <button className="modal-close-btn" onClick={() => setBroadcastOpen(false)}>
                ✕
              </button>
            </div>

            {broadcastSuccess && (
              <div style={{ background: '#d1fae5', color: '#065f46', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.85rem' }}>
                {broadcastSuccess}
              </div>
            )}

            <form onSubmit={handleBroadcastSubmit}>
              <div className="form-group">
                <label className="form-label">Recipients Audience</label>
                <select
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  value={broadcastRecipient}
                  onChange={(e) => setBroadcastRecipient(e.target.value)}
                >
                  <option value="All">All Users & Visitors (Public)</option>
                  <option value="Admin">All Admins Only</option>
                  <option value="User">Registered Customers Only</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Notification Title</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. Exclusive Weekend Penthouse Launch in Worli"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message Content</label>
                <textarea
                  rows="3"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px', resize: 'vertical' }}
                  placeholder="Write clear, engaging notification copy..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setBroadcastOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={broadcasting}
                  className="btn btn-accent"
                >
                  {broadcasting ? 'Transmitting...' : 'Dispatch Broadcast'} <Send size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainAdminDashboard;

