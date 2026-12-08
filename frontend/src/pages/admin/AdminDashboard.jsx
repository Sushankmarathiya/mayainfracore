import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MessageSquare, Plus, Clock, Users, Shield, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { formatINR, formatTimeAgo } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { StaggerContainer, StaggerItem, AnimatedCounter } from '../../components/MotionPrimitives';

const AdminDashboard = () => {
  const { admin, isMainAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="admin-layout">
      {/* Top Header */}
      <div className="admin-header-row">
        <div className="admin-title-area">
          <h1>Admin Operations Console</h1>
          <p>
            Welcome back, <strong>{admin?.name}</strong> ({admin?.role === 'main_admin' ? 'Main Administrator' : 'Property Manager'})
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/admin/properties" className="btn btn-accent">
            <Plus size={16} /> Add / Manage Properties
          </Link>
          {isMainAdmin && (
            <Link to="/admin/main" className="btn btn-primary">
              <Shield size={16} /> Main Admin Audit Hub
            </Link>
          )}
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div className="admin-nav-tabs">
        <Link to="/admin" className="admin-tab-link active">
          Dashboard Overview
        </Link>
        <Link to="/admin/properties" className="admin-tab-link">
          Property Listings
        </Link>
        <Link to="/admin/inquiries" className="admin-tab-link">
          Client Inquiries {stats?.newInquiries > 0 && `(${stats.newInquiries} New)`}
        </Link>
        {isMainAdmin && (
          <Link to="/admin/main" className="admin-tab-link">
            👑 Audit Logs & Analytics
          </Link>
        )}
        {isMainAdmin && (
          <Link to="/admin/management" className="admin-tab-link">
            👥 Admin Team Management
          </Link>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Loading management metrics...
        </div>
      ) : (
        <>
          {/* Metrics Grid */}
          <StaggerContainer className="admin-stats-grid" staggerDelay={0.08}>
            <StaggerItem>
              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-gold">
                  <Building2 size={26} />
                </div>
                <div>
                  <div className="stat-number"><AnimatedCounter value={stats?.totalProperties || 0} /></div>
                  <div className="stat-label">Total Properties Listed</div>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-emerald">
                  <CheckCircle2 size={26} />
                </div>
                <div>
                  <div className="stat-number"><AnimatedCounter value={stats?.availableProperties || 0} /></div>
                  <div className="stat-label">Available for Sale / Lease</div>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-blue">
                  <MessageSquare size={26} />
                </div>
                <div>
                  <div className="stat-number"><AnimatedCounter value={stats?.totalInquiries || 0} /></div>
                  <div className="stat-label">Total Client Inquiries</div>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="stat-card">
                <div className="stat-icon-wrap stat-icon-purple">
                  <Users size={26} />
                </div>
                <div>
                  <div className="stat-number"><AnimatedCounter value={stats?.newInquiries || 0} /></div>
                  <div className="stat-label">New Unassigned Leads</div>
                </div>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Two Column Section: Recent Inquiries & Recent Properties */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px' }}>
            {/* Recent Inquiries Card */}
            <div className="admin-card-table">
              <div className="table-header-bar">
                <div className="table-header-title">Recent Client Inquiries</div>
                <Link to="/admin/inquiries" className="btn btn-outline btn-sm">
                  View All Inquiries <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Client Name</th>
                      <th>Inquiry Type</th>
                      <th>Status</th>
                      <th>Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!stats?.recentInquiries || stats.recentInquiries.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                          No client inquiries received yet.
                        </td>
                      </tr>
                    ) : (
                      stats.recentInquiries.map((inq) => (
                        <tr key={inq._id}>
                          <td>
                            <div style={{ fontWeight: '600' }}>{inq.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inq.phone}</div>
                          </td>
                          <td>{inq.inquiryType}</td>
                          <td>
                            <span className={`badge ${inq.status === 'New' ? 'badge-gold' : inq.status === 'In Progress' ? 'badge-info' : 'badge-success'}`}>
                              {inq.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {formatTimeAgo(inq.createdAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Properties Listed */}
            <div className="admin-card-table">
              <div className="table-header-bar">
                <div className="table-header-title">Latest Property Listings</div>
                <Link to="/admin/properties" className="btn btn-outline btn-sm">
                  Manage Listings <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Type</th>
                      <th>Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!stats?.recentProperties || stats.recentProperties.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                          No property listings published yet.
                        </td>
                      </tr>
                    ) : (
                      stats.recentProperties.map((prop) => (
                        <tr key={prop._id}>
                          <td>
                            <div style={{ fontWeight: '600' }}>{prop.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{prop.location?.city}</div>
                          </td>
                          <td>{prop.propertyType}</td>
                          <td style={{ fontWeight: '700', color: 'var(--accent)' }}>
                            {formatINR(prop.price)}
                          </td>
                          <td>
                            <span className="badge badge-success">{prop.status}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

