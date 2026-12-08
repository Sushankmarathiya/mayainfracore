import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Building, ShieldCheck, Award, Users, ArrowRight, Sparkles, MapPin, Sun, Moon } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
  AnimatedCounter,
  KineticHeadline,
  Tilt3DCard,
  FloatingAmbientParticles,
  LUXURY_EASE,
  SPRING_SNAPPY
} from '../components/MotionPrimitives';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { MAJOR_CITIES, PROPERTY_TYPES } from '../utils/constants';

const HomePage = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('');
  const { isDark } = useTheme();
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
      {/* Hero Section with Day/Night Ambiance, Ken Burns & Kinetic Typography */}
      <section
        style={{
          position: 'relative',
          minHeight: '650px',
          display: 'flex',
          alignItems: 'center',
          color: '#ffffff',
          padding: '80px 24px',
          overflow: 'hidden',
          backgroundColor: '#070b14'
        }}
      >
        <div
          className="hero-bg-kenburns"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: isDark
              ? 'url("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80")'
              : 'url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0,
            transition: 'background-image 0.6s ease'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'var(--hero-overlay)',
            zIndex: 1
          }}
        />
        <FloatingAmbientParticles isDark={isDark} />

        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center', width: '100%', position: 'relative', zIndex: 2 }}>
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 18px',
              borderRadius: '9999px',
              background: 'rgba(217, 119, 6, 0.25)',
              border: '1px solid rgba(251, 191, 36, 0.5)',
              color: '#fef3c7',
              fontSize: '0.85rem',
              fontWeight: '600',
              marginBottom: '22px',
              backdropFilter: 'blur(8px)'
            }}
          >
            {isDark ? <Moon size={15} /> : <Sun size={15} />}
            <Sparkles size={15} /> India's Premier Architectural & Real Estate Landmark
          </motion.div>

          <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.2rem)', lineHeight: '1.14', marginBottom: '20px', fontWeight: '800' }}>
            <KineticHeadline text="Curating India’s Finest" /> <br />
            <KineticHeadline text="Luxury Living Spaces" accentWord="Luxury" />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: LUXURY_EASE }}
            style={{ fontSize: '1.15rem', color: '#cbd5e1', maxWidth: '720px', margin: '0 auto 36px', lineHeight: '1.6' }}
          >
            Discover bespoke duplex penthouses, private landscaped villas, and prime corporate suites designed for visionary lifestyles.
          </motion.p>

          {/* Glassmorphic Animated Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.4, ease: LUXURY_EASE }}
            onSubmit={handleSearchSubmit}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '12px',
              boxShadow: 'var(--shadow-xl)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              maxWidth: '850px',
              margin: '0 auto'
            }}
          >
            <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRight: '1px solid var(--border-color)' }}>
              <MapPin size={20} style={{ color: 'var(--accent)' }} />
              <select
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.95rem', color: 'var(--text-main)', background: 'transparent' }}
              >
                <option value="">Select City</option>
                {MAJOR_CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRight: '1px solid var(--border-color)' }}>
              <Building size={20} style={{ color: 'var(--accent)' }} />
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.95rem', color: 'var(--text-main)', background: 'transparent' }}
              >
                <option value="">Property Type</option>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="btn btn-accent"
              style={{ padding: '12px 28px', flex: '1 1 140px' }}
            >
              <Search size={18} /> Search
            </motion.button>
          </motion.form>

          {/* City Quick Pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '24px', flexWrap: 'wrap', alignItems: 'center' }}
          >
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Popular:</span>
            {['Mumbai', 'Bengaluru', 'Delhi NCR', 'Pune', 'Hyderabad'].map((city) => (
              <motion.div key={city} whileHover={{ y: -3, scale: 1.06 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to={`/properties?city=${city}`}
                  style={{
                    fontSize: '0.82rem',
                    color: '#ffffff',
                    background: 'rgba(255, 255, 255, 0.14)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '5px 14px',
                    borderRadius: '9999px',
                    display: 'inline-block',
                    backdropFilter: 'blur(6px)'
                  }}
                >
                  {city}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust & Metric Highlights */}
      <section style={{ maxWidth: '1280px', margin: '-44px auto 70px', padding: '0 24px', position: 'relative', zIndex: 10 }}>
        <ScrollReveal direction="up" delay={0.1}>
          <div
            style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              padding: '30px',
              boxShadow: 'var(--shadow-xl)',
              border: '1px solid var(--border-color)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '24px'
            }}
          >
            <motion.div whileHover={{ y: -4 }} transition={SPRING_SNAPPY} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'var(--badge-gold-bg)', color: 'var(--badge-gold-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                  <AnimatedCounter value={2500} prefix="₹" suffix="+ Cr" />
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Portfolio Delivered</div>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} transition={SPRING_SNAPPY} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'var(--badge-success-bg)', color: 'var(--badge-success-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                  <AnimatedCounter value={100} suffix="% RERA" />
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Verified Clean Titles</div>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} transition={SPRING_SNAPPY} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'var(--badge-info-bg)', color: 'var(--badge-info-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                  <AnimatedCounter value={15000} suffix="+" />
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Elite Homeowners</div>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} transition={SPRING_SNAPPY} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'var(--badge-purple-bg)', color: 'var(--badge-purple-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Award size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                  <AnimatedCounter value={28} suffix="+ Years" />
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Industry Legacy</div>
              </div>
            </motion.div>
          </div>
        </ScrollReveal>
      </section>

      {/* Featured Properties Section */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 80px', padding: '0 24px' }}>
        <ScrollReveal direction="up">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="badge badge-gold" style={{ marginBottom: '8px' }}>Exclusive Collection</span>
              <h2 style={{ fontSize: '2.2rem', color: 'var(--text-heading)' }}>Featured Masterpieces</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '4px' }}>
                Handpicked residences known for iconic architecture, prime locations, and capital appreciation.
              </p>
            </div>
            <Link to="/properties" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              View All Properties <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Loading luxury residences...
          </div>
        ) : featuredProperties.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <Building size={44} style={{ color: 'var(--accent)', margin: '0 auto 14px' }} />
            <h3 style={{ color: 'var(--text-heading)', marginBottom: '8px' }}>No Featured Properties Published Yet</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 20px' }}>
              Properties added and marked as featured by your administrators will appear in this showcase automatically.
            </p>
            <Link to="/properties" className="btn btn-outline">
              Browse All Listings <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <StaggerContainer className="properties-grid" staggerDelay={0.1}>
            {featuredProperties.map((property) => (
              <StaggerItem key={property._id}>
                <PropertyCard property={property} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </section>

      {/* Real Estate Categories with 3D Tilt Cards */}
      <section style={{ background: 'var(--bg-card)', padding: '80px 24px', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <ScrollReveal direction="up">
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <span className="badge badge-gold" style={{ marginBottom: '8px' }}>Diverse Portfolio</span>
              <h2 style={{ fontSize: '2.2rem', color: 'var(--text-heading)' }}>Explore by Property Category</h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '8px auto 0' }}>
                From bespoke sky villas to grade-A commercial real estate developments.
              </p>
            </div>
          </ScrollReveal>

          <StaggerContainer style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }} staggerDelay={0.09}>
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
              <StaggerItem key={cat.type}>
                <Tilt3DCard maxTilt={6} style={{ borderRadius: 'var(--radius-lg)' }}>
                  <Link
                    to={`/properties?propertyType=${cat.type}`}
                    className="cat-card"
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
                      boxShadow: 'var(--shadow-md)',
                      border: '1px solid rgba(255,255,255,0.08)'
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
                        transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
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
                        background: 'linear-gradient(to top, rgba(7, 11, 20, 0.95), rgba(7, 11, 20, 0.2))',
                        zIndex: 2
                      }}
                    />
                    <div style={{ position: 'relative', zIndex: 3 }}>
                      <h3 style={{ fontSize: '1.4rem', marginBottom: '6px' }}>{cat.title}</h3>
                      <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '12px' }}>{cat.desc}</p>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-light)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        Browse Listings <ArrowRight size={14} className="cat-arrow" />
                      </span>
                    </div>
                  </Link>
                </Tilt3DCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
