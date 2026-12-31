# ✨ EventEase – Smart Event Management System (MERN Stack)

Welcome to **EventEase – Smart Event Management System**, completely migrated from its original **HTML, CSS, JavaScript, PHP, and MySQL** architecture into a modern, robust **MERN Stack (MongoDB, Express.js, React.js, and Node.js)** application.

> **Design Preservation Guarantee:** The application retains the **exact original user interface**, color palette, gradient backgrounds, glassmorphism cards, button animations, typography, and responsive workflows from the PHP/MySQL version while empowering it with dynamic REST APIs, state management, and NoSQL scalability.

---

## 📑 Table of Contents
1. [Project Overview](#-project-overview)
2. [Technology Stack](#-technology-stack)
3. [Architecture & Folder Structure](#-architecture--folder-structure)
4. [Database Structure (MongoDB vs MySQL)](#-database-structure)
5. [Key Features & Modules](#-key-features--modules)
6. [Prerequisites](#-prerequisites)
7. [Installation & Setup](#-installation--setup)
8. [Environment Variables](#-environment-variables)
9. [Running the Application](#-running-the-application)
10. [REST API Documentation](#-rest-api-documentation)
11. [Demo Accounts](#-demo-accounts)
12. [Placement Interview Guide & Architecture Walkthrough](#-placement-interview-guide)

---

## 🌟 Project Overview

**EventEase** is a full-stack event discovery and management platform catering to both attendees (users) and event organizers (administrators):
- **Attendees** can browse upcoming summits, workshops, and concerts, filter by category or keywords, view comprehensive event details, register for free or paid events, and complete instant UPI QR payments.
- **Administrators** can track real-time dashboard statistics, publish new events with location coordinates, edit or cancel events, and manage registered participant rosters.

---

## 🛠 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | **React.js 18** (Vite) | Component-based, dynamic Single Page Application (SPA) |
| **Styling** | **Vanilla CSS3** | Preserving original `style.css` gradients, glassmorphism & cards |
| **Client Routing** | **React Router DOM v6** | Client-side routing with backward-compatible URL support |
| **State Management** | **React Context API** | Global user session & authentication state |
| **API Client** | **Axios** | HTTP requests with automatic JWT Bearer token interceptor |
| **Backend Runtime** | **Node.js** | Non-blocking asynchronous server environment |
| **Web Framework** | **Express.js** | Modular RESTful API controllers, routes, and middleware |
| **Database** | **MongoDB** + **Mongoose** | Schema-based NoSQL document database |
| **Security & Auth** | **JWT & bcryptjs** | Salted password hashing and secure token-based authorization |

---

## 📂 Architecture & Folder Structure

```
eventease-mern/
├── package.json                   # Root package script runner
├── README.md                      # Comprehensive project documentation
├── client/                        # React Frontend (Vite)
│   ├── index.html                 # HTML shell with Google Fonts
│   ├── package.json               # Client dependencies
│   ├── vite.config.js             # Vite bundler & API proxy configuration
│   ├── public/
│   │   └── qr1.jpeg               # UPI QR payment asset
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Router & global page layout
│       ├── assets/
│       │   └── qr1.jpeg           # Preserved QR payment asset
│       ├── styles/
│       │   └── style.css          # Exact original EventEase stylesheet
│       ├── services/
│       │   └── api.js             # Central Axios instance with JWT interceptor
│       ├── context/
│       │   └── AuthContext.jsx    # User session, login, logout & token storage
│       ├── components/
│       │   ├── Navbar.jsx         # Header with logo, user greeting & role badges
│       │   ├── EventCard.jsx      # Reusable event card with hover animation
│       │   └── ProtectedRoute.jsx # Route guard for logged-in and admin users
│       └── pages/
│           ├── LandingPage.jsx    # Hero section & featured upcoming events
│           ├── AuthPage.jsx       # Recreates index.html with Login/Signup tabs
│           ├── BrowseEventsPage.jsx # Public event directory with search & filters
│           ├── UserDashboard.jsx  # Available events & "My Registrations"
│           ├── AdminDashboard.jsx # Stats, event table & participant roster
│           ├── AddEvent.jsx       # Form to publish new events with coordinates
│           ├── EditEvent.jsx      # Form to update existing event information
│           ├── RegisterEvent.jsx  # Event registration with attendee form
│           ├── PaymentPage.jsx    # UPI QR code scan & instant verification
│           ├── EventDetails.jsx   # Detailed event view with ticket details
│           └── ProfilePage.jsx    # User profile management & password update
└── server/                        # Express.js & MongoDB Backend
    ├── package.json               # Server dependencies & scripts
    ├── .env                       # Environment configuration
    ├── server.js                  # Express application & route mounter
    ├── seed.js                    # Database seeder with sample data
    ├── test-system.js             # Automated 15-point integration test suite
    ├── config/
    │   └── db.js                  # Mongoose MongoDB connection handler
    ├── middleware/
    │   └── authMiddleware.js      # JWT verification & admin authorization
    ├── models/
    │   ├── User.js                # User & Admin credentials schema
    │   ├── Event.js               # Event information schema
    │   ├── Registration.js        # Participant registrations schema
    │   └── Payment.js             # UPI payment transaction schema
    ├── controllers/
    │   ├── authController.js      # Register, login, profile, user listing
    │   ├── eventController.js     # CRUD operations, category & search filter
    │   ├── registrationController.js # Event signups, user bookings & roster
    │   ├── paymentController.js   # UPI transaction logging & verification
    │   └── statsController.js     # Real-time event, user & revenue analytics
    └── routes/
        ├── authRoutes.js          # /api/auth
        ├── eventRoutes.js         # /api/events
        ├── registrationRoutes.js  # /api/registrations
        ├── paymentRoutes.js       # /api/payments
        └── statsRoutes.js         # /api/stats
```

---

## 🗄 Database Structure

The MySQL relational tables have been cleanly migrated to MongoDB documents with Mongoose references:

```mermaid
erDiagram
    USERS ||--o{ REGISTRATIONS : registers
    USERS ||--o{ PAYMENTS : pays
    USERS ||--o{ EVENTS : creates
    EVENTS ||--o{ REGISTRATIONS : contains
    REGISTRATIONS ||--o| PAYMENTS : records

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "user | admin"
        string phone
        date createdAt
    }

    EVENTS {
        ObjectId _id PK
        string title
        string description
        string date
        string time
        string venue
        string category "Conference | Workshop | Concert | Seminar | Meetup | Other"
        number price
        number capacity
        number latitude
        number longitude
        ObjectId createdBy FK
        date createdAt
    }

    REGISTRATIONS {
        ObjectId _id PK
        ObjectId event FK
        ObjectId user FK
        string name
        string email
        string phone
        number age
        string organization
        string requirements
        string paymentStatus "Pending | Completed | Free"
        number amountPaid
        date createdAt
    }

    PAYMENTS {
        ObjectId _id PK
        ObjectId registration FK
        ObjectId event FK
        ObjectId user FK
        string name
        string method "UPI"
        string upi_id
        number amount
        string transactionId
        string status "Success | Pending | Failed"
        date createdAt
    }
```

---

## ⚡ Key Features & Modules

### 1. User Module
- **Registration & Login**: Secure account creation with role selection (User / Admin).
- **Password Security**: Salted hashing with `bcryptjs`.
- **JWT Authentication**: Persistent sessions using browser `localStorage` and `Authorization: Bearer <token>` headers.
- **User Dashboard**:
  - Interactive greeting banner (`Welcome, {user.name}!`).
  - Search bar for real-time keyword filtering.
  - Category chips (All, Conference, Workshop, Concert, Seminar, Meetup).
  - Dynamic event card grid with hover zoom effects.
  - "My Registrations" table displaying booked events, date, venue, ticket price, and payment status.
  - Option to cancel reservations or pay for pending passes.
- **Profile Management**: Update name, phone number, and password.

### 2. Admin Module
- **Admin Dashboard**:
  - 5 Real-time metrics: Total Events, Total Users, Total Registrations, Pending Verifications, and Total Revenue.
  - Tabbed interface switching between **Events Management** and **Participants**.
  - Event Management Table with Title, Category, Date/Time, Venue, Price, Capacity, and Action buttons (✏️ Edit, 🗑️ Delete).
  - Participant Roster Table displaying Attendee Name, Email, Phone, Event, Organization, Special Requirements, and Payment status.
- **Add Event**: Form to create events with Title, Description, Date, Time, Venue, Ticket Price, Category, Capacity, and GPS Coordinates.
- **Edit Event**: Pre-populated form to update existing event details.
- **Delete Event**: Removes the event and cascades removal of associated bookings.

### 3. Payment Processing
- **UPI QR Code Integration**: Preserves original `qr1.jpeg` scan card compatible with GPay, PhonePe, and Paytm.
- **Instant Verification**: Records transaction ID, payer UPI ID, timestamp, and automatically marks the attendee's registration status as **Completed**.

---

## ⚙️ Prerequisites

Before running the application locally, make sure you have installed:
- [Node.js](https://nodejs.org/) (v16.0 or higher — verified on v24.13.0)
- [npm](https://www.npmjs.com/) (v8.0 or higher)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) or MongoDB Atlas connection string

---

## 📥 Installation & Setup

### 1. Clone or Open the Project
Navigate to the project root directory:
```bash
cd eventease-mern
```

### 2. Install Server Dependencies
```bash
cd server
npm install
```

### 3. Install Client Dependencies
```bash
cd ../client
npm install
```

---

## 🔑 Environment Variables

The backend uses a `.env` file located in `eventease-mern/server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventease_db
JWT_SECRET=eventease_jwt_secret_key_2026
CLIENT_URL=http://localhost:5173
```

> **Note for MongoDB Atlas Users:** If you are using MongoDB Atlas in the cloud, replace `MONGO_URI` with your Atlas connection string:
> `MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/eventease_db?retryWrites=true&w=majority`

---

## 🚀 Running the Application

### Step 1: Start MongoDB
If using local MongoDB on Windows:
```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "server/data/db"
```
*(Or make sure the MongoDB Windows Service is running in Services).*

### Step 2: Seed Sample Data (First-Time Setup)
Populate sample users (Admin + User), events, registrations, and payments:
```bash
cd server
npm run seed
```

### Step 3: Start the Backend Server
```bash
cd server
npm run dev
# Or: npm start
```
*Server will start on `http://localhost:5000` with connected MongoDB.*

### Step 4: Start the Frontend React App
In a second terminal window:
```bash
cd client
npm run dev
```
*Vite will start the client on `http://localhost:5173`.*

Open your browser and visit:
👉 **`http://localhost:5173`**

---

## 🔗 REST API Documentation

### Authentication Routes (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user or admin |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Private | Get authenticated user profile |
| `PUT` | `/api/auth/profile` | Private | Update user profile & password |
| `GET` | `/api/auth/users` | Admin | Get list of all registered users |

### Event Routes (`/api/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public | Get all events (supports `?search=` and `?category=`) |
| `GET` | `/api/events/:id` | Public | Get single event by ID |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update an existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event & cascade registrations |

### Registration Routes (`/api/registrations`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/registrations` | Public/User | Register attendee for an event |
| `GET` | `/api/registrations/my` | Private | Get current user's registered events |
| `GET` | `/api/registrations/all` | Admin | Get all registrations across all events |
| `GET` | `/api/registrations/event/:id` | Admin | Get participants of a specific event |
| `DELETE` | `/api/registrations/:id` | Private/Admin | Cancel an event registration |

### Payment Routes (`/api/payments`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/payments` | Public/User | Record UPI payment & mark registration Paid |
| `GET` | `/api/payments` | Admin | Get all payments list |
| `GET` | `/api/payments/my` | Private | Get current user's payment receipts |

### Analytics & Compatibility Routes
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/stats` | Real-time counts of events, users, registrations & revenue |
| `GET` | `/get_events.php` | Backward-compatibility alias for original PHP clients |
| `GET` | `/get_stats.php` | Backward-compatibility alias for original PHP stats |

---

## 👥 Demo Accounts

The database seeder pre-configures two fully operational accounts for quick testing and interview presentations:

| Account Type | Email | Password | Role | Features |
|---|---|---|---|---|
| **Administrator** | `admin@eventease.com` | `admin123` | `admin` | Full control, add/edit/delete events, view all participants & revenue |
| **Regular User** | `user@eventease.com` | `user123` | `user` | Browse events, register, view "My Registrations", UPI payment |

---

## 🎓 Placement Interview Guide

When demonstrating this project in placement or technical interviews, here are key points to highlight:

### 1. Why Migrate from PHP/MySQL to the MERN Stack?
- **Unified Language**: Full stack in JavaScript (ES6+), simplifying data serialization between client and server without converting between PHP arrays and JSON.
- **Single Page Application (SPA)**: React handles routing and views without full page reloads, providing a desktop-app feel with smooth transitions.
- **RESTful Architecture**: The Express.js backend acts as a stateless API service, which allows the same backend to easily serve mobile apps or third-party integrations in the future.
- **Schema Flexibility with Mongoose**: Events can store variable metadata (e.g. optional GPS coordinates, dynamic ticket tiers) without requiring complex MySQL table alterations.

### 2. How is Authentication Secured?
- Passwords are encrypted before persisting to MongoDB using `bcryptjs` with 10 salt rounds.
- Sessions use stateless **JSON Web Tokens (JWT)** signed with a secret key and a 7-day expiration.
- Custom Express middleware (`protect` and `adminOnly`) extracts the token from the HTTP `Authorization: Bearer <token>` header, verifies the signature, and enforces role-based access control.

### 3. How Was UI Consistency Maintained?
- Reused the exact CSS rules (`glassmorphism`, `background: linear-gradient(135deg, #667eea, #764ba2, #f093fb)`, `.event-card`, `.stat-card`, `.add-btn`).
- Converted legacy PHP procedural templates (`add_event.php`, `admin_dashboard.php`, `user_dashboard.php`) into clean, modular React functional components with hooks (`useState`, `useEffect`).
- Provided URL route aliases for `.html` paths so existing bookmarks and links work seamlessly.

---

## 📄 License

This project is built for educational and portfolio demonstration purposes. All rights reserved.
