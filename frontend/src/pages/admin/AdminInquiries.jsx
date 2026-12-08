import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Phone, Mail, Building2, Calendar, CheckCircle2, Clock, Plus, X } from 'lucide-react';
import api from '../../services/api';
import { formatTimeAgo, formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { LUXURY_EASE } from '../../components/MotionPrimitives';

const AdminInquiries = () => {
  const { isMainAdmin } = useAuth();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      const res = await api.get(`/admin/inquiries?${params.toString()}`);
      if (res.data.success) {
        setInquiries(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [statusFilter]);

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      const res = await api.put(`/admin/inquiries/${inquiryId}`, { status: newStatus });
      if (res.data.success) {
        setInquiries((prev) =>
          prev.map((inq) => (inq._id === inquiryId ? { ...inq, status: newStatus } : inq))
        );
        if (selectedInquiry && selectedInquiry._id === inquiryId) {
          setSelectedInquiry({ ...selectedInquiry, status: newStatus });
        }
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !selectedInquiry) return;

    setUpdating(true);
    try {
      const res = await api.put(`/admin/inquiries/${selectedInquiry._id}`, { note: noteText });
      if (res.data.success) {
        setSelectedInquiry(res.data.data);
        setNoteText('');
        fetchInquiries();
      }
    } catch (err) {
      alert('Failed to save note');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="admin-layout">
      {/* Top Header */}
      <div className="admin-header-row">
        <div className="admin-title-area">
          <h1>Client Inquiries & Lead Management</h1>
          <p>Respond to site visit requests, pricing inquiries, and callback requests.</p>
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
        <Link to="/admin/inquiries" className="admin-tab-link active">
          Client Inquiries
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

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['', 'New', 'Contacted', 'In Progress', 'Resolved', 'Closed'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-outline'}`}
          >
            {st === '' ? 'All Inquiries' : st}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedInquiry ? '1.5fr 1fr' : '1fr', gap: '24px' }}>
        {/* Table of Inquiries */}
        <div className="admin-card-table">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Property Interested</th>
                  <th>Inquiry Type</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                      Loading client inquiries...
                    </td>
                  </tr>
                ) : inquiries.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No inquiries found for this filter.
                    </td>
                  </tr>
                ) : (
                  inquiries.map((inq) => (
                    <tr
                      key={inq._id}
                      style={{
                        backgroundColor: selectedInquiry?._id === inq._id ? 'var(--bg-subtle)' : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setSelectedInquiry(inq)}
                    >
                      <td>
                        <div style={{ fontWeight: '700' }}>{inq.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{inq.phone}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-heading)' }}>
                          {inq.property ? inq.property.title : 'General Consultation'}
                        </div>
                        {inq.property && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {inq.property.location?.city}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge badge-gold">{inq.inquiryType}</span>
                      </td>
                      <td>
                        <select
                          value={inq.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                          className="filter-select"
                          style={{
                            width: 'auto',
                            padding: '4px 8px',
                            fontSize: '0.78rem',
                            fontWeight: '600'
                          }}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatTimeAgo(inq.createdAt)}
                      </td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedInquiry(inq);
                          }}
                        >
                          Details & Notes
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Inquiry Detail / Note Drawer */}
        <AnimatePresence>
          {selectedInquiry && (
            <motion.div
              key={selectedInquiry._id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
              style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}
            >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-heading)' }}>Inquiry Details</h3>
              <button
                onClick={() => setSelectedInquiry(null)}
                style={{ background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '16px', padding: '14px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: '700', fontSize: '1.05rem', color: 'var(--text-heading)' }}>
                {selectedInquiry.name}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                <Phone size={14} /> <strong>{selectedInquiry.phone}</strong>
              </div>
              {selectedInquiry.email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  <Mail size={14} /> {selectedInquiry.email}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Client Message:
              </span>
              <p style={{ marginTop: '6px', fontSize: '0.9rem', color: 'var(--text-main)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                "{selectedInquiry.message}"
              </p>
            </div>

            {/* Admin Notes Trail */}
            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Internal Admin Notes ({selectedInquiry.adminNotes?.length || 0}):
              </span>
              <div style={{ maxHeight: '180px', overflowY: 'auto', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(!selectedInquiry.adminNotes || selectedInquiry.adminNotes.length === 0) ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', fontStyle: 'italic' }}>
                    No notes logged yet.
                  </div>
                ) : (
                  selectedInquiry.adminNotes.map((note, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-subtle)', padding: '10px', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent)', fontSize: '0.85rem' }}>
                      <div>{note.note}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        By {note.author} • {formatTimeAgo(note.createdAt)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Add Note Form */}
            <form onSubmit={handleAddNote}>
              <div className="form-group">
                <label className="form-label">Add Progress Note</label>
                <textarea
                  rows="2"
                  className="form-input"
                  style={{ paddingLeft: '14px', resize: 'vertical' }}
                  placeholder="Record client discussion, call feedback, or next follow-up date..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={updating || !noteText.trim()}
                className="btn btn-accent btn-sm"
                style={{ width: '100%' }}
              >
                {updating ? 'Saving Note...' : 'Save Note to Audit Trail'}
              </button>
            </form>
          </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminInquiries;

