# Maya Infracore - System Architecture & Design

## 1. High-Level System Architecture

```
[ Web Client / Mobile Browser ]
             │
             ├──────────────────────────┐
             ▼                          ▼
   [ REST API (HTTPS) ]       [ WebSocket (Socket.io) ]
             │                          │
             ▼                          ▼
   ┌──────────────────────────────────────────────┐
   │         Express Application Layer             │
   │  ├── Authentication (JWT / OTP / Bcrypt)    │
   │  ├── Property Search & Recommendation Engine │
   │  ├── Inquiry & Lead Management               │
   │  ├── Main Admin Activity Audit Engine        │
   │  └── Real-time Push Notification Dispatcher  │
   └──────────────────────┬───────────────────────┘
                          │
                          ▼
            [ MongoDB Database Layer ]
             ├── User & Admin Credentials
             ├── Property Listings & Features
             ├── ActivityLog (Immutable Audit Trail)
             ├── Inquiries & Admin Notes
             ├── Real-time Chat Messages
             └── Platform Notifications
```

---

## 2. Multi-Role Security Model

| Role | Target Persona | Authentication Method | Capabilities |
| :--- | :--- | :--- | :--- |
| **Visitor / Guest** | Anonymous home buyers | None | Browse properties, use filters, calculate EMI, submit inquiries, start live chat |
| **User / Customer** | Registered client | Mobile OTP verification (SMS) | Save favorites, edit profile, persist chat history, receive targeted alerts |
| **Admin** | Sales agent / Property manager | Email + Password (Bcrypt + JWT) | Full Property CRUD, respond to client inquiries, add follow-up notes |
| **Main Admin** | Super administrator / Platform director | Email + Password (Bcrypt + JWT) | Provision/suspend admins, monitor all admin activities, view reports, full control |

---

## 3. Real-Time Activity Monitoring Engine
Whenever an administrator adds, updates, or deletes a listing or edits permissions:
1. The Express handler validates privileges.
2. The mutation executes on MongoDB.
3. An immutable `ActivityLog` document is saved containing:
   - Admin ID, Name, Email, and Role
   - Action Category (`PROPERTY_CREATE`, `PROPERTY_UPDATE`, `PROPERTY_DELETE`, etc.)
   - Before and after object snapshots
   - IP address and timestamp
4. Main Admin views this audit stream in real-time on `MainAdminDashboard`.

---

## 4. Socket.io Communication Topologies
- `join_conversation(conversationId)`: Connects user with assigned advisor room.
- `join_user_room(userId)`: Allows server to push user-specific alerts (e.g., site visit confirmation).
- `join_admin_room()`: Broadcasts new inbound inquiries to all online advisors simultaneously.

