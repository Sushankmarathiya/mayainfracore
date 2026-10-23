# Maya Infracore - API Documentation

Base URL: `http://localhost:5000/api` (Development) or `https://api.mayainfracore.com/api` (Production)

## Authentication Endpoints

### 1. Send OTP to Mobile
`POST /auth/send-otp`
- **Request Body:**
  ```json
  { "phone": "+919876543210" }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "OTP sent successfully to +919876543210",
    "otp": "123456"
  }
  ```

### 2. Verify OTP & Authenticate
`POST /auth/verify-otp`
- **Request Body:**
  ```json
  {
    "phone": "+919876543210",
    "otp": "123456",
    "name": "Rohan Verma"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "token": "<JWT_TOKEN>",
    "user": {
      "id": "...",
      "name": "Rohan Verma",
      "phone": "+919876543210",
      "role": "user"
    }
  }
  ```

### 3. Administrator Login
`POST /auth/admin-login`
- **Request Body:**
  ```json
  {
    "email": "admin@mayainfracore.com",
    "password": "Admin@123456"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "token": "<JWT_TOKEN>",
    "admin": {
      "id": "...",
      "name": "Maya Super Admin",
      "role": "main_admin",
      "department": "Executive Leadership"
    }
  }
  ```

---

## Property Endpoints

### `GET /properties`
Search and filter property catalog.
- **Query Parameters**:
  - `search` (keyword)
  - `city` (Mumbai, Bengaluru, Pune, etc.)
  - `propertyType` (Apartment, Villa, Penthouse, Commercial)
  - `listingType` (Sale, Rent, Lease)
  - `minPrice`, `maxPrice`
  - `bedrooms` (1, 2, 3, 4+)
  - `sort` (newest, price_asc, price_desc, views)
  - `page`, `limit`

### `GET /properties/:id`
Fetch single property details, photo gallery, specifications, and similar listings.

### `POST /properties` (Admin Only)
Create new property listing. Generates an `ActivityLog` entry.

### `PUT /properties/:id` (Admin Only)
Update existing property listing. Generates an `ActivityLog` entry with diff.

### `DELETE /properties/:id` (Admin Only)
Delete property listing. Generates an `ActivityLog` entry.

---

## Inquiry Endpoints

### `POST /inquiries` (Public)
Submit inquiry for a property or general real estate query.
- **Request Body:**
  ```json
  {
    "propertyId": "<ID>",
    "name": "Amit Shah",
    "phone": "+919811223344",
    "email": "amit@example.com",
    "inquiryType": "Site Visit",
    "message": "Looking for private preview this Saturday"
  }
  ```

### `GET /inquiries` (Admin Only)
List all incoming inquiries with status filter.

### `PUT /inquiries/:id` (Admin Only)
Update inquiry status (`New`, `Contacted`, `In Progress`, `Resolved`, `Closed`) or append internal follow-up notes.

---

## Main Admin Endpoints (Privileged)

### `GET /main-admin/dashboard`
Platform-wide telemetry, valuation aggregation, and administrator performance metrics.

### `GET /main-admin/activity-logs`
Audit log of all actions taken by administrators:
- Properties added
- Properties removed
- Changes made by admins
- Admin account provisions and suspensions

### `GET /main-admin/admins`
List all administrators with roles and status.

### `POST /main-admin/admins`
Create a new admin account.

### `PUT /main-admin/admins/:id`
Update admin account status (`active` | `suspended`) or edit permissions.

### `DELETE /main-admin/admins/:id`
Delete an admin account.

---

## Notifications & Real-Time Chat

### `GET /notifications`
Fetch latest targeted and broadcast notifications.

### `POST /notifications/broadcast` (Admin Only)
Send system-wide push announcement.

### `GET /chat/messages/:conversationId`
Fetch message history for chat room.

### `POST /chat/messages`
Send message to chat room (emitted simultaneously via Socket.io).

