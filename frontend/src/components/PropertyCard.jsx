import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Bed, Bath, Maximize2, Heart, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { SPRING_SNAPPY } from './MotionPrimitives';

const PropertyCard = ({ property }) => {
  const { isAuthenticated, isAdmin, isSavedProperty, toggleSavedProperty } = useAuth();
  const isSaved = isSavedProperty(property._id);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      alert('Please log in with your phone number to save favorite properties.');
      return;
    }
    if (isAdmin) {
      alert('Favorites shortlist is available for customer accounts.');
      return;
    }
    toggleSavedProperty(property._id);
  };

  const mainImage =
    property.images && property.images.length > 0
      ? property.images[0].url
      : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80';

  return (
    <motion.div
      className="property-card"
      whileHover={{ y: -7 }}
      transition={SPRING_SNAPPY}
      style={{ height: '100%' }}
    >
      <Link to={`/properties/${property._id}`} className="property-card-image-wrap">
        <img
          src={mainImage}
          alt={property.title}
          className="property-card-image"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80';
          }}
        />

        {/* Badges */}
        <div className="property-card-badges">
          <span className="badge badge-gold">{property.propertyType}</span>
          {property.isFeatured && <span className="badge badge-success">Featured</span>}
        </div>

        {/* Save to Favorites Heart with Pop Animation */}
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          animate={isSaved ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
          className={`property-card-save-btn ${isSaved ? 'active' : ''}`}
          onClick={handleFavoriteClick}
          title={isSaved ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart size={18} fill={isSaved ? '#ef4444' : 'none'} />
        </motion.button>

        {/* Price Tag Overlay */}
        <div className="property-card-price-overlay">
          {formatINR(property.price)}
          {property.listingType === 'Rent' || property.listingType === 'Lease' ? (
            <span style={{ fontSize: '0.8rem', fontWeight: '400', color: '#94a3b8' }}> /mo</span>
          ) : null}
        </div>
      </Link>

      <div className="property-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase' }}>
            {property.listingType} • {property.status}
          </span>
          {property.isVerified && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--success)' }}>
              <CheckCircle2 size={13} /> Verified
            </span>
          )}
        </div>

        <Link to={`/properties/${property._id}`} className="property-card-title">
          {property.title}
        </Link>

        <div className="property-card-location">
          <MapPin size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <span>{property.location?.city || 'India'}, {property.location?.state}</span>
        </div>

        <div className="property-features-row">
          {property.features?.bedrooms !== undefined && property.features?.bedrooms > 0 && (
            <div className="property-feature-item">
              <Bed size={16} style={{ color: 'var(--text-muted)' }} />
              <span>{property.features.bedrooms} BHK</span>
            </div>
          )}

          {property.features?.bathrooms !== undefined && (
            <div className="property-feature-item">
              <Bath size={16} style={{ color: 'var(--text-muted)' }} />
              <span>{property.features.bathrooms} Baths</span>
            </div>
          )}

          <div className="property-feature-item">
            <Maximize2 size={16} style={{ color: 'var(--text-muted)' }} />
            <span>{property.features?.carpetAreaSqFt || 0} sq ft</span>
          </div>
        </div>

        <div className="property-card-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Possession: {property.possessionDate || 'Ready to Move'}
          </span>
          <Link to={`/properties/${property._id}`} className="btn btn-outline btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
