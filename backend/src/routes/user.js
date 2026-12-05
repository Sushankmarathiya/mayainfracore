const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Property = require('../models/Property');
const { authenticate, requireUser } = require('../middleware/auth');

// All user routes require customer/user authentication
router.use(authenticate, requireUser);

/**
 * @route   GET /api/user/profile
 * @desc    Get user profile details
 * @access  Private (User)
 */
router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedProperties');
    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/user/profile
 * @desc    Update user profile & preferences
 * @access  Private (User)
 */
router.put('/profile', async (req, res, next) => {
  try {
    const { name, email, preferences, avatar } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name.trim();
    if (email) user.email = email.trim();
    if (avatar !== undefined) user.avatar = avatar;
    if (preferences) {
      user.preferences = {
        ...user.preferences,
        ...preferences
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/user/saved-properties
 * @desc    Get all saved properties for user
 * @access  Private (User)
 */
router.get('/saved-properties', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedProperties',
      match: { status: { $ne: 'Draft' } }
    });

    return res.status(200).json({
      success: true,
      count: user.savedProperties.length,
      data: user.savedProperties
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/user/saved-properties/:propertyId
 * @desc    Save a property to favorites
 * @access  Private (User)
 */
router.post('/saved-properties/:propertyId', async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const user = await User.findById(req.user._id);
    const exists = user.savedProperties.some((id) => id.toString() === propertyId);

    if (!exists) {
      user.savedProperties.push(propertyId);
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Property saved to favorites',
      savedProperties: user.savedProperties
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/user/saved-properties/:propertyId
 * @desc    Remove a property from favorites
 * @access  Private (User)
 */
router.delete('/saved-properties/:propertyId', async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    const user = await User.findById(req.user._id);

    user.savedProperties = user.savedProperties.filter(
      (id) => id.toString() !== propertyId
    );
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Property removed from saved',
      savedProperties: user.savedProperties
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

