const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const ActivityLog = require('../models/ActivityLog');
const { authenticate, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateProperty } = require('../middleware/validation');
const { samplePropertyImages } = require('../services/storageService');
const notificationService = require('../services/notificationService');

/**
 * @route   GET /api/properties
 * @desc    Search and filter properties (Public)
 * @access  Public
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      search,
      city,
      propertyType,
      listingType,
      status,
      minPrice,
      maxPrice,
      bedrooms,
      furnishing,
      isFeatured,
      sort = 'newest',
      page = 1,
      limit = 12
    } = req.query;

    const query = {};

    // Standard visitors only see Available or non-draft properties
    if (!req.admin) {
      query.status = { $in: ['Available', 'Under Offer', 'Sold'] };
    } else if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } },
        { 'location.landmark': { $regex: search, $options: 'i' } }
      ];
    }

    if (city) {
      query['location.city'] = { $regex: new RegExp(`^${city}$`, 'i') };
    }

    if (propertyType) {
      query.propertyType = propertyType;
    }

    if (listingType) {
      query.listingType = listingType;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (bedrooms) {
      if (bedrooms === '4+' || bedrooms === '4') {
        query['features.bedrooms'] = { $gte: 4 };
      } else {
        query['features.bedrooms'] = Number(bedrooms);
      }
    }

    if (furnishing) {
      query['features.furnishing'] = furnishing;
    }

    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { price: 1 };
    if (sort === 'price_desc') sortOptions = { price: -1 };
    if (sort === 'views') sortOptions = { viewsCount: -1 };
    if (sort === 'oldest') sortOptions = { createdAt: 1 };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Collect available cities for dynamic filter dropdown
    const availableCities = await Property.distinct('location.city');

    return res.status(200).json({
      success: true,
      count: properties.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      availableCities,
      data: properties
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/properties/featured
 * @desc    Get featured properties for landing page showcase
 * @access  Public
 */
router.get('/featured', async (req, res, next) => {
  try {
    const featured = await Property.find({
      status: 'Available',
      isFeatured: true
    })
      .sort({ createdAt: -1 })
      .limit(6);

    return res.status(200).json({
      success: true,
      count: featured.length,
      data: featured
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/properties/:id
 * @desc    Get single property details and increment view count
 * @access  Public
 */
router.get('/:id', async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found.'
      });
    }

    // Increment views asynchronously
    property.viewsCount += 1;
    await property.save();

    // Find similar properties in same city or property type
    const similar = await Property.find({
      _id: { $ne: property._id },
      $or: [
        { 'location.city': property.location.city },
        { propertyType: property.propertyType }
      ],
      status: 'Available'
    })
      .limit(3)
      .select('title price location features images propertyType listingType');

    return res.status(200).json({
      success: true,
      data: property,
      similar
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/properties
 * @desc    Create a new property listing (Admin only)
 * @access  Private (Admin / Main Admin)
 */
router.post('/', authenticate, requireAdmin, validateProperty, async (req, res, next) => {
  try {
    const propertyData = req.body;

    // Attach creator details
    propertyData.addedBy = {
      adminId: req.admin._id,
      name: req.admin.name,
      role: req.admin.role
    };

    // If no images were provided, pick curated sample images
    if (!propertyData.images || propertyData.images.length === 0) {
      const type = propertyData.propertyType || 'Apartment';
      const defaults = samplePropertyImages[type] || samplePropertyImages.Apartment;
      propertyData.images = defaults.map((url, idx) => ({
        url,
        caption: `${propertyData.title} view ${idx + 1}`,
        isFeatured: idx === 0
      }));
    }

    const newProperty = await Property.create(propertyData);

    // Track activity for Main Admin audit log
    await ActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'PROPERTY_CREATE',
      details: `Admin ${req.admin.name} listed new property "${newProperty.title}" in ${newProperty.location.city}`,
      entityType: 'Property',
      entityId: newProperty._id,
      changes: {
        after: newProperty.toObject()
      },
      ipAddress: req.ip || '127.0.0.1'
    });

    // Notify users & administrators
    await notificationService.notify({
      recipientType: 'All',
      title: 'New Property Listed!',
      message: `${newProperty.title} in ${newProperty.location.city} is now available.`,
      type: 'property',
      link: `/properties/${newProperty._id}`
    });

    return res.status(201).json({
      success: true,
      message: 'Property listing created successfully.',
      data: newProperty
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/properties/:id
 * @desc    Update property listing (Admin only)
 * @access  Private (Admin / Main Admin)
 */
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.'
      });
    }

    const beforeState = property.toObject();

    // Update fields
    Object.assign(property, req.body);
    const updatedProperty = await property.save();

    // Track activity for Main Admin audit log
    await ActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'PROPERTY_UPDATE',
      details: `Admin ${req.admin.name} updated property "${updatedProperty.title}"`,
      entityType: 'Property',
      entityId: updatedProperty._id,
      changes: {
        before: beforeState,
        after: updatedProperty.toObject()
      },
      ipAddress: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: 'Property updated successfully.',
      data: updatedProperty
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/properties/:id
 * @desc    Delete property listing (Admin only)
 * @access  Private (Admin / Main Admin)
 */
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.'
      });
    }

    const deletedData = property.toObject();
    await Property.findByIdAndDelete(req.params.id);

    // Track activity for Main Admin audit log
    await ActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'PROPERTY_DELETE',
      details: `Admin ${req.admin.name} removed property "${deletedData.title}" (ID: ${deletedData._id})`,
      entityType: 'Property',
      entityId: deletedData._id,
      changes: {
        before: deletedData,
        after: null
      },
      ipAddress: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: 'Property removed successfully.'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

