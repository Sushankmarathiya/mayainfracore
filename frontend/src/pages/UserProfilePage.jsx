import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { User, Phone, Mail, CheckCircle2 } from 'lucide-react';
import { MAJOR_CITIES, PROPERTY_TYPES } from '../utils/constants';

const UserProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [preferredCities, setPreferredCities] = useState(user?.preferences?.preferredCities || []);
  const [propertyTypes, setPropertyTypes] = useState(user?.preferences?.propertyTypes || []);
  const [budgetMax, setBudgetMax] = useState(user?.preferences?.budgetMax || 50000000);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const toggleCity = (city) => {
    if (preferredCities.includes(city)) {
      setPreferredCities(preferredCities.filter((c) => c !== city));
    } else {
      setPreferredCities([...preferredCities, city]);
    }
  };

  const toggleType = (type) => {
    if (propertyTypes.includes(type)) {
      setPropertyTypes(propertyTypes.filter((t) => t !== type));
    } else {
      setPropertyTypes([...propertyTypes, type]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      await updateUserProfile({
        name,
        email,
        preferences: {
          preferredCities,
          propertyTypes,
          budgetMax: Number(budgetMax)
        }
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <h2>Please Sign In</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Log in to view and customize your buyer profile.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto 80px', padding: '0 24px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--text-heading)' }}>My Profile & Preferences</h1>
        <p style={{ color: 'var(--text-muted)' }}>Customize your property alerts and investment criteria.</p>
      </div>

      {savedSuccess && (
        <div style={{ background: 'var(--badge-success-bg)', color: 'var(--badge-success-text)', padding: '14px 18px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>Your preferences have been updated successfully!</span>
        </div>
      )}

      <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '32px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
        <form onSubmit={handleSubmit}>
          {/* Personal Info */}
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-heading)', marginBottom: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            Account Information
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rohan Verma"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Registered Mobile (Verified)</label>
              <div className="input-with-icon">
                <Phone size={18} className="input-icon" />
                <input
                  type="text"
                  className="form-input"
                  value={user.phone}
                  disabled
                  style={{ backgroundColor: 'var(--bg-subtle)', cursor: 'not-allowed', opacity: 0.7 }}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address (For Inquiries & Reports)</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rohan@example.com"
              />
            </div>
          </div>

          {/* Preferences */}
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-heading)', margin: '28px 0 18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            Real Estate Preferences
          </h3>

          <div className="form-group">
            <label className="form-label">Preferred Investment Cities</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {MAJOR_CITIES.map((city) => {
                const isSelected = preferredCities.includes(city);
                return (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    key={city}
                    onClick={() => toggleCity(city)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      background: isSelected ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: isSelected ? '#ffffff' : 'var(--text-main)',
                      border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border-color)',
                      transition: 'all 0.15s'
                    }}
                  >
                    {city}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Property Categories of Interest</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {PROPERTY_TYPES.map((type) => {
                const isSelected = propertyTypes.includes(type);
                return (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    key={type}
                    onClick={() => toggleType(type)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      background: isSelected ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: isSelected ? '#ffffff' : 'var(--text-main)',
                      border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border-color)',
                      transition: 'all 0.15s'
                    }}
                  >
                    {type}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-accent"
            style={{ marginTop: '24px', padding: '12px 28px' }}
          >
            {saving ? 'Saving Preferences...' : 'Save Preferences'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserProfilePage;

