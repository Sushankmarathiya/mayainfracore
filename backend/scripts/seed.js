require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../src/models/Admin');
const User = require('../src/models/User');
const Property = require('../src/models/Property');
const Inquiry = require('../src/models/Inquiry');
const ActivityLog = require('../src/models/ActivityLog');
const Notification = require('../src/models/Notification');
const ChatMessage = require('../src/models/ChatMessage');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mayainfracore';

const seedDatabase = async () => {
  try {
    console.log('🌱 Connecting to database for seeding...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB.');

    // Clear existing data
    await Admin.deleteMany({});
    await User.deleteMany({});
    await Property.deleteMany({});
    await Inquiry.deleteMany({});
    await ActivityLog.deleteMany({});
    await Notification.deleteMany({});
    await ChatMessage.deleteMany({});
    console.log('🧹 Purged previous collections.');

    // 1. Create Main Admin
    const mainAdmin = await Admin.create({
      name: 'Maya Super Admin',
      email: 'admin@mayainfracore.com',
      phone: '+919876500000',
      password: 'Admin@123456',
      role: 'main_admin',
      department: 'Executive Leadership',
      permissions: ['all', 'manage_properties', 'manage_inquiries', 'manage_admins', 'view_reports', 'manage_users'],
      status: 'active'
    });
    console.log('👑 Main Admin created: admin@mayainfracore.com / Admin@123456');

    // 2. Create Regular Admins
    const admin1 = await Admin.create({
      name: 'Vikram Sharma',
      email: 'agent.sharma@mayainfracore.com',
      phone: '+919876500001',
      password: 'Agent@123456',
      role: 'admin',
      department: 'Luxury Residential',
      permissions: ['manage_properties', 'manage_inquiries'],
      status: 'active',
      createdBy: mainAdmin._id
    });

    const admin2 = await Admin.create({
      name: 'Sarah Kapoor',
      email: 'sarah.kapoor@mayainfracore.com',
      phone: '+919876500002',
      password: 'Agent@123456',
      role: 'admin',
      department: 'Commercial & High-End Villas',
      permissions: ['manage_properties', 'manage_inquiries'],
      status: 'active',
      createdBy: mainAdmin._id
    });
    console.log('👔 Admins created: agent.sharma@mayainfracore.com & sarah.kapoor@mayainfracore.com');

    // 3. Create Sample Test User
    const testUser = await User.create({
      name: 'Rohan Verma',
      email: 'rohan.verma@example.com',
      phone: '+919876543210',
      role: 'user',
      preferences: {
        preferredCities: ['Mumbai', 'Bengaluru'],
        propertyTypes: ['Apartment', 'Villa'],
        budgetMin: 5000000,
        budgetMax: 45000000
      },
      lastLogin: new Date()
    });
    console.log('👤 Test User created: +919876543210 (OTP: 123456)');

    // 4. Create Properties
    const propertiesData = [
      {
        title: 'The Sky Crest Signature Penthouse',
        description: 'Ultra-luxurious 4 BHK duplex penthouse offering uninterrupted 360-degree views of the Arabian Sea. Features bespoke Italian marble, private infinity splash pool, double-height ceiling living salon, and private elevator access.',
        propertyType: 'Penthouse',
        listingType: 'Sale',
        status: 'Available',
        price: 38500000,
        currency: 'INR',
        location: {
          address: 'Tower A, The Imperial Heights, Worli Sea Face',
          landmark: 'Near Bandra-Worli Sea Link',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400018',
          country: 'India',
          coordinates: { lat: 19.0178, lng: 72.8174 }
        },
        features: {
          bedrooms: 4,
          bathrooms: 5,
          balconies: 3,
          carpetAreaSqFt: 4600,
          superAreaSqFt: 5400,
          furnishing: 'Fully Furnished',
          floor: 42,
          totalFloors: 45,
          parkingSpaces: 3,
          facing: 'West'
        },
        amenities: [
          'Private Infinity Pool',
          'Private Elevator',
          '24/7 Concierge',
          'Clubhouse',
          'Gym & Spa',
          'Smart Home Automation',
          'EV Charging Station',
          'Valet Parking'
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80', caption: 'Living Salon with Panoramic Views', isFeatured: true },
          { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', caption: 'Master Bedroom Suite', isFeatured: false },
          { url: 'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1200&q=80', caption: 'Private Sunset Terrace', isFeatured: false }
        ],
        addedBy: {
          adminId: admin1._id,
          name: admin1.name,
          role: admin1.role
        },
        isFeatured: true,
        isVerified: true
      },
      {
        title: 'Emerald Palms Luxury Eco-Villa',
        description: 'Exquisite 5 BHK private villa nestled amidst tranquil greenery in Whitefield. Designed with Scandinavian architecture, floor-to-ceiling glass pavilions, private heated lap pool, solar panel grid, and expansive landscaped gardens.',
        propertyType: 'Villa',
        listingType: 'Sale',
        status: 'Available',
        price: 24500000,
        currency: 'INR',
        location: {
          address: 'Villa 14, Palm Grove Boulevard, EPIP Zone, Whitefield',
          landmark: 'Close to International Tech Park (ITPB)',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560066',
          country: 'India',
          coordinates: { lat: 12.9698, lng: 77.7499 }
        },
        features: {
          bedrooms: 5,
          bathrooms: 5,
          balconies: 2,
          carpetAreaSqFt: 5200,
          superAreaSqFt: 6100,
          furnishing: 'Semi-Furnished',
          floor: 1,
          totalFloors: 2,
          parkingSpaces: 4,
          facing: 'North-East'
        },
        amenities: [
          'Private Heated Pool',
          'Solar Power Backup',
          'Private Garden',
          'Home Theater',
          'Gated Security',
          'Clubhouse',
          'Badminton Court'
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Villa Exterior with Pool', isFeatured: true },
          { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', caption: 'Open Concept Kitchen & Lounge', isFeatured: false },
          { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', caption: 'Lush Garden Path', isFeatured: false }
        ],
        addedBy: {
          adminId: admin2._id,
          name: admin2.name,
          role: admin2.role
        },
        isFeatured: true,
        isVerified: true
      },
      {
        title: 'Aurum Bay Luxury 3 BHK Residence',
        description: 'Sophisticated sea-facing high-rise condominium in Bandra West. Boasting designer fixtures, VRV central air-conditioning, state-of-the-art modular kitchen, and scenic sundecks.',
        propertyType: 'Apartment',
        listingType: 'Sale',
        status: 'Available',
        price: 18500000,
        currency: 'INR',
        location: {
          address: 'Perry Cross Road, Bandra West',
          landmark: 'Near Carter Road Promenade',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400050',
          country: 'India',
          coordinates: { lat: 19.0596, lng: 72.8295 }
        },
        features: {
          bedrooms: 3,
          bathrooms: 3,
          balconies: 2,
          carpetAreaSqFt: 1850,
          superAreaSqFt: 2200,
          furnishing: 'Fully Furnished',
          floor: 18,
          totalFloors: 28,
          parkingSpaces: 2,
          facing: 'West'
        },
        amenities: [
          'Rooftop Lounge',
          'Olympic Size Pool',
          'Fitness Center',
          'Steam & Sauna',
          '24/7 Security',
          'Children Play Area'
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', caption: 'Main Living Room', isFeatured: true },
          { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', caption: 'Dining Area & Balcony', isFeatured: false }
        ],
        addedBy: {
          adminId: admin1._id,
          name: admin1.name,
          role: admin1.role
        },
        isFeatured: true,
        isVerified: true
      },
      {
        title: 'Cyber Towers Grade-A Corporate Suite',
        description: 'Prime commercial office floor in Cyber City Gurugram. Fully equipped with LEED Gold certification, central air conditioning, high-speed fiber backbone, conference suites, and basement parking.',
        propertyType: 'Commercial',
        listingType: 'Lease',
        status: 'Available',
        price: 450000,
        currency: 'INR',
        location: {
          address: 'Tower 9, DLF Cyber City, Phase II',
          landmark: 'Opposite Cyber Hub',
          city: 'Delhi NCR',
          state: 'Haryana',
          pincode: '122002',
          country: 'India',
          coordinates: { lat: 28.4907, lng: 77.0899 }
        },
        features: {
          bedrooms: 0,
          bathrooms: 4,
          balconies: 0,
          carpetAreaSqFt: 3500,
          superAreaSqFt: 4200,
          furnishing: 'Fully Furnished',
          floor: 11,
          totalFloors: 24,
          parkingSpaces: 6,
          facing: 'North'
        },
        amenities: [
          '100% Power Backup',
          'High Speed Elevators',
          'Cafeteria & Lounge',
          '24/7 Security & CCTV',
          'Multi-level Parking'
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', caption: 'Executive Boardroom', isFeatured: true },
          { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', caption: 'Tower Facade', isFeatured: false }
        ],
        addedBy: {
          adminId: admin2._id,
          name: admin2.name,
          role: admin2.role
        },
        isFeatured: false,
        isVerified: true
      },
      {
        title: 'Serenity Hills Premium 3 BHK Garden Flat',
        description: 'Spacious 3 BHK apartment in Baner, Pune overlooking the lush hills. Features peaceful cross ventilation, imported vitrified flooring, large master balcony, and community clubhouse.',
        propertyType: 'Apartment',
        listingType: 'Sale',
        status: 'Available',
        price: 11500000,
        currency: 'INR',
        location: {
          address: 'Baner Pashan Link Road',
          landmark: 'Near Balewadi High Street',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411045',
          country: 'India',
          coordinates: { lat: 18.559, lng: 73.7868 }
        },
        features: {
          bedrooms: 3,
          bathrooms: 3,
          balconies: 2,
          carpetAreaSqFt: 1450,
          superAreaSqFt: 1800,
          furnishing: 'Semi-Furnished',
          floor: 9,
          totalFloors: 16,
          parkingSpaces: 2,
          facing: 'East'
        },
        amenities: [
          'Clubhouse',
          'Swimming Pool',
          'Jogging Track',
          'Tennis Court',
          'Yoga Deck',
          'Solar Lighting'
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80', caption: 'Cozy Living Area', isFeatured: true }
        ],
        addedBy: {
          adminId: admin1._id,
          name: admin1.name,
          role: admin1.role
        },
        isFeatured: true,
        isVerified: true
      },
      {
        title: 'Financial District Skyview 4 BHK Residence',
        description: 'Elite 4 BHK flat in Gachibowli, Hyderabad. Located right next to top tech hubs, offering designer fittings, expansive balcony deck, EV charging slots, and 50,000 sq ft clubhouse.',
        propertyType: 'Apartment',
        listingType: 'Sale',
        status: 'Available',
        price: 16500000,
        currency: 'INR',
        location: {
          address: 'Nanakramguda, Financial District',
          landmark: 'Next to WaveRock IT Park',
          city: 'Hyderabad',
          state: 'Telangana',
          pincode: '500032',
          country: 'India',
          coordinates: { lat: 17.4165, lng: 78.3438 }
        },
        features: {
          bedrooms: 4,
          bathrooms: 4,
          balconies: 3,
          carpetAreaSqFt: 2950,
          superAreaSqFt: 3600,
          furnishing: 'Fully Furnished',
          floor: 21,
          totalFloors: 35,
          parkingSpaces: 2,
          facing: 'North'
        },
        amenities: [
          '50,000 sq ft Clubhouse',
          'Indoor Heated Pool',
          'Squash Court',
          'High Speed Elevators',
          '24/7 Power Backup'
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Living Area', isFeatured: true }
        ],
        addedBy: {
          adminId: admin2._id,
          name: admin2.name,
          role: admin2.role
        },
        isFeatured: true,
        isVerified: true
      }
    ];

    const createdProperties = await Property.insertMany(propertiesData);
    console.log(`🏘️ Created ${createdProperties.length} luxury real estate listings.`);

    // Attach first property to testUser's savedProperties
    testUser.savedProperties.push(createdProperties[0]._id);
    await testUser.save();

    // 5. Create Inquiries
    const sampleInquiry1 = await Inquiry.create({
      property: createdProperties[0]._id,
      user: testUser._id,
      name: testUser.name,
      email: testUser.email,
      phone: testUser.phone,
      message: 'I am interested in scheduling a private site visit for The Sky Crest Penthouse this coming Saturday afternoon.',
      inquiryType: 'Site Visit',
      status: 'In Progress',
      assignedTo: admin1._id,
      adminNotes: [
        {
          note: 'Called client on Wednesday; confirmed site visit for Saturday 3:00 PM.',
          author: admin1.name,
          createdAt: new Date(Date.now() - 24 * 3600 * 1000)
        }
      ]
    });

    const sampleInquiry2 = await Inquiry.create({
      property: createdProperties[1]._id,
      name: 'Aditi Deshmukh',
      email: 'aditi.d@outlook.com',
      phone: '+919811223344',
      message: 'Looking for a 5 BHK villa in Whitefield. Can you share floor plans and bank loan tie-up details?',
      inquiryType: 'Property Inquiry',
      status: 'New'
    });
    console.log('📬 Created sample client inquiries.');

    // 6. Create Activity Logs (Crucial for Main Admin Activity Monitor)
    const logs = [
      {
        admin: admin1._id,
        adminName: admin1.name,
        adminEmail: admin1.email,
        adminRole: admin1.role,
        action: 'PROPERTY_CREATE',
        details: `Admin ${admin1.name} listed new property "${createdProperties[0].title}" in Mumbai`,
        entityType: 'Property',
        entityId: createdProperties[0]._id,
        createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000)
      },
      {
        admin: admin2._id,
        adminName: admin2.name,
        adminEmail: admin2.email,
        adminRole: admin2.role,
        action: 'PROPERTY_CREATE',
        details: `Admin ${admin2.name} listed new property "${createdProperties[1].title}" in Bengaluru`,
        entityType: 'Property',
        entityId: createdProperties[1]._id,
        createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000)
      },
      {
        admin: admin1._id,
        adminName: admin1.name,
        adminEmail: admin1.email,
        adminRole: admin1.role,
        action: 'INQUIRY_STATUS_CHANGE',
        details: `Inquiry #${sampleInquiry1._id} status changed to In Progress`,
        entityType: 'Inquiry',
        entityId: sampleInquiry1._id,
        createdAt: new Date(Date.now() - 24 * 3600 * 1000)
      },
      {
        admin: mainAdmin._id,
        adminName: mainAdmin.name,
        adminEmail: mainAdmin.email,
        adminRole: mainAdmin.role,
        action: 'ADMIN_CREATE',
        details: `Main Admin created new admin account for ${admin1.name} (${admin1.email}) with role "admin"`,
        entityType: 'Admin',
        entityId: admin1._id,
        createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000)
      }
    ];

    await ActivityLog.insertMany(logs);
    console.log(`📜 Created ${logs.length} activity audit log records.`);

    // 7. Create Sample Notifications
    await Notification.insertMany([
      {
        recipientType: 'All',
        title: 'New Luxury Penthouse Launch in Worli',
        message: 'Explore The Sky Crest Signature Penthouse with panoramic sea views now live on Maya Infracore.',
        type: 'property',
        link: `/properties/${createdProperties[0]._id}`
      },
      {
        recipientType: 'User',
        recipientId: testUser._id,
        title: 'Site Visit Confirmed',
        message: 'Your site visit for The Sky Crest Signature Penthouse has been scheduled.',
        type: 'success',
        link: `/properties/${createdProperties[0]._id}`
      },
      {
        recipientType: 'Admin',
        title: 'New Site Visit Request Received',
        message: 'Client Rohan Verma requested a weekend site visit for Worli Penthouse.',
        type: 'inquiry',
        link: '/admin/inquiries'
      }
    ]);
    console.log('🔔 Created platform notifications.');

    // 8. Create Sample Chat Messages
    const conversationId = testUser._id.toString();
    await ChatMessage.insertMany([
      {
        conversationId,
        senderType: 'user',
        senderId: testUser._id,
        senderName: testUser.name,
        message: 'Hello, I wanted to inquire if the Worli Penthouse price includes interior furnishings or if that is extra?',
        propertyId: createdProperties[0]._id,
        createdAt: new Date(Date.now() - 3600 * 1000)
      },
      {
        conversationId,
        senderType: 'admin',
        senderId: admin1._id,
        senderName: admin1.name,
        message: 'Hi Rohan! The quoted price of ₹3.85 Cr is all-inclusive, covering custom Italian marble finishes and integrated appliances. Would you like a brochure sent to your WhatsApp?',
        propertyId: createdProperties[0]._id,
        createdAt: new Date(Date.now() - 1800 * 1000)
      }
    ]);
    console.log('💬 Created sample chat conversation.');

    console.log('\n======================================================');
    console.log('🎉 MAYA INFRACORE DATABASE SEEDING COMPLETED!');
    console.log('🔑 Credentials Summary:');
    console.log('   👑 Main Admin: admin@mayainfracore.com  | Password: Admin@123456');
    console.log('   👔 Admin 1:    agent.sharma@mayainfracore.com | Password: Agent@123456');
    console.log('   👔 Admin 2:    sarah.kapoor@mayainfracore.com | Password: Agent@123456');
    console.log('   📱 User:       +919876543210 (Demo OTP: 123456)');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();

