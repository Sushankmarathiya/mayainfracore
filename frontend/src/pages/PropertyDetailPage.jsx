import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Bed, Bath, Maximize2, Compass, Car, Calendar,
  CheckCircle2, Heart, Send, Phone, User, Mail, MessageSquare, ArrowLeft, Shield
} from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import ChatWidget from '../components/ChatWidget';
import PropertyCard from '../components/PropertyCard';
import { ScrollReveal, StaggerContainer, StaggerItem, LUXURY_EASE } from '../components/MotionPrimitives';

const PropertyDetailPage = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, isAuthenticated, isAdmin, isSavedProperty, toggleSavedProperty } = useAuth();

  // Inquiry form state
  const [inquiryName, setInquiryName] = useState(user?.name || '');
  const [inquiryPhone, setInquiryPhone] = useState(user?.phone || '');
  const [inquiryEmail, setInquiryEmail] = useState(user?.email || '');
  const [inquiryType, setInquiryType] = useState('Site Visit');
  const [inquiryMessage, setInquiryMessage] = useState(
    'I am interested in this property and would like to schedule an exclusive site visit.'
  );
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState('');

  // EMI Calculator state
  const [loanAmount, setLoanAmount] = useState(10000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [calculatedEMI, setCalculatedEMI] = useState(0);

  useEffect(() => {
    if (user) {
      setInquiryName((prev) => prev || user.name || '');
      setInquiryPhone((prev) => prev || user.phone || '');
      setInquiryEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    const fetchPropertyDetail = async () => {
      try {
        setLoading(true);
        setActiveImageIdx(0);
        const res = await api.get(`/properties/${id}`);
        if (res.data.success) {
          setProperty(res.data.data);
          setSimilar(res.data.similar || []);
          // Default loan to 80% of price
          if (res.data.data.price) {
            setLoanAmount(Math.round(res.data.data.price * 0.8));
          }
        }
      } catch (err) {
        setError(err?.response?.data?.message || 'Property not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetail();
    window.scrollTo(0, 0);
  }, [id]);

  // EMI formula: P * r * (1 + r)^n / ((1 + r)^n - 1)
  useEffect(() => {
    const P = Number(loanAmount);
    const r = Number(interestRate) / (12 * 100);
    const n = Number(tenureYears) * 12;
    if (P > 0 && r > 0 && n > 0) {
      const emi = Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
      setCalculatedEMI(emi);
    } else {
      setCalculatedEMI(0);
    }
  }, [loanAmount, interestRate, tenureYears]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquirySubmitting(true);
    setInquirySuccess('');
    try {
      const res = await api.post('/inquiries', {
        propertyId: property._id,
        name: inquiryName,
        phone: inquiryPhone,
        email: inquiryEmail,
        inquiryType,
        message: inquiryMessage
      });
      if (res.data.success) {
        setInquirySuccess('Your inquiry has been submitted! Our dedicated advisor will contact you within 2 hours.');
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to submit inquiry.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '120px 20px', color: 'var(--text-muted)' }}>
        Loading property specification...
      </div>
    );
  }

  if (error || !property) {
    return (
      <div style={{ textAlign: 'center', padding: '120px 20px' }}>
        <h2>Listing Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '12px 0 24px' }}>{error || 'The requested property listing does not exist.'}</p>
        <Link to="/properties" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Property Search
        </Link>
      </div>
    );
  }

  const handleSaveProperty = () => {
    if (!isAuthenticated) {
      alert('Please sign in with your mobile number to save properties.');
      return;
    }
    if (isAdmin) {
      alert('Favorites shortlist is available for customer accounts.');
      return;
    }
    toggleSavedProperty(property._id);
  };

  const isSaved = isSavedProperty(property._id);
  const images = property.images && property.images.length > 0
    ? property.images
    : [{ url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80' }];
  const mainImg = images[activeImageIdx] || images[0];

  return (
    <div className="property-detail-container">
      {/* Breadcrumb & Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <Link to="/properties" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <ArrowLeft size={16} /> Back to all listings
        </Link>
        <button
          onClick={handleSaveProperty}
          className={`btn btn-outline btn-sm ${isSaved ? 'btn-danger' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <Heart size={16} fill={isSaved ? '#ffffff' : 'none'} />
          {isSaved ? 'Saved in Favorites' : 'Save Property'}
        </button>
      </div>

      {/* Title & Price Header */}
      <div className="property-detail-header">
        <div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-gold">{property.propertyType}</span>
            <span className="badge badge-info">{property.listingType}</span>
            {property.isVerified && <span className="badge badge-success">RERA Verified</span>}
          </div>
          <h1 style={{ fontSize: '2.4rem', color: 'var(--text-heading)', marginBottom: '8px' }}>{property.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            <MapPin size={18} style={{ color: 'var(--accent)' }} />
            <span>{property.location?.address}, {property.location?.city}, {property.location?.state}</span>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--accent)' }}>
            {formatINR(property.price)}
          </div>
          {property.pricePerSqFt > 0 && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              ₹{property.pricePerSqFt.toLocaleString('en-IN')} / sq ft
            </div>
          )}
        </div>
      </div>

      {/* Gallery Grid with Crossfade */}
      <div className="property-gallery-grid">
        <AnimatePresence mode="wait">
          <motion.img
            key={mainImg.url}
            initial={{ opacity: 0.3, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.3 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            src={mainImg.url}
            alt={mainImg.caption || property.title}
            className="gallery-main-img"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80';
            }}
          />
        </AnimatePresence>
        <div className="gallery-sub-grid">
          <img
            src={images[1] ? images[1].url : images[0].url}
            alt="Interior view"
            className="gallery-sub-img"
            style={{ cursor: 'pointer', opacity: activeImageIdx === 1 ? 0.85 : 1 }}
            onClick={() => images[1] && setActiveImageIdx(1)}
          />
          <img
            src={images[2] ? images[2].url : images[0].url}
            alt="Balcony / Amenities"
            className="gallery-sub-img"
            style={{ cursor: 'pointer', opacity: activeImageIdx === 2 ? 0.85 : 1 }}
            onClick={() => images[2] && setActiveImageIdx(2)}
          />
        </div>
      </div>

      {images.length > 1 && (
        <div style={{ display: 'flex', gap: '10px', marginTop: '-20px', marginBottom: '28px', overflowX: 'auto' }}>
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImageIdx(idx)}
              style={{
                width: '84px',
                height: '58px',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                padding: 0,
                border: activeImageIdx === idx ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                flexShrink: 0
              }}
            >
              <img src={img.url} alt={img.caption || `View ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </button>
          ))}
        </div>
      )}

      {/* Two Columns Layout */}
      <div className="detail-layout-columns">
        {/* Left Column: Details & EMI */}
        <div>
          {/* Key Specs Card */}
          <div className="detail-box">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text-heading)' }}>Key Specifications</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '20px' }}>
              <div style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Carpet Area</span>
                <strong style={{ fontSize: '1.1rem' }}>{property.features?.carpetAreaSqFt} sq ft</strong>
              </div>
              <div style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Bedrooms</span>
                <strong style={{ fontSize: '1.1rem' }}>{property.features?.bedrooms || 'N/A'} BHK</strong>
              </div>
              <div style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Bathrooms</span>
                <strong style={{ fontSize: '1.1rem' }}>{property.features?.bathrooms || 'N/A'}</strong>
              </div>
              <div style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Furnishing</span>
                <strong style={{ fontSize: '1.1rem' }}>{property.features?.furnishing}</strong>
              </div>
              <div style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Floor</span>
                <strong style={{ fontSize: '1.1rem' }}>{property.features?.floor} of {property.features?.totalFloors}</strong>
              </div>
              <div style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Facing</span>
                <strong style={{ fontSize: '1.1rem' }}>{property.features?.facing}</strong>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="detail-box">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', color: 'var(--text-heading)' }}>About This Property</h3>
            <p style={{ color: 'var(--text-main)', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="detail-box">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', color: 'var(--text-heading)' }}>World-Class Amenities</h3>
              <div className="amenities-pills-wrap">
                {property.amenities.map((amenity, idx) => (
                  <div key={idx} className="amenity-pill">
                    <CheckCircle2 size={14} style={{ color: 'var(--accent)' }} />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive EMI Calculator */}
          <div className="emi-calculator-box">
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Mortgage & Home Loan EMI Estimator</h3>
            <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginBottom: '20px' }}>
              Calculate indicative monthly loan installments backed by leading banking partners.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Loan Amount (₹)
                </label>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'rgba(255,255,255,0.15)', color: '#fff' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Interest Rate (% p.a.)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'rgba(255,255,255,0.15)', color: '#fff' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Tenure (Years)
                </label>
                <input
                  type="number"
                  value={tenureYears}
                  onChange={(e) => setTenureYears(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'rgba(255,255,255,0.15)', color: '#fff' }}
                />
              </div>
            </div>

            <div className="emi-result-card">
              <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Estimated Monthly Installment:</span>
              <div className="emi-amount-text">{formatINR(calculatedEMI)} / mo</div>
            </div>
          </div>
        </div>

        {/* Right Column: Inquiry & Agent Contact */}
        <div>
          {/* Inquiry Form Card */}
          <div className="detail-box" style={{ position: 'sticky', top: '90px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-heading)', marginBottom: '8px' }}>
              Connect with Senior Property Advisor
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Schedule an exclusive private preview or request a customized price breakdown.
            </p>

            {inquirySuccess ? (
              <div style={{ background: 'var(--badge-success-bg)', color: 'var(--badge-success-text)', padding: '16px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', marginBottom: '16px' }}>
                <CheckCircle2 size={20} style={{ marginBottom: '6px' }} />
                <div>{inquirySuccess}</div>
              </div>
            ) : null}

            <form onSubmit={handleInquirySubmit}>
              <div className="form-group">
                <label className="form-label">Inquiry Type</label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '14px' }}
                >
                  <option value="Site Visit">Schedule Private Site Visit</option>
                  <option value="Property Inquiry">Detailed Brochure & Floor Plan</option>
                  <option value="Price Negotiation">Price Negotiation / Best Offer</option>
                  <option value="Callback Request">Request Immediate Callback</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Your Name</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input
                    type="tel"
                    required
                    className="form-input"
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email (Optional)</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    className="form-input"
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Message / Questions</label>
                <textarea
                  rows="3"
                  className="form-input"
                  style={{ paddingLeft: '14px', resize: 'vertical' }}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={inquirySubmitting}
                className="btn btn-accent"
                style={{ width: '100%', padding: '12px' }}
              >
                {inquirySubmitting ? 'Submitting...' : 'Send Inquiry to Advisor'} <Send size={16} />
              </button>
            </form>

            <div style={{ marginTop: '20px', padding: '16px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <div style={{ fontWeight: '700', color: 'var(--text-heading)', marginBottom: '4px' }}>
                Direct Hotline: +91 22 8900 1200
              </div>
              <div>Available Monday to Sunday, 9:00 AM - 8:00 PM IST</div>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <ScrollReveal direction="up">
          <section style={{ marginTop: '60px' }}>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--text-heading)', marginBottom: '8px' }}>Similar Properties You May Like</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Explore comparable residences in {property.location?.city} or similar configurations.
            </p>
            <StaggerContainer className="properties-grid" staggerDelay={0.09}>
              {similar.map((item) => (
                <StaggerItem key={item._id}>
                  <PropertyCard property={item} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </section>
        </ScrollReveal>
      )}

      {/* Floating Chat Widget with context passed */}
      <ChatWidget propertyContext={property} />
    </div>
  );
};

export default PropertyDetailPage;

