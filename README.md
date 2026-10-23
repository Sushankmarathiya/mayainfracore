# Maya Infracore - Premium Real Estate Platform

![Maya Infracore Real Estate](https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80)

A full-stack, enterprise-grade real estate platform built for **Maya Infracore**. Engineered with high-performance search, multi-role security, real-time live support chat, push notifications, and a comprehensive **Main Admin Activity Monitor**.

---

## 🏢 Platform Features

### 👤 User Module
- **Property Browsing**: Multi-criteria search by city (Mumbai, Bengaluru, Delhi NCR, Pune, Hyderabad, Goa), property type (Apartment, Villa, Penthouse, Commercial), price range, bedrooms, and amenities.
- **Mobile OTP Authentication**: Secure registration and login using 10-digit mobile number and SMS OTP code.
- **Shortlisted / Saved Properties**: Save favorite residences with a single click and review them anytime.
- **Interactive Mortgage EMI Estimator**: Calculate monthly installments based on loan tenure and interest rates.
- **Notifications**: Real-time push updates on site visits, inquiries, and new launches.
- **Live Support Chat**: Direct communication with property advisors through a floating chat box or full-page chat desk.

### 👔 Admin Module
- **Property Management**: Full CRUD capabilities directly from the admin dashboard (create new luxury listings, edit unit specs/pricing, update availability status, delete listings).
- **Inquiry & Lead Management**: Review inquiries, update status (`New` ➔ `Contacted` ➔ `In Progress` ➔ `Resolved` ➔ `Closed`), and maintain internal progress notes.
- **Personalized Metrics**: Track own listings, assigned leads, and recent activities.

### 👑 Main Admin Module (Full Platform Control)
- **Super Admin Governance**: Complete oversight across the entire portal.
- **Admin Management**: Create new admin accounts, assign roles, departments, and specific permissions; suspend or reactivate accounts.
- **Admin Activity Monitor (Audit Trail)**: Real-time surveillance tracking:
  - 🏡 Properties added
  - 🗑️ Properties removed
  - ✏️ Changes made by admins (with before/after diffs)
  - 🔐 Admin logins and security events
- **System Telemetry & Reports**: View total portfolio valuation, lead conversion metrics, and top-performing advisors.
- **System-Wide Broadcasts**: Transmit high-priority announcements to all visitors, registered users, or administrators.

---

## 📂 Project Structure

```
mayainfracore/
├── backend/
│   ├── src/
│   │   ├── models/              # MongoDB Mongoose schemas
│   │   │   ├── User.js
│   │   │   ├── Admin.js
│   │   │   ├── Property.js
│   │   │   ├── Inquiry.js
│   │   │   ├── Notification.js
│   │   │   ├── ChatMessage.js
│   │   │   └── ActivityLog.js
│   │   ├── routes/              # API endpoints
│   │   │   ├── auth.js          # Authentication (OTP, login, register)
│   │   │   ├── user.js          # User profile and preferences
│   │   │   ├── property.js      # Property CRUD and search
│   │   │   ├── admin.js         # Admin dashboard and management
│   │   │   ├── mainAdmin.js     # Main admin functions
│   │   │   ├── inquiry.js       # Inquiry/contact management
│   │   │   ├── notification.js  # Notification management
│   │   │   └── chat.js          # Real-time chat
│   │   ├── middleware/          # Custom middleware
│   │   │   ├── auth.js          # JWT verification
│   │   │   ├── validation.js    # Input validation
│   │   └── errorHandler.js
│   │   ├── services/            # Business logic
│   │   │   ├── emailService.js
│   │   │   ├── smsService.js
│   │   │   ├── storageService.js
│   │   │   └── notificationService.js
│   │   ├── utils/               # Helper functions
│   │   │   ├── validators.js
│   │   │   ├── tokenUtils.js
│   │   │   └── formatters.js
│   │   └── server.js            # Main app file
│   ├── scripts/
│   │   └── seed.js              # Database seeding
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── property.test.js
│   │   └── admin.test.js
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   │   ├── Navigation.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── PropertyCard.jsx
│   │   │   ├── PropertyFilter.jsx
│   │   │   ├── ChatWidget.jsx
│   │   │   └── NotificationCenter.jsx
│   │   ├── pages/               # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── PropertyListPage.jsx
│   │   │   ├── PropertyDetailPage.jsx
│   │   │   ├── UserProfilePage.jsx
│   │   │   ├── SavedPropertiesPage.jsx
│   │   │   ├── ChatPage.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── AdminProperties.jsx
│   │   │       ├── AdminInquiries.jsx
│   │   │       ├── MainAdminDashboard.jsx
│   │   │       └── AdminManagement.jsx
│   │   ├── services/
│   │   │   ├── api.js           # Axios instance and API calls
│   │   │   ├── auth.js
│   │   │   └── socket.js        # Socket.io configuration
│   │   ├── hooks/               # Custom React hooks
│   │   │   ├── useAuth.js
│   │   │   ├── useFetch.js
│   │   │   └── useChat.js
│   │   ├── context/             # React context
│   │   │   ├── AuthContext.js
│   │   │   └── NotificationContext.js
│   │   ├── styles/              # CSS files
│   │   │   ├── App.css
│   │   │   ├── Auth.css
│   │   │   ├── PropertyList.css
│   │   │   └── Admin.css
│   │   ├── utils/
│   │   │   ├── validators.js
│   │   │   ├── formatters.js
│   │   │   └── constants.js
│   │   └── App.jsx              # Main app component
│   ├── public/
│   ├── .env.local
│   ├── package.json
│   └── README.md
│
├── docs/
│   ├── DEPLOYMENT_GUIDE.md      # Deployment instructions
│   ├── API_DOCUMENTATION.md     # API reference
│   ├── ARCHITECTURE.md          # System design
│   └── CONTRIBUTING.md          # Contributing guidelines
│
└── .gitignore
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (Tested on Node v22.16)
- **MongoDB**: Community or Atlas cluster running on `mongodb://127.0.0.1:27017`

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed     # Seeds demo properties, admins, users, and audit logs
npm run dev      # Starts server on http://localhost:5000
```

### 3. Frontend Setup
In a second terminal:
```bash
cd frontend
npm install
npm run dev      # Starts Vite dev server on http://localhost:5173
```

Visit **`http://localhost:5173`** in your browser.

---

## 🔑 Demo Login Credentials

For ease of testing, the Login page includes **1-Click Demo Buttons**:

| Role | Identifier / Email | Credential / OTP | Access Level |
| :--- | :--- | :--- | :--- |
| **👑 Main Admin** | `admin@mayainfracore.com` | `Admin@123456` | Full Control, Admin Governance, Activity Logs |
| **👔 Property Admin** | `agent.sharma@mayainfracore.com` | `Agent@123456` | Property CRUD, Inquiries, Operations |
| **👤 Client / User** | `+919876543210` | `123456` (OTP) | Shortlist properties, live chat, custom profile |

---

## 🧪 Automated Testing

Run the test suite across authentication, properties, and admin activity logging:
```bash
cd backend
npm test
```
All 9 unit and integration tests will execute against an in-memory/test database.

