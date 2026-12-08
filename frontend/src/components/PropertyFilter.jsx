import React from 'react';
import { Search, RotateCcw, Filter } from 'lucide-react';
import { PROPERTY_TYPES, LISTING_TYPES, MAJOR_CITIES, PRICE_RANGES, BEDROOM_OPTIONS } from '../utils/constants';

const PropertyFilter = ({ filters, onChange, onReset, availableCities = [] }) => {
  const cities = availableCities.length > 0 ? availableCities : MAJOR_CITIES;

  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...filters, [name]: value });
  };

  const handlePriceChange = (e) => {
    const val = e.target.value;
    if (!val) {
      onChange({ ...filters, priceRange: '', minPrice: '', maxPrice: '' });
      return;
    }
    const [min, max] = val.split('-');
    onChange({
      ...filters,
      priceRange: val,
      minPrice: min || '',
      maxPrice: max || ''
    });
  };

  return (
    <div className="filter-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--text-heading)', fontWeight: '700' }}>
        <Filter size={18} style={{ color: 'var(--accent)' }} />
        <span>Filter Properties</span>
      </div>

      <div className="filter-grid">
        {/* Search Input */}
        <div className="filter-group" style={{ gridColumn: 'span 2' }}>
          <label>Search Keyword</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
            <input
              type="text"
              name="search"
              placeholder="Search by project name, address or landmark..."
              className="filter-input"
              style={{ paddingLeft: '38px' }}
              value={filters.search || ''}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* City Filter */}
        <div className="filter-group">
          <label>City / Location</label>
          <select
            name="city"
            className="filter-select"
            value={filters.city || ''}
            onChange={handleChange}
          >
            <option value="">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Property Type Filter */}
        <div className="filter-group">
          <label>Property Type</label>
          <select
            name="propertyType"
            className="filter-select"
            value={filters.propertyType || ''}
            onChange={handleChange}
          >
            <option value="">All Types</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Listing Type Filter */}
        <div className="filter-group">
          <label>Listing Type</label>
          <select
            name="listingType"
            className="filter-select"
            value={filters.listingType || ''}
            onChange={handleChange}
          >
            <option value="">Buy / Rent / Lease</option>
            {LISTING_TYPES.map((lt) => (
              <option key={lt} value={lt}>
                For {lt}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className="filter-group">
          <label>Price Range</label>
          <select
            name="priceRange"
            className="filter-select"
            value={filters.priceRange || ''}
            onChange={handlePriceChange}
          >
            {PRICE_RANGES.map((range, idx) => (
              <option
                key={idx}
                value={range.min !== '' || range.max !== '' ? `${range.min}-${range.max}` : ''}
              >
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {/* Bedrooms */}
        <div className="filter-group">
          <label>Bedrooms</label>
          <select
            name="bedrooms"
            className="filter-select"
            value={filters.bedrooms || ''}
            onChange={handleChange}
          >
            {BEDROOM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Reset button */}
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={onReset}
            style={{ width: '100%', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyFilter;

