import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Building2, ArrowRight } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

const SavedPropertiesPage = () => {
  const { isAuthenticated } = useAuth();
  const [savedList, setSavedList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    try {
      setLoading(true);
      const res = await api.get('/user/saved-properties');
      if (res.data.success) {
        setSavedList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching saved properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSaved();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div style={{ textAlign: 'center', padding: '120px 20px' }}>
        <Heart size={48} style={{ color: 'var(--accent)', margin: '0 auto 16px' }} />
        <h2>Sign in to view saved properties</h2>
        <p style={{ color: 'var(--text-muted)', margin: '12px 0 24px' }}>
          Save properties you love and access them anytime across devices.
        </p>
        <Link to="/login" className="btn btn-accent">
          Log in with Mobile OTP
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1280px', margin: '40px auto 80px', padding: '0 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--text-heading)' }}>My Shortlisted Properties</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Review your favorite luxury listings, compare configurations, or schedule site visits.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          Loading your saved collection...
        </div>
      ) : savedList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <Building2 size={48} style={{ color: 'var(--accent)', margin: '0 auto 16px' }} />
          <h3 style={{ color: 'var(--text-heading)' }}>No Shortlisted Properties Yet</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '8px auto 24px' }}>
            Browse our curated luxury apartments, villas, and penthouses, and click the heart icon to save them here.
          </p>
          <Link to="/properties" className="btn btn-primary">
            Explore Property Listings <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <StaggerContainer className="properties-grid" staggerDelay={0.08}>
          {savedList.map((prop) => (
            <StaggerItem key={prop._id}>
              <PropertyCard property={prop} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
};

export default SavedPropertiesPage;

