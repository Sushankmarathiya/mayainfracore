# Maya Infracore - Backend API

The Node.js / Express / MongoDB REST & Real-time WebSocket API powering the **Maya Infracore** real estate platform.

## Features
- **Multi-Role Authentication**:
  - Visitors & Customers: Mobile number with OTP generation and verification.
  - Admins & Main Admin: Secure email & bcrypt-hashed password authentication with JWT token lifecycle.
- **Role-Based Access Control**:
  - `User`: Browse properties, manage favorite/saved properties, update profile, send inquiries, live chat.
  - `Admin`: Full property CRUD, inquiry lifecycle management, view personalized performance metrics.
  - `Main Admin`: Complete governance over all admins (create, activate, suspend, delete), comprehensive audit trail of all admin actions (properties added, deleted, modified), platform reports, and user administration.
- **Real-Time Communication**:
  - Socket.io live chat rooms for client inquiries and instant support responses.
  - Targeted and broadcast push notifications.
- **Automated Audit Logging**:
  - Every property creation, update, deletion, admin creation, status change, and login automatically creates immutable records in `ActivityLog`.

## Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Setup
Configure your `.env` file (copied from `.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/mayainfracore
JWT_SECRET=maya_infra_super_secret_jwt_key_2026_secure!
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Database
Populate database with rich sample listings, administrators, and test customer accounts:
```bash
npm run seed
```

### 4. Run Server
```bash
npm run dev
# Or for production:
npm start
```

### 5. Run Unit and Integration Tests
```bash
npm test
```

