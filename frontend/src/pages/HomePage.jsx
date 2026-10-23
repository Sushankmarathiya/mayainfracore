import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Building, ShieldCheck, Award, Users, ArrowRight, Sparkles, MapPin } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import api from '../services/api';
import { MAJOR_CITIES, PROPERTY_TYPES } from '../utils/constants';

const HomePage = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/properties/featured');
        if (res.data.success) {
          setFeaturedProperties(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching featured listings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity) params.append('city', searchCity);
    if (searchType) params.append('propertyType', searchType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          minHeight: '620px',
          background: 'linear-gradient(rgba(15, 23, 42, 0.78), rgba(15, 23, 42, 0.88)), url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          color: '#ffffff',
          padding: '80px 24px'
        }}
      >
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center', width: '100%' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: '9999px',
              background: 'rgba(217, 119, 6, 0.25)',
              border: '1px solid rgba(217, 119, 6, 0.5)',
              color: '#fef3c7',
              fontSize: '0.85rem',
              fontWeight: '600',
              marginBottom: '20px'
            }}
          >
            <Sparkles size={16} /> India's Premier Architectural & Real Estate Landmark
          </div>

          <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: '1.15', marginBottom: '20px', fontWeight: '800' }}>
            Curating India’s Finest <br />
            <span style={{ color: 'var(--accent-light)' }}>Luxury Living Spaces</span>
          </h1>

          <p style={{ fontSize: '1.15rem', color: '#cbd5e1', maxWidth: '720px', margin: '0 auto 36px', lineHeight: '1.6' }}>
            Discover bespoke duplex penthouses, private landscaped villas, and prime corporate suites designed for visionary lifestyles.
          </p>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              background: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              padding: '12px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              maxWidth: '850px',
              margin: '0 auto'
            }}
          >
            <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRight: '1px solid #e2e8f0' }}>
              <MapPin size={20} style={{ color: 'var(--accent)' }} />
              <select
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.95rem', color: '#0f172a', background: 'transparent' }}
              >
                <option value="">Select City</option>
                {MAJOR_CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRight: '1px solid #e2e8f0' }}>
              <Building size={20} style={{ color: 'var(--accent)' }} />
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.95rem', color: '#0f172a', background: 'transparent' }}
              >
                <option value="">Property Type</option>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-accent" style={{ padding: '12px 28px', flex: '1 1 140px' }}>
              <Search size={18} /> Search
            </button>
          </form>

          {/* City Quick Pills */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '24px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Popular:</span>
            {['Mumbai', 'Bengaluru', 'Delhi NCR', 'Pune', 'Hyderabad'].map((city) => (
              <Link
                key={city}
                to={`/properties?city=${city}`}
                style={{
                  fontSize: '0.82rem',
                  color: '#ffffff',
                  background: 'rgba(255, 255, 255, 0.15)',
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  transition: 'background 0.2s'
                }}
              >
                {city}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Metric Highlights */}
      <section style={{ maxWidth: '1280px', margin: '-40px auto 70px', padding: '0 24px', position: 'relative', zIndex: 10 }}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            padding: '30px',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--border-color)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>₹2,500+ Cr</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Portfolio Delivered</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: '#d1fae5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>100% RERA</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Verified Clean Titles</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: '#dbeafe', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>15,000+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Elite Homeowners</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>28+ Years</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Industry Legacy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties Section */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 80px', padding: '0 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px' }}>
          <div>
            <span className="badge badge-gold" style={{ marginBottom: '8px' }}>Exclusive Collection</span>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--primary)' }}>Featured Masterpieces</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '4px' }}>
              Handpicked residences known for iconic architecture, prime locations, and capital appreciation.
            </p>
          </div>
          <Link to="/properties" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            View All Properties <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Loading luxury residences...
          </div>
        ) : (
          <div className="properties-grid">
            {featuredProperties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </section>

      {/* Real Estate Categories */}
      <section style={{ background: '#ffffff', padding: '80px 24px', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="badge badge-gold" style={{ marginBottom: '8px' }}>Diverse Portfolio</span>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--primary)' }}>Explore by Property Category</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '8px auto 0' }}>
              From bespoke sky villas to grade-A commercial real estate developments.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            {[
              {
                title: 'Luxury Apartments',
                desc: '3 & 4 BHK residences with skyline views and resort-style amenities.',
                type: 'Apartment',
                img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
              },
              {
                title: 'Private Villas',
                desc: 'Gated estates featuring private pools, expansive lawns, and modern design.',
                type: 'Villa',
                img: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80'
              },
              {
                title: 'Signature Penthouses',
                desc: 'Top-floor duplex penthouses with 360-degree panoramic ocean views.',
                type: 'Penthouse',
                img: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80'
              },
              {
                title: 'Commercial Suites',
                desc: 'LEED certified corporate towers and premium retail developments.',
                type: 'Commercial',
                img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'
              }
            ].map((cat) => (
              <Link
                key={cat.type}
                to={`/properties?propertyType=${cat.type}`}
                style={{
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  position: 'relative',
                  height: '320px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '24px',
                  color: '#ffffff',
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                <img
                  src={cat.img}
                  alt={cat.title}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: 1,
                    transition: 'transform 0.4s'
                  }}
                  className="cat-bg"
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.2))',
                    zIndex: 2
                  }}
                />
                <div style={{ position: 'relative', zIndex: 3 }}>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '6px' }}>{cat.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '12px' }}>{cat.desc}</p>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-light)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    Browse Listings <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

