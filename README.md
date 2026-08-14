# AutoCare Pro - Enterprise Vehicle Service Center Management System

An enterprise-grade, full-stack SaaS platform for automotive workshops and vehicle service centers. Built with **React 18, Vite, TypeScript, Express, Tailwind CSS, and MongoDB / In-Memory State Sync**.

---

## 🔑 Demo Credentials

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Admin / Workshop Manager** | `admin@autocarepro.com` | `admin123` | Full administrative control, settings, billing, reports, audit logs, backup/restore |
| **Customer / Car Owner** | `customer@autocarepro.com` | `customer123` | Vehicle garage, service booking, invoice history, account security |

---

## 🚀 Installation & Local Execution Guide

### Prerequisites
- **Node.js**: v18+ or v20+
- **npm**: v9+
- **MongoDB** (Optional): Standard connection string `mongodb://localhost:27017/vehicle_service_center`. *Note: If MongoDB is not present, the system automatically falls back to reactive high-performance in-memory state storage for uninterrupted demo testing.*

### Quick Commands

```bash
# 1. Install dependencies
npm install

# 2. Start Development Server (Express + Vite Proxy on Port 3000)
npm run dev

# 3. Compile Production Bundle
npm run build

# 4. Launch Production Server
npm run start
```

---

## 🛠️ Key Module Features

### Phase 1 & 2: Core Foundation & Customer Management
- **JWT Authentication & Role Protection**: Secure access control for `Admin` and `Customer` roles.
- **Customer Directory**: Full CRUD with search, filters, contact details, and vehicle linking.
- **Vehicle Garage**: VIN validation, make/model tracking, mileage logging, and service history.

### Phase 3 & 4: Inventory & Service Lifecycle
- **Spare Parts Inventory**: Stock management, SKU tracking, reorder alert thresholds, low stock widgets.
- **Service Bookings & Work Orders**: Kanban job dispatches, technician assignments, drop-off slots, labor tracking.

### Phase 5: Billing, Invoices & Financial Analytics
- **GST Invoice Generator**: Automated labor rate & GST calculations, line item edits, custom discounts.
- **Payment Processing**: Multi-method payment recording (Card, Cash, Bank Transfer), balance tracking.
- **Financial Reports**: Monthly revenue charts, expense tracking, profit margin analytics.

### Phase 6: Enterprise Features, Security & Settings
- **Workshop Branding Settings**: Custom business registration #, GST #, address, logo, and legal footer notices.
- **Audit Activity Logs**: Real-time audit trail capturing user, action, module, IP address, and browser.
- **Backup & Restore**: Download full DB JSON snapshots, restore payloads, and export module CSVs.
- **Command Palette (`Ctrl + K`)**: Global modal search across all system records.
- **Notification Center**: Dropdown for stock alerts, appointment updates, and invoice settlements.
- **Two-Factor Authentication (2FA)**: QR code scanning and 6-digit authenticator code verification.
- **PWA Ready**: Offline shell cache with `manifest.json` and `sw.js`.

---

## 📂 Project Structure

```
├── backend/
│   ├── controllers/      # Express route controllers
│   ├── middleware/       # Rate limiting, XSS sanitization, Auth JWT
│   ├── models/           # Mongoose schemas (Settings, ActivityLog, Notification, etc.)
│   ├── routes/           # REST API endpoint definitions
│   └── services/         # HTML Email generator, Audit logging, Backup
├── public/               # PWA Manifest, Service Worker, Static icons
├── src/
│   ├── components/       # UI Component library, Layouts, Modals, Command Palette
│   ├── context/          # Auth & Role Context
│   ├── pages/            # Dashboard, Appointments, Billing, Inventory, Reports, Settings, Profile
│   └── services/         # API Client wrappers
├── server.ts             # Express server entry point with Vite middleware
├── package.json          # Dependencies and npm scripts
└── README.md             # Project documentation
```

---

## ⚡ Environment Variables Reference

Define these in `.env` (refer to `.env.example`):

```env
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/vehicle_service_center
JWT_SECRET=super-secret-jwt-key-for-vehicle-service-center
REFRESH_TOKEN_SECRET=super-secret-refresh-key-for-vehicle-service-center
```

---

## ✅ Production Checklist Verified

- [x] Full-stack architecture running strictly on Port 3000
- [x] Zero console warnings or broken components
- [x] Accessible high-contrast light theme design system
- [x] WCAG AA compliant buttons, forms, and touch targets
- [x] Rate limiting & input sanitization enabled
- [x] Production build bundle verified with `npm run build`
