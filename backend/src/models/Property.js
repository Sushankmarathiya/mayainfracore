const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required']
    },
    propertyType: {
      type: String,
      enum: ['Apartment', 'Villa', 'Penthouse', 'Commercial', 'Plot', 'Townhouse'],
      default: 'Apartment',
      required: true
    },
    listingType: {
      type: String,
      enum: ['Sale', 'Rent', 'Lease'],
      default: 'Sale'
    },
    status: {
      type: String,
      enum: ['Available', 'Under Offer', 'Sold', 'Pending Approval', 'Draft'],
      default: 'Available'
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0
    },
    pricePerSqFt: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'INR'
    },
    location: {
      address: { type: String, required: true },
      landmark: { type: String, default: '' },
      city: { type: String, required: true, trim: true },
      state: { type: String, default: 'Maharashtra' },
      pincode: { type: String, default: '' },
      country: { type: String, default: 'India' },
      coordinates: {
        lat: { type: Number, default: 19.076 },
        lng: { type: Number, default: 72.8777 }
      }
    },
    features: {
      bedrooms: { type: Number, default: 2 },
      bathrooms: { type: Number, default: 2 },
      balconies: { type: Number, default: 1 },
      carpetAreaSqFt: { type: Number, required: true },
      superAreaSqFt: { type: Number, default: 0 },
      furnishing: {
        type: String,
        enum: ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'],
        default: 'Semi-Furnished'
      },
      floor: { type: Number, default: 5 },
      totalFloors: { type: Number, default: 20 },
      parkingSpaces: { type: Number, default: 1 },
      facing: {
        type: String,
        enum: ['East', 'North', 'West', 'South', 'North-East', 'South-East', 'North-West', 'South-West'],
        default: 'East'
      }
    },
    amenities: [
      {
        type: String,
        trim: true
      }
    ],
    images: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
        isFeatured: { type: Boolean, default: false }
      }
    ],
    virtualTourUrl: {
      type: String,
      default: ''
    },
    possessionDate: {
      type: String,
      default: 'Ready to Move'
    },
    ageOfProperty: {
      type: String,
      default: '0-1 Year'
    },
    addedBy: {
      adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
      },
      name: { type: String, default: 'Maya Admin' },
      role: { type: String, default: 'admin' }
    },
    viewsCount: {
      type: Number,
      default: 0
    },
    inquiriesCount: {
      type: Number,
      default: 0
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isVerified: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Generate slug and calculate pricePerSqFt before saving
propertySchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Math.floor(Math.random() * 1000);
  }
  if (this.features && this.features.carpetAreaSqFt > 0 && this.price > 0) {
    this.pricePerSqFt = Math.round(this.price / this.features.carpetAreaSqFt);
  }
  next();
});

module.exports = mongoose.model('Property', propertySchema);

