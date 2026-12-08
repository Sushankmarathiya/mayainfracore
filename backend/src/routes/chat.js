const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');
const Property = require('../models/Property');
const { optionalAuth } = require('../middleware/auth');
const { formatPriceINR } = require('../utils/formatters');

const CITY_ALIASES = [
  { key: 'Mumbai', patterns: ['mumbai', 'worli', 'bandra'] },
  { key: 'Bengaluru', patterns: ['bengaluru', 'bangalore', 'whitefield'] },
  { key: 'Delhi NCR', patterns: ['delhi', 'ncr', 'gurugram', 'gurgaon', 'noida', 'cyber city'] },
  { key: 'Pune', patterns: ['pune', 'baner'] },
  { key: 'Hyderabad', patterns: ['hyderabad', 'gachibowli', 'nanakramguda'] },
  { key: 'Goa', patterns: ['goa'] },
  { key: 'Chennai', patterns: ['chennai'] },
  { key: 'Kolkata', patterns: ['kolkata'] }
];

const TYPE_ALIASES = [
  { key: 'Penthouse', patterns: ['penthouse', 'penthouses', 'duplex'] },
  { key: 'Villa', patterns: ['villa', 'villas', 'bungalow', 'eco-villa'] },
  { key: 'Apartment', patterns: ['apartment', 'apartments', 'flat', 'flats', 'condo', 'residence'] },
  { key: 'Commercial', patterns: ['commercial', 'office', 'corporate', 'suite', 'workspace'] },
  { key: 'Plot', patterns: ['plot', 'plots', 'land'] },
  { key: 'Townhouse', patterns: ['townhouse', 'townhouses'] }
];

const parseBudgetINR = (text) => {
  const crMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore|crores)/i);
  if (crMatch) return Math.round(parseFloat(crMatch[1]) * 10000000);

  const lacMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lac|lacs|lakh|lakhs)/i);
  if (lacMatch) return Math.round(parseFloat(lacMatch[1]) * 100000);

  return null;
};

const toRecommendationSnapshot = (prop) => ({
  _id: prop._id,
  title: prop.title,
  city: prop.location?.city || 'India',
  price: prop.price,
  propertyType: prop.propertyType,
  listingType: prop.listingType,
  bedrooms: prop.features?.bedrooms || 0,
  carpetAreaSqFt: prop.features?.carpetAreaSqFt || 0,
  image:
    prop.images && prop.images.length > 0
      ? prop.images[0].url
      : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
});

const generateChatbotReply = async ({ text, userName, propertyId }) => {
  const lower = text.toLowerCase().trim();
  let contextProperty = null;

  if (propertyId) {
    try {
      contextProperty = await Property.findById(propertyId);
    } catch (e) {
      contextProperty = null;
    }
  }

  // 1. Check EMI / Loan calculation intent
  if (/\b(emi|loan|mortgage|interest|installment)\b/i.test(lower)) {
    let amount = parseBudgetINR(lower);
    let label = '';
    if (!amount && contextProperty) {
      amount = Math.round(contextProperty.price * 0.8);
      label = ` (80% of ${contextProperty.title}'s price)`;
    } else if (!amount) {
      amount = 10000000; // Default 1 Cr
      label = ' (example ₹1.00 Cr loan)';
    }

    const rate = 8.5 / (12 * 100);
    const months = 20 * 12;
    const emi = Math.round((amount * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1));

    return {
      message: `For a home loan of ${formatPriceINR(amount)}${label} at 8.5% p.a. over 20 years, your estimated monthly EMI is **${formatPriceINR(emi)}/month**. You can also fine-tune loan amount, interest rate, and tenure on any property's detail page.`,
      recommendations: contextProperty ? [toRecommendationSnapshot(contextProperty)] : [],
      quickReplies: ['EMI for ₹2 Cr', 'Show properties under ₹2 Cr', 'Schedule a Site Visit']
    };
  }

  // 2. Context-specific questions on a PropertyDetailPage
  if (
    contextProperty &&
    /\b(this|price|cost|amenity|amenities|carpet|area|sqft|bhk|bedroom|floor|furnish|possession|address|location|facing|parking|detail|about)\b/i.test(lower) &&
    !CITY_ALIASES.some((c) => c.key !== contextProperty.location?.city && c.patterns.some((p) => lower.includes(p)))
  ) {
    const f = contextProperty.features || {};
    const amenitiesText = (contextProperty.amenities || []).slice(0, 5).join(', ') || 'Clubhouse, Security, Parking';
    return {
      message: `Here are the details for **${contextProperty.title}** (${contextProperty.location?.city}):\n• **Price:** ${formatPriceINR(contextProperty.price)} (${contextProperty.listingType})\n• **Configuration:** ${f.bedrooms ? `${f.bedrooms} BHK, ` : ''}${f.carpetAreaSqFt} sq ft (${f.furnishing})\n• **Location:** ${contextProperty.location?.address}\n• **Possession:** ${contextProperty.possessionDate || 'Ready to Move'}\n• **Top Amenities:** ${amenitiesText}\n\nYou can submit a site visit request using the advisor form right on this page!`,
      recommendations: [],
      quickReplies: ['Calculate EMI for this', 'Schedule a Site Visit', 'Show similar properties']
    };
  }

  // 3. Site visit / booking / advisor contact intent
  if (/\b(visit|tour|book|schedule|appointment|callback|call|contact|advisor|agent|phone|email|office|address|hours)\b/i.test(lower)) {
    return {
      message: `We'd love to arrange a private viewing or connect you with a senior advisor!\n• **Site Visits:** Open any property and click **"Send Inquiry to Advisor"** with your preferred inquiry type ("Schedule Private Site Visit").\n• **Direct Hotline:** +91 22 8900 1200 (Mon–Sat, 9:00 AM – 8:00 PM IST)\n• **Email:** concierge@mayainfracore.com\n• **HQ:** Tower 1, Maya Infracore Plaza, Worli, Mumbai 400018`,
      recommendations: [],
      quickReplies: ['Show Featured Properties', 'Properties in Mumbai', 'RERA & Verification']
    };
  }

  // 4. RERA / Legal / Account / OTP help
  if (/\b(rera|legal|verified|verify|trust|safe|otp|login|register|save|favorite|shortlist)\b/i.test(lower)) {
    if (/\b(otp|login|register|account|save|favorite|shortlist)\b/i.test(lower)) {
      return {
        message: `You can register or sign in instantly on the **Sign In / Register** page using your 10-digit mobile number and a 6-digit SMS OTP. Once signed in, click the heart icon on any listing to save it to your **Saved Properties** shortlist!`,
        recommendations: [],
        quickReplies: ['Show Featured Properties', 'Properties in Bengaluru', 'Calculate Home Loan EMI']
      };
    }
    return {
      message: `All Maya Infracore listings undergo strict title due diligence and are **100% RERA compliant** and **ISO 9001:2026** certified. Every verified property carries a green Verified badge on its listing card.`,
      recommendations: [],
      quickReplies: ['Show Featured Properties', 'Schedule a Site Visit', 'Contact Advisor']
    };
  }

  // 5. Property Search Intent (City, Type, Bedrooms, Budget, Listing Type, Featured)
  const matchedCity = CITY_ALIASES.find((c) => c.patterns.some((p) => lower.includes(p)))?.key || null;
  const matchedType = TYPE_ALIASES.find((t) => t.patterns.some((p) => lower.includes(p)))?.key || null;
  const budgetMax = parseBudgetINR(lower);
  const bhkMatch = lower.match(/(\d)\s*\+?\s*bhk/i);
  const matchedBedrooms = bhkMatch ? parseInt(bhkMatch[1], 10) : null;
  const isRentOrLease = /\b(rent|lease|rental)\b/i.test(lower);
  const wantsSearch =
    matchedCity ||
    matchedType ||
    budgetMax ||
    matchedBedrooms ||
    isRentOrLease ||
    /\b(property|properties|home|homes|house|houses|featured|luxury|buy|show|find|search|list|available|similar)\b/i.test(lower);

  if (wantsSearch) {
    const query = { status: { $in: ['Available', 'Under Offer'] } };
    if (matchedCity) query['location.city'] = matchedCity;
    if (matchedType) query.propertyType = matchedType;
    if (budgetMax) query.price = { $lte: budgetMax };
    if (matchedBedrooms) {
      query['features.bedrooms'] = matchedBedrooms >= 4 ? { $gte: 4 } : matchedBedrooms;
    }
    if (isRentOrLease) {
      query.listingType = { $in: ['Rent', 'Lease'] };
    }

    const matches = await Property.find(query).sort({ isFeatured: -1, createdAt: -1 }).limit(3);

    if (matches.length > 0) {
      const filtersUsed = [
        matchedType,
        matchedBedrooms ? `${matchedBedrooms} BHK` : null,
        matchedCity ? `in ${matchedCity}` : null,
        budgetMax ? `under ${formatPriceINR(budgetMax)}` : null,
        isRentOrLease ? 'for Rent/Lease' : null
      ].filter(Boolean);

      const summaryLabel = filtersUsed.length > 0 ? filtersUsed.join(' ') : 'available luxury properties';
      return {
        message: `I found **${matches.length}** top ${summaryLabel} matching your request. Click any card below to inspect full specs, photos, and EMI options:`,
        recommendations: matches.map(toRecommendationSnapshot),
        quickReplies: ['Properties in Mumbai', 'Show Luxury Villas', 'Calculate Home Loan EMI']
      };
    }

    // Fallback to featured properties when strict filter has 0 results
    const fallback = await Property.find({ status: 'Available' }).sort({ isFeatured: -1, createdAt: -1 }).limit(3);
    if (fallback.length === 0) {
      return {
        message: `No active property listings are published right now. New listings added by our team will appear here automatically—or you can reach our advisory desk at **+91 22 8900 1200**.`,
        recommendations: [],
        quickReplies: ['Calculate Home Loan EMI', 'Contact Advisor', 'RERA & Verification']
      };
    }
    return {
      message: `I couldn't find an exact match for that combination right now, but here are our most popular available properties you might like:`,
      recommendations: fallback.map(toRecommendationSnapshot),
      quickReplies: ['Properties in Mumbai', 'Properties in Bengaluru', 'Properties in Pune']
    };
  }

  // 6. Greeting / General Help
  if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening|help|start)\b/i.test(lower)) {
    return {
      message: `Hello${userName && userName !== 'Guest Visitor' ? ` ${userName}` : ''}! I'm **Maya AI**, your 24/7 real estate assistant. I can help you:\n• Find apartments, villas, penthouses & commercial suites\n• Filter by city (Mumbai, Bengaluru, Pune, Delhi NCR, Hyderabad) or budget\n• Estimate home loan EMIs\n• Answer RERA, site visit, and account questions\n\nWhat kind of property are you looking for today?`,
      recommendations: [],
      quickReplies: ['Show Featured Properties', 'Properties in Mumbai', 'Show Luxury Villas', 'Calculate Home Loan EMI']
    };
  }

  // 7. Smart default response
  const featured = await Property.find({ status: 'Available', isFeatured: true }).sort({ createdAt: -1 }).limit(2);
  if (featured.length === 0) {
    return {
      message: `I'm **Maya AI**, your Maya Infracore property assistant! Ask me to estimate home loan EMIs, explain RERA verification, or share contact details for scheduling a consultation.`,
      recommendations: [],
      quickReplies: ['Calculate Home Loan EMI', 'Contact Advisor', 'RERA & Verification']
    };
  }
  return {
    message: `I'm **Maya AI**, your Maya Infracore property assistant! Try asking me things like *"3 BHK apartments in Mumbai"*, *"luxury villas"*, *"properties under 2 cr"*, *"EMI for 1.5 cr"*, or *"how to book a site visit"*. Meanwhile, here are two featured residences:`,
    recommendations: featured.map(toRecommendationSnapshot),
    quickReplies: ['Show Featured Properties', 'Properties in Bengaluru', 'Calculate Home Loan EMI', 'Contact Advisor']
  };
};

/**
 * @route   GET /api/chat/messages/:conversationId
 * @desc    Get chatbot message history for a session/user
 * @access  Public / Authenticated
 */
router.get('/messages/:conversationId', optionalAuth, async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const messages = await ChatMessage.find({ conversationId })
      .sort({ createdAt: 1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/chat/messages/:conversationId
 * @desc    Clear/reset chatbot conversation history
 * @access  Public / Authenticated
 */
router.delete('/messages/:conversationId', optionalAuth, async (req, res, next) => {
  try {
    await ChatMessage.deleteMany({ conversationId: req.params.conversationId });
    return res.status(200).json({
      success: true,
      message: 'Chatbot conversation cleared.'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/chat/bot
 * @desc    Send a prompt to the Maya AI Real Estate Chatbot and receive an instant intelligent reply
 * @access  Public / Authenticated
 */
router.post('/bot', optionalAuth, async (req, res, next) => {
  try {
    const { conversationId, message, propertyId } = req.body;

    if (!conversationId || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'conversationId and message are required.'
      });
    }

    const userName = req.admin
      ? req.admin.name
      : req.user
        ? req.user.name || req.user.phone
        : 'Guest Visitor';

    const userMessage = await ChatMessage.create({
      conversationId,
      senderType: 'user',
      senderId: req.user ? req.user._id : req.admin ? req.admin._id : null,
      senderName: userName,
      message: message.trim(),
      propertyId: propertyId || null
    });

    const botResponse = await generateChatbotReply({
      text: message.trim(),
      userName,
      propertyId
    });

    const botMessage = await ChatMessage.create({
      conversationId,
      senderType: 'bot',
      senderName: 'Maya AI Assistant',
      message: botResponse.message,
      propertyId: propertyId || null,
      recommendations: botResponse.recommendations || [],
      quickReplies: botResponse.quickReplies || []
    });

    return res.status(201).json({
      success: true,
      data: {
        userMessage,
        botMessage
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
