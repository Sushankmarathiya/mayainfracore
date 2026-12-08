import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit, Trash2, Eye, Search, Filter, X, Check,
  Building2, MapPin, CheckCircle, AlertTriangle
} from 'lucide-react';
import api from '../../services/api';
import { formatINR, formatDate } from '../../utils/formatters';
import { PROPERTY_TYPES, LISTING_TYPES, PROPERTY_STATUSES, MAJOR_CITIES, POPULAR_AMENITIES } from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';
import { SPRING_SNAPPY } from '../../components/MotionPrimitives';

const AdminProperties = () => {
  const { isMainAdmin } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const initialForm = {
    title: '',
    description: '',
    propertyType: 'Apartment',
    listingType: 'Sale',
    status: 'Available',
    price: '',
    location: {
      address: '',
      landmark: '',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: ''
    },
    features: {
      bedrooms: 3,
      bathrooms: 3,
      balconies: 1,
      carpetAreaSqFt: 1500,
      furnishing: 'Semi-Furnished',
      floor: 5,
      totalFloors: 20,
      parkingSpaces: 1,
      facing: 'East'
    },
    amenities: ['Clubhouse', '24/7 Security', 'Swimming Pool', 'Gym & Spa'],
    images: [],
    possessionDate: 'Ready to Move',
    isFeatured: false,
    isVerified: true
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      const res = await api.get(`/admin/properties?${params.toString()}`);
      if (res.data.success) {
        setProperties(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [searchTerm, statusFilter]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setNewImageUrl('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleOpenEdit = (prop) => {
    setEditingId(prop._id);
    setNewImageUrl('');
    setFormData({
      title: prop.title || '',
      description: prop.description || '',
      propertyType: prop.propertyType || 'Apartment',
      listingType: prop.listingType || 'Sale',
      status: prop.status || 'Available',
      price: prop.price || '',
      possessionDate: prop.possessionDate || 'Ready to Move',
      location: {
        address: prop.location?.address || '',
        landmark: prop.location?.landmark || '',
        city: prop.location?.city || 'Mumbai',
        state: prop.location?.state || 'Maharashtra',
        pincode: prop.location?.pincode || ''
      },
      features: {
        bedrooms: prop.features?.bedrooms || 2,
        bathrooms: prop.features?.bathrooms || 2,
        balconies: prop.features?.balconies || 1,
        carpetAreaSqFt: prop.features?.carpetAreaSqFt || 1000,
        furnishing: prop.features?.furnishing || 'Semi-Furnished',
        floor: prop.features?.floor || 1,
        totalFloors: prop.features?.totalFloors || 10,
        parkingSpaces: prop.features?.parkingSpaces || 1,
        facing: prop.features?.facing || 'East'
      },
      amenities: prop.amenities || [],
      images: prop.images || [],
      isFeatured: prop.isFeatured || false,
      isVerified: prop.isVerified !== undefined ? prop.isVerified : true
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      images: [
        ...(prev.images || []),
        { url: newImageUrl.trim(), caption: prev.title || 'Property Photo', isFeatured: (prev.images || []).length === 0 }
      ]
    }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (idx) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== idx)
    }));
  };

  const handleDelete = async (propId, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete listing "${title}"? This action will be recorded in the Main Admin activity log.`)) {
      return;
    }

    try {
      const res = await api.delete(`/properties/${propId}`);
      if (res.data.success) {
        setSuccessMsg(`Property "${title}" removed successfully.`);
        fetchProperties();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete property.');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);

    try {
      if (editingId) {
        const res = await api.put(`/properties/${editingId}`, formData);
        if (res.data.success) {
          setSuccessMsg('Property updated successfully.');
          setModalOpen(false);
          fetchProperties();
        }
      } else {
        const res = await api.post('/properties', formData);
        if (res.data.success) {
          setSuccessMsg('New property created successfully.');
          setModalOpen(false);
          fetchProperties();
        }
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Error saving property.');
    } finally {
      setSaving(false);
    }
  };

  const toggleAmenity = (amenity) => {
    const list = formData.amenities || [];
    if (list.includes(amenity)) {
      setFormData({ ...formData, amenities: list.filter((a) => a !== amenity) });
    } else {
      setFormData({ ...formData, amenities: [...list, amenity] });
    }
  };

  return (
    <div className="admin-layout">
      {/* Top Header */}
      <div className="admin-header-row">
        <div className="admin-title-area">
          <h1>Property Listings Management</h1>
          <p>Add, edit, and remove real estate inventory across cities.</p>
        </div>

        <button className="btn btn-accent" onClick={handleOpenAdd}>
          <Plus size={18} /> Add New Property Listing
        </button>
      </div>

      {/* Admin Nav Tabs */}
      <div className="admin-nav-tabs">
        <Link to="/admin" className="admin-tab-link">
          Dashboard Overview
        </Link>
        <Link to="/admin/properties" className="admin-tab-link active">
          Property Listings
        </Link>
        <Link to="/admin/inquiries" className="admin-tab-link">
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

      {successMsg && (
        <div style={{ background: 'var(--badge-success-bg)', color: 'var(--badge-success-text)', padding: '14px 18px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div style={{ background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 250px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search properties by title or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '38px', height: '40px' }}
          />
        </div>

        <div style={{ width: '180px' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
            style={{ height: '40px' }}
          >
            <option value="">All Statuses</option>
            {PROPERTY_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Properties Table */}
      <div className="admin-card-table">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Type / City</th>
                <th>Price</th>
                <th>Config</th>
                <th>Status</th>
                <th>Added By</th>
                <th>Date Listed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    Loading listings...
                  </td>
                </tr>
              ) : properties.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    No properties match your search. Click "Add New Property Listing" to create one.
                  </td>
                </tr>
              ) : (
                properties.map((prop) => (
                  <tr key={prop._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--text-heading)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {prop.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {prop.location?.address}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-gold" style={{ marginRight: '6px' }}>{prop.propertyType}</span>
                      <span style={{ fontSize: '0.85rem' }}>{prop.location?.city}</span>
                    </td>
                    <td style={{ fontWeight: '800', color: 'var(--accent)' }}>
                      {formatINR(prop.price)}
                    </td>
                    <td>
                      {prop.features?.bedrooms ? `${prop.features.bedrooms} BHK` : 'Commercial'} • {prop.features?.carpetAreaSqFt} sq ft
                    </td>
                    <td>
                      <span className={`badge ${prop.status === 'Available' ? 'badge-success' : prop.status === 'Sold' ? 'badge-danger' : 'badge-gold'}`}>
                        {prop.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {prop.addedBy?.name || 'Admin'}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {formatDate(prop.createdAt)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link
                          to={`/properties/${prop._id}`}
                          target="_blank"
                          title="View public page"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '6px' }}
                        >
                          <Eye size={15} />
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(prop)}
                          title="Edit listing"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '6px', color: 'var(--info)' }}
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(prop._id, prop.title)}
                          title="Delete listing"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '6px', color: 'var(--danger)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Property Modal */}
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
            >
            <div className="modal-header">
              <h2 style={{ fontSize: '1.4rem', color: 'var(--text-heading)' }}>
                {editingId ? 'Edit Property Listing' : 'Create New Luxury Property Listing'}
              </h2>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: 'var(--badge-danger-bg)', color: 'var(--badge-danger-text)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.85rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label">Property Title *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. The Imperial Sky Penthouse"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Property Type</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.propertyType}
                    onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Listing Type</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.listingType}
                    onChange={(e) => setFormData({ ...formData, listingType: e.target.value })}
                  >
                    {LISTING_TYPES.map((lt) => (
                      <option key={lt} value={lt}>{lt}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    {PROPERTY_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Price (INR ₹) *</label>
                  <input
                    type="number"
                    required
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    placeholder="e.g. 25000000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Carpet Area (sq ft) *</label>
                  <input
                    type="number"
                    required
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    placeholder="e.g. 2100"
                    value={formData.features.carpetAreaSqFt}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: { ...formData.features, carpetAreaSqFt: Number(e.target.value) }
                      })
                    }
                  />
                </div>
              </div>

              {/* Location */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.location.city}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        location: { ...formData.location, city: e.target.value }
                      })
                    }
                  >
                    {MAJOR_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.location.state}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        location: { ...formData.location, state: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Full Street Address & Landmark *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="e.g. Tower B, Worli Sea Face, Near Bandra-Worli Sea Link"
                  value={formData.location.address}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: { ...formData.location, address: e.target.value }
                    })
                  }
                />
              </div>

              {/* Features */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Bedrooms</label>
                  <input
                    type="number"
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.features.bedrooms}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: { ...formData.features, bedrooms: Number(e.target.value) }
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Bathrooms</label>
                  <input
                    type="number"
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.features.bathrooms}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: { ...formData.features, bathrooms: Number(e.target.value) }
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Furnishing</label>
                  <select
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    value={formData.features.furnishing}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: { ...formData.features, furnishing: e.target.value }
                      })
                    }
                  >
                    <option value="Unfurnished">Unfurnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Fully Furnished">Fully Furnished</option>
                  </select>
                </div>
              </div>

              {/* Amenities checkboxes */}
              <div className="form-group">
                <label className="form-label">Amenities</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {POPULAR_AMENITIES.map((am) => {
                    const isChecked = formData.amenities?.includes(am);
                    return (
                      <button
                        type="button"
                        key={am}
                        onClick={() => toggleAmenity(am)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '9999px',
                          fontSize: '0.8rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          background: isChecked ? 'var(--accent)' : 'var(--bg-subtle)',
                          color: isChecked ? '#fff' : 'var(--text-main)',
                          border: isChecked ? '1px solid var(--accent)' : '1px solid var(--border-color)'
                        }}
                      >
                        {isChecked ? '✓ ' : '+ '} {am}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  rows="4"
                  required
                  className="form-input"
                  style={{ paddingLeft: '14px', resize: 'vertical' }}
                  placeholder="Provide comprehensive details about architectural styling, views, and handover..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {/* Property Images Manager */}
              <div className="form-group">
                <label className="form-label">Property Image URLs (Optional — curated photos applied if empty)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="url"
                    className="form-input"
                    style={{ paddingLeft: '14px' }}
                    placeholder="https://images.unsplash.com/..."
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleAddImageUrl} style={{ whiteSpace: 'nowrap' }}>
                    + Add Image
                  </button>
                </div>
                {formData.images && formData.images.length > 0 && (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                    {formData.images.map((img, idx) => (
                      <div key={idx} style={{ position: 'relative', width: '88px', height: '62px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                        <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(0,0,0,0.7)', color: '#fff', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  />
                  Mark as Featured Showcase Property
                </label>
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
                  {saving ? 'Saving...' : editingId ? 'Update Listing' : 'Publish Listing'}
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

export default AdminProperties;

