import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropertyCard from '../components/PropertyCard';
import PropertyFilter from '../components/PropertyFilter';
import { StaggerContainer, StaggerItem, LUXURY_EASE } from '../components/MotionPrimitives';
import api from '../services/api';
import { Building2, ChevronLeft, ChevronRight } from 'lucide-react';

const PropertyListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [availableCities, setAvailableCities] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentPage = parseInt(searchParams.get('page') || '1', 10) || 1;

  // Parse filters from URL
  const filters = {
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    propertyType: searchParams.get('propertyType') || '',
    listingType: searchParams.get('listingType') || '',
    priceRange: searchParams.get('priceRange') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    sort: searchParams.get('sort') || 'newest'
  };

  const handleFilterChange = (newFilters, resetPage = true) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.set(key, val);
      }
    });
    if (!resetPage && newFilters.page) {
      params.set('page', newFilters.page);
    }
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
          setTotalPages(res.data.totalPages || 1);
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
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
        >
          Prime Real Estate Portfolio
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: LUXURY_EASE }}
        >
          Explore verified luxury residences, penthouses, and commercial plots across India's tier-1 economic hubs.
        </motion.p>
      </div>

      <div className="properties-main-container">
        {/* Filter Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: LUXURY_EASE }}
        >
          <PropertyFilter
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            availableCities={availableCities}
          />
        </motion.div>

        {/* Results Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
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
          <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <Building2 size={48} style={{ color: 'var(--accent)', margin: '0 auto 16px' }} />
            <h3 style={{ color: 'var(--text-heading)' }}>No Properties Found</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px', maxWidth: '400px', margin: '8px auto 20px' }}>
              We could not find any properties matching your current filter criteria. Try clearing some filters.
            </p>
            <button className="btn btn-outline" onClick={handleResetFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <StaggerContainer key={searchParams.toString()} className="properties-grid" staggerDelay={0.07}>
              {properties.map((property) => (
                <StaggerItem key={property._id}>
                  <PropertyCard property={property} />
                </StaggerItem>
              ))}
            </StaggerContainer>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '48px' }}>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-muted)' }}>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PropertyListPage;
