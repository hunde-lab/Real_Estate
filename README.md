# Apex Real Estate Developments — Sales & Property Management Platform

> A commercial-grade, multi-role Real Estate Sales and Property Inventory Management Platform built with Node.js, Express, MySQL, React 18, and Tailwind CSS.

---

## 1. Project Overview

**Apex Real Estate Developments** is a full-stack real-estate commercial platform designed for property development firms. The application bridges the gap between customer-facing discovery and backend inventory governance.

### Core Signature Hierarchy

```
REAL ESTATE COMPANY
        ↓
PROJECT / LOCATION (e.g., Bole Residence, CMC Heights)
        ↓
BUILDING / BLOCK (e.g., Block A, Block B)
        ↓
FLOOR (Level 1 to Level 12+)
        ↓
INDIVIDUAL UNIT (A-101, A-803, Specific Selling Price, Specs, Floor Plan, Status)
```

In addition to multi-story apartment towers, the system provides first-class support for **Private Properties (Luxury Villas, Stand-alone Houses, Townhouses)** without forcing them into an unnatural building/floor hierarchy.

---

## 2. Key Commercial Features

### 🏢 Signature Interactive Building Explorer
- **Architectural Tower Elevation**: Customers visually explore a building tower level-by-level (from penthouse levels down to Floor 1).
- **Aggregated Real-time Status**: Color-coded indicators highlight floor availability (Green = Available, Amber = Reserved, Red = Sold Out) computed via single-pass SQL aggregation without N+1 query bottlenecks.
- **Unit Grid with Live CAD Floor Plans**: Selecting any floor displays its exact apartment units, bedroom configurations, area in square meters, and CAD blueprint viewer with interactive zoom controls.

### 💰 Unit-Specific Database Pricing
- **Zero Hard-Coded Price Formulas**: Each apartment unit stores its own exact selling price in the database (`decimal(15,2)`), allowing property managers to price units according to floor height, sunlight orientation, balcony view, and custom finishes.
- **Dynamic Currency Engine**: Configured by Super Admins via the database and system settings (supports `ETB`, `USD`, `EUR`, `GBP`, `AED`), formatted uniformly across customer and staff interfaces.

### 📑 Contact Agent Workflow & Price Snapshotting
- Customers submit inquiries directly attached to their selected unit or villa.
- **Price & Metadata Snapshot**: Inquiries lock a historical price snapshot (`price_snapshot`, `currency_snapshot`, `property_summary_snapshot`) at the exact millisecond of inquiry submission. Even if inventory prices rise next quarter, past customer quotes and agent negotiations remain verified.
- **Agent Assignment & Activity Notes**: Property managers assign inquiries to sales agents, who track prospective buyers through sequential stages (`NEW`, `CONTACTED`, `FOLLOW_UP`, `INTERESTED`, `NOT_INTERESTED`, `CLOSED`) and log chronological consultation notes.

### 👥 Strict Role-Based Access Control (RBAC)
1. **CUSTOMER**:
   - Public property discovery, multi-criteria filtering, Interactive Building Explorer.
   - Save favorite units & villas with live counter.
   - Submit inquiries with price snapshots.
   - Dedicated customer dashboard, inquiry tracking, and profile management.
2. **SALES AGENT**:
   - Access assigned prospective customer inquiries.
   - View customer contact details.
   - Log timestamped consultation notes.
   - Advance inquiry status through pipeline stages.
3. **PROPERTY MANAGER**:
   - Manage projects, buildings, and floors.
   - Manage apartment units, upload CAD floor plans, update unit-specific selling prices, and toggle unit availability (`AVAILABLE`, `RESERVED`, `SOLD`).
   - Create and update private villas and houses.
4. **SUPER ADMIN**:
   - Comprehensive operational and financial metrics (Total Portfolio Value, Sold Value, Available Value).
   - Staff account provisioning and customer account deactivation.
   - System currency and corporate settings management.
   - Full security and audit trail log.
   - Automated business reports (inventory valuation, typology averages, sales agent conversion rankings).

---

## 3. Technology Stack

- **Frontend**:
  - React 18
  - Vite 5
  - Tailwind CSS 3
  - React Router DOM v6
  - Axios (with JWT interceptors)
  - Lucide React (feather-style icons)
- **Backend**:
  - Node.js & Express.js
  - MySQL2 (Promise-based connection pooling)
  - JSON Web Tokens (`jsonwebtoken`)
  - Bcrypt password hashing (`bcryptjs`)
  - Multer (secure multi-directory image and floor plan uploads)
  - Helmet & CORS security middleware
- **Database**:
  - MySQL 8.0+ / MariaDB (InnoDB engine, foreign keys, unique indexes, cascading rules)

---

## 4. Architecture & Directory Structure

```
real state/
├── client/                               # Frontend React + Vite + Tailwind Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                   # Navbar, Footer, StatusBadge, ProtectedRoute
│   │   │   ├── explorer/                 # BuildingExplorer, UnitCard, FloorSelector
│   │   │   └── property/                 # ProjectCard, PropertyCard, ContactAgentModal, FloorPlanViewer
│   │   ├── context/                      # AuthContext, CurrencyContext, FavoritesContext
│   │   ├── pages/
│   │   │   ├── public/                   # Home, Projects, ProjectDetail, UnitDetail, HousesVillas, HouseDetail, About, Contact
│   │   │   ├── auth/                     # Login, Register
│   │   │   ├── customer/                 # CustomerDashboard, CustomerFavorites, CustomerInquiries, CustomerProfile
│   │   │   ├── agent/                    # AgentDashboard
│   │   │   ├── manager/                  # ManagerDashboard
│   │   │   └── admin/                    # AdminDashboard, AdminUsers, AdminSettings, AdminReports
│   │   ├── services/                     # apiClient.js (Axios with Bearer token interceptor)
│   │   ├── App.jsx                       # Master Router & Context Hierarchy
│   │   ├── index.css                     # Tailwind Directives & Custom Elevation Scrollbar
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                               # Backend REST API
│   ├── config/                           # db.js, jwt.js, upload.js, constants.js
│   ├── controllers/                      # authController, projectController, buildingController, floorController, unitController, propertyController, favoriteController, inquiryController, adminController, settingsController
│   ├── database/                         # schema.sql, seeds.sql, migrate.js, seed.js
│   ├── middleware/                       # authMiddleware, roleMiddleware, errorHandler
│   ├── models/                           # Query models with parameterized SQL
│   ├── routes/                           # REST API routes
│   ├── services/                         # logService.js
│   ├── utils/                            # apiResponse.js
│   ├── uploads/                          # Static media storage (/projects, /units, /properties, /floorplans)
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── postman/
│   ├── Real_Estate_Platform.postman_collection.json
│   └── Real_Estate_Platform.postman_environment.json
│
├── README.md
└── .gitignore
```

---

## 5. Getting Started & Installation

### Prerequisites
- Node.js `v18+` or `v20+` (tested on Node `v24`)
- MySQL 8.0+ or MariaDB (e.g., XAMPP, Laragon, or standalone MySQL service)
- Git

### 1. Database Configuration
Ensure MySQL is running on `127.0.0.1:3306`. Create and configure your environment variables:

```bash
cd server
copy .env.example .env
```

Verify your `.env` settings:
```ini
PORT=5000
NODE_ENV=development
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=real_estate_db
JWT_SECRET=super_secret_real_estate_jwt_key_2026_xyz987654321
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Run schema migration and seed realistic sample data:
```bash
# In the server directory:
npm run db:setup
```

### 2. Running the Backend Server
```bash
cd server
npm start
# or with auto-reload:
npm run dev
```
The REST API starts on `http://localhost:5000`. Test the health check endpoint:
```
GET http://localhost:5000/api/health
```

### 3. Running the Frontend Client
In a separate terminal:
```bash
cd client
npm run dev
```
The React application starts on `http://localhost:5173`.

---

## 6. Seed Accounts & Demo Credentials

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@realestate.com` | `Admin123!` | Full control, financial KPIs, user & staff management, currency engine, audit trail, reports |
| **Property Manager** | `manager@realestate.com` | `Manager123!` | Projects, buildings, floors, unit inventory, unit-specific selling price editing, availability |
| **Sales Agent** | `agent1@realestate.com` | `Agent123!` | Assigned prospective leads, follow-up notes, status progression (`NEW` to `CLOSED`) |
| **Customer** | `customer1@gmail.com` | `Customer123!` | Public exploration, favorite units, price quote inquiries, personal dashboard |

*Tip: The Login page contains one-click demo credentials for rapid testing of each role.*

---

## 7. REST API Reference Overview

### Public & Inventory
- `GET /api/health` — Service health check & MySQL connection verification
- `GET /api/settings` — Public dynamic currency code and corporate details
- `GET /api/projects` — List residential developments with unit counts
- `GET /api/projects/:id` — Development details with buildings and gallery
- `GET /api/buildings/:id/elevation` — **Signature Interactive Building Tower elevation aggregation**
- `GET /api/floors/:id/units` — Floor Explorer units list
- `GET /api/units` — Filterable apartments (bedrooms, price range, area, status)
- `GET /api/units/:id` — Unit specifications, photo gallery, and floor plan
- `GET /api/properties` — Private villas, stand-alone houses, and estates

### Customer Operations (JWT Required)
- `POST /api/auth/register` — Register customer account
- `POST /api/auth/login` — Sign in and receive JWT token
- `GET /api/auth/me` — Current user profile
- `GET /api/favorites` — Customer saved properties
- `POST /api/favorites/toggle` — Toggle favorite unit or villa
- `POST /api/inquiries` — Submit inquiry with instant price snapshot
- `GET /api/inquiries/my-inquiries` — Customer's inquiry timeline & locked prices

### Staff & Management Operations (Role Guarded)
- `GET /api/inquiries/assigned` — Sales Agent's assigned leads
- `POST /api/inquiries/:id/notes` — Log consultation follow-up note
- `PUT /api/inquiries/:id/status` — Advance inquiry status stage
- `PUT /api/units/:id` — Property Manager updates unit-specific price or status
- `POST /api/units` — Property Manager adds new unit
- `GET /api/admin/dashboard` — Super Admin comprehensive financial & operational stats
- `GET /api/admin/users` — Admin user & staff listing
- `POST /api/admin/users` — Provision new staff accounts (Agent, Manager, Admin)
- `PUT /api/settings` — Update company currency code (`ETB`, `USD`, `EUR`, etc.)
- `GET /api/admin/activity-logs` — Audit trail log entries
- `GET /api/admin/reports` — Portfolio valuation and sales conversion reports

---

## 8. Postman Collection

Import the included Postman files located in `/postman`:
1. `postman/Real_Estate_Platform.postman_collection.json`
2. `postman/Real_Estate_Platform.postman_environment.json`

Set `baseUrl` to `http://localhost:5000` and use the pre-configured requests to test each user role, validation checks, error scenarios, and inventory updates.

---

## 9. Security & Production Best Practices

- **Password Security**: Passwords hashed with `bcryptjs` (salt rounds: 10).
- **Session Tokens**: JWT authentication with bearer header inspection and 7-day expiry.
- **Strict Role Authorization**: Middleware layers (`requireRole`) enforce strict separation of duties between Customers, Sales Agents, Property Managers, and Super Administrators.
- **SQL Injection Prevention**: All queries in models use parameterized SQL prepared statements via `mysql2/promise`.
- **Upload Hardening**: Multer validates allowed MIME types (`image/jpeg`, `image/png`, `image/webp`) and generates cryptographically randomized file hashes to prevent path traversal and overwriting.
- **Audit Logging**: Asynchronous audit logging tracks all administrative and inventory price modifications in the `activity_logs` table.

---

## 10. License & Author

Developed for commercial real-estate sales and property management operations. All rights reserved © Apex Real Estate Developments.
