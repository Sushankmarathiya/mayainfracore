import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import PropertyFilter from '../components/PropertyFilter';
import api from '../services/api';
import { Building2 } from 'lucide-react';

const PropertyListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [availableCities, setAvailableCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Parse filters from URL
  const filters = {
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    propertyType: searchParams.get('propertyType') || '',
    priceRange: searchParams.get('priceRange') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    sort: searchParams.get('sort') || 'newest'
  };

  const handleFilterChange = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.set(key, val);
      }
    });
    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const queryParams = searchParams.toString();
        const res = await api.get(`/properties?${queryParams}`);
        if (res.data.success) {
          setProperties(res.data.data);
          setTotal(res.data.total);
          if (res.data.availableCities) {
            setAvailableCities(res.data.availableCities);
          }
        }
      } catch (err) {
        console.error('Error fetching properties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [searchParams]);

  return (
    <div>
      {/* Header Banner */}
      <div className="properties-page-header">
        <h1>Prime Real Estate Portfolio</h1>
        <p>Explore verified luxury residences, penthouses, and commercial plots across India's tier-1 economic hubs.</p>
      </div>

      <div className="properties-main-container">
        {/* Filter Card */}
        <PropertyFilter
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          availableCities={availableCities}
        />

        {/* Results Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Showing <strong>{properties.length}</strong> of <strong>{total}</strong> properties found
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sort by:</span>
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange({ ...filters, sort: e.target.value })}
              className="filter-select"
              style={{ width: 'auto', padding: '6px 12px' }}
            >
              <option value="newest">Newest Listed</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="views">Most Viewed</option>
            </select>
          </div>
        </div>

        {/* Property Grid or Empty State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
            Searching database for matching properties...
          </div>
        ) : properties.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <Building2 size={48} style={{ color: 'var(--accent)', margin: '0 auto 16px' }} />
            <h3>No Properties Found</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px', maxWidth: '400px', margin: '8px auto 20px' }}>
              We could not find any properties matching your current filter criteria. Try clearing some filters.
            </p>
            <button className="btn btn-outline" onClick={handleResetFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="properties-grid">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyListPage;

