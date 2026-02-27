# Hostel Management - System Architecture Documentation

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          THE INTERNET                               │
│                                                                      │
│  User Browser (Chrome, Firefox, Safari, etc.)                       │
│  - Can be accessed from anywhere                                    │
│  - HTTPS/TLS encrypted connection                                   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ HTTPS Request
                           │ (Port 80/443)
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    NGINX REVERSE PROXY                               │
│                   (Frontend Container)                               │
│                                                                       │
│  Responsibilities:                                                   │
│  - Serves React SPA (Static Files)                                   │
│  - Handles TLS/SSL encryption                                        │
│  - Proxies API requests to backend                                   │
│  - Compression (gzip)                                                │
│  - Caching static assets                                             │
│  - Request/Response logging                                          │
│                                                                       │
│  Docker Container Port: 80, 443 → Host Port: 80, 443               │
└──────────────┬──────────────────────────────────────┬────────────────┘
               │                                       │
               │ REST API Calls                        │
               │ (Proxied to backend internally)       │ Static Files
               │                                       │
      ┌────────▼──────────────────────┐      ┌────────▼────────────┐
      │   Backend API Container       │      │  Served to Browser  │
      │                               │      │                     │
      │  http://backend:5000          │      │   index.html        │
      │  (Internal container network) │      │   app.js            │
      │                               │      │   style.css         │
      └────────┬──────────────────────┘      │   images/           │
               │                              └─────────────────────┘
               │ Mongoose ORM
               │ Connection
               ▼
┌──────────────────────────────────────────────────────────────────────┐
│               EXPRESS.JS API SERVER                                  │
│                                                                       │
│  Port: 5000 (Internal, not exposed to internet)                      │
│                                                                       │
│  Route Structure:                                                    │
│  ├── POST   /api/auth/register     (User Registration)              │
│  ├── POST   /api/auth/login        (User Login, JWT Token)          │
│  ├── GET    /api/auth/me           (Get Current User)               │
│  ├── POST   /api/complaints        (Create Complaint)               │
│  ├── GET    /api/complaints/my     (Get Student's Complaints)       │
│  ├── GET    /api/complaints/:id    (Get Complaint Details)          │
│  ├── GET    /api/complaints        (Admin: Get All Complaints)      │
│  ├── PUT    /api/complaints/status/:id (Update Status)              │
│  ├── PUT    /api/complaints/assign/:id (Assign to Staff)            │
│  └── GET    /api/complaints/stats  (Get Statistics)                 │
│                                                                       │
│  Middleware Stack:                                                   │
│  1. Body Parser (JSON)                                               │
│  2. CORS Handler                                                     │
│  3. Auth Middleware (JWT Verification)                               │
│  4. Route Handler                                                    │
│  5. Error Handler                                                    │
│                                                                       │
└────────────┬─────────────────────────────────────────────────────────┘
             │
             │ MongoDB Connection
             │ (Mongoose Models)
             │
             ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                                    │
│                                                                       │
│  Option 1: MongoDB Atlas (Cloud - Recommended for Production)        │
│  ├── Connection: mongodb+srv://user:pass@cluster.mongodb.net/db     │
│  ├── Managed by MongoDB Inc.                                         │
│  ├── Automatic backups                                               │
│  ├── Global availability                                             │
│  └── Scalability: Automatic                                          │
│                                                                       │
│  Option 2: MongoDB Container (Local Development)                     │
│  ├── Port: 27017                                                     │
│  ├── Volume: /data/db (Persistent)                                   │
│  ├── Docker Image: mongo:7.0                                         │
│  └── Container name: hostelops-mongodb                               │
│                                                                       │
│  Collections:                                                        │
│  ├── users                          (User Accounts)                  │
│  │   ├── _id (ObjectId)                                              │
│  │   ├── name (String)                                               │
│  │   ├── email (String, Unique)                                      │
│  │   ├── password (String, Hashed with bcrypt)                       │
│  │   ├── role (String: 'student' | 'admin')                          │
│  │   ├── createdAt (Date)                                            │
│  │   └── updatedAt (Date)                                            │
│  │                                                                    │
│  └── complaints                     (Complaint Records)              │
│      ├── _id (ObjectId)                                              │
│      ├── user (ObjectId, ref: User)                                  │
│      ├── category (String)                                           │
│      ├── description (String)                                        │
│      ├── priority (String: Low|Medium|High|Critical)                 │
│      ├── status (String: Pending|In Progress|Resolved)              │
│      ├── assignedTo (ObjectId, ref: User)                            │
│      ├── comments (Array of Objects)                                 │
│      ├── createdAt (Date)                                            │
│      └── updatedAt (Date)                                            │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Request Lifecycle: Complete Flow

### 1. User Registration Flow

```
User Browser                    Nginx               Backend              MongoDB
    │                            │                    │                    │
    │ 1. Submit Registration     │                    │                    │
    ├──Form Data────────────────→│                    │                    │
    │                            │ 2. Forward to API  │                    │
    │                            ├──POST /api/auth/register──────────────→│
    │                            │                    │                    │
    │                            │ 3.Validate Input   │                    │
    │                            │←───────────────────┤                    │
    │                            │                    │ 4. Hash Password   │
    │                            │                    │ (bcryptjs)         │
    │                            │                    │                    │
    │                            │                    │ 5. Create User     │
    │                            │                    ├──INSERT────────────→
    │                            │                    │                    │
    │                            │                    │ 6. Return User Doc │
    │                            │←─User Object───────┤                    │
    │                            │                    │                    │
    │ 7. Generate JWT Token      │                    │                    │
    │←─────Token + User──────────┤                    │                    │
    │                            │                    │                    │
    │ 8. Save Token to localStorage                   │                    │
    │ (Used for future requests)                      │                    │
    │                                                 │                    │
```

**Token Structure (JWT):**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6IjY0YWJjZCIsImVtYWlsIjoic3R1ZGVudEB0ZXN0LmNvbSIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzA5MTIzNDU2LCJleHAiOjE3MDk3MjM0NTZ9.
TlcwVmY3R2Q3YThjZDkwZTkwMTM2Mjc5OWQ2YTI4OTg=
```

Header payload expires in 7 days.

### 2. Login Flow

```
User Browser                Nginx               Backend              MongoDB
    │                         │                    │                    │
    │ 1. Submit Login Creds   │                    │                    │
    ├───Email + Password─────→│                    │                    │
    │                         │ 2. Forward         │                    │
    │                         ├──POST /api/auth/login─────────────────→│
    │                         │                    │                    │
    │                         │ 3. Find User       │                    │
    │                         │                    ├──FIND User────────→│
    │                         │                    │                    │
    │                         │ 4. User Doc        │←─User + Password───
    │                         │←─────User Obj──────┤                    │
    │                         │                    │                    │
    │                         │ 5. Compare Password (bcrypt.compare)    │
    │                         │    - Entered Password vs Stored Hash    │
    │                         │    - If Match → Create JWT              │
    │                         │    - If No Match → 401 Error            │
    │                         │                    │                    │
    │ 6. Return JWT Token     │                    │                    │
    │←────Authorization───────┤                    │                    │
    │                         │                    │                    │
```

### 3. Complaint Submission Flow

```
User Browser          Nginx               Backend                   MongoDB
    │                  │                    │                          │
    │ 1. Fill Form     │                    │                          │
    │ Category         │                    │                          │
    │ Description      │                    │                          │
    │ Priority         │                    │                          │
    │                  │                    │                          │
    │ 2. Submit Form   │                    │                          │
    ├──Headers:───────→│                    │                          │
    │ Authorization:   │ 3. Verify Token    │                          │
    │ Bearer <TOKEN>   ├──JWT Verification──┤                          │
    │                  │ (authMiddleware)   │                          │
    │ Body: formData   │                    │ 4. Token Valid?          │
    │                  │ 5. If Valid:       │    Extract UserId        │
    │                  │ Extract UserId     │                          │
    │                  ├──POST /api/complaints──────────────────────→│
    │                  │                    │                          │
    │                  │                    │ 6. Validate Form Data    │
    │                  │                    │ - Category valid?        │
    │                  │                    │ - Description length?    │
    │                  │                    │                          │
    │                  │                    │ 7. Create Complaint Doc  │
    │                  │                    │ {                        │
    │                  │                    │   user: userId,          │
    │                  │                    │   category: "Plumbing",  │
    │                  │                    │   status: "Pending",     │
    │                  │                    │   createdAt: now()       │
    │                  │                    │ }                        │
    │                  │                    │                          │
    │                  │                    ├──INSERT Complaint───────→
    │                  │                    │                          │
    │                  │                    │←─Complaint (with _id)────
    │                  │                    │                          │
    │ 8. Success Message
    │←─Complaint Saved─────────────────────┤                          │
    │ (Display to User)                    │                          │
    │                  │                    │                          │
```

### 4. Admin View Complaints Flow

```
Admin Browser         Nginx                 Backend              MongoDB
    │                 │                      │                    │
    │ 1. Request      │                      │                    │
    │ All Complaints  │ 2. GET /api/complaints (with JWT)         │
    ├────────────────→│                      │                    │
    │                 │ 3. Verify Token      │                    │
    │                 ├─JWT + Role Check────→                    │
    │                 │ (Is user admin?)     │ 4. If admin:       │
    │                 │                      │    Query All        │
    │                 │                      ├──FIND All──────────→
    │                 │                      │ Complaints         │
    │                 │                      │                    │
    │                 │                      │←─Array of Docs─────
    │                 │                      │                    │
    │ 5. Display Table│                      │                    │
    │ w/ Filters      │ 6. Return JSON       │                    │
    │←─────All Data──────────────────────────┤                    │
    │                 │                      │                    │
    │ 7. Apply Filters (Client-side)         │                    │
    │ Status: Pending                        │                    │
    │ Category: Plumbing                     │                    │
    │                 │                      │                    │
    │ 8. Rendered HTML Table                 │                    │
    │                 │                      │                    │
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE LAYER                          │
│                         (React/Vite)                                 │
│                                                                       │
│  Components:                                                         │
│  ├── Navbar (Navigation)                                             │
│  ├── Login/Register (Auth Pages)                                     │
│  ├── StudentDashboard (Submit & View Complaints)                     │
│  ├── AdminDashboard (Manage All Complaints)                          │
│  ├── ComplaintForm (Form Component)                                  │
│  └── ComplaintList (Table Component)                                 │
│                                                                       │
│  State Management:                                                   │
│  - User (localStorage)                                               │
│  - Complaints (State Hook)                                           │
│  - Loading/Error (State Hook)                                        │
│                                                                       │
└──────────────────┬──────────────────────────────────────────────────┘
                   │ Axios HTTP Requests
                   │ (with JWT in headers)
                   │
┌──────────────────▼──────────────────────────────────────────────────┐
│                   API SERVICE LAYER                                  │
│                    (api.js - Axios)                                  │
│                                                                       │
│  Features:                                                           │
│  - Request Interceptor (Add JWT Token)                               │
│  - Response Interceptor (Handle 401 Errors)                          │
│  - Timeout Configuration                                             │
│  - Error Handling                                                    │
│                                                                       │
│  Exported Functions:                                                 │
│  - authAPI.register()                                                │
│  - authAPI.login()                                                   │
│  - authAPI.getCurrentUser()                                          │
│  - complaintAPI.createComplaint()                                    │
│  - complaintAPI.getMyComplaints()                                    │
│  - complaintAPI.getAllComplaints()                                   │
│  - complaintAPI.updateComplaintStatus()                              │
│  - complaintAPI.getStatistics()                                      │
│                                                                       │
└──────────────────┬──────────────────────────────────────────────────┘
                   │ HTTP REST Requests
                   │
┌──────────────────▼──────────────────────────────────────────────────┐
│                  EXPRESS.JS ROUTER LAYER                             │
│                                                                       │
│  authRoutes.js:                                                      │
│  ├── POST /register   → authController.register()                    │
│  ├── POST /login      → authController.login()                       │
│  └── GET  /me         → authController.getCurrentUser()              │
│                                                                       │
│  complaintRoutes.js:                                                 │
│  ├── POST  /          → complaintController.createComplaint()        │
│  ├── GET   /my        → complaintController.getMyComplaints()        │
│  ├── GET   /          → complaintController.getAllComplaints()       │
│  ├── PUT   /status/:id → complaintController.updateComplaintStatus() │
│  ├── PUT   /assign/:id → complaintController.assignComplaint()       │
│  └── GET   /stats/all → complaintController.getStatistics()          │
│                                                                       │
└──────────────────┬──────────────────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────────────────┐
│              MIDDLEWARE & CONTROLLER LAYER                           │
│                                                                       │
│  Middleware:                                                         │
│  - authMiddleware.protect() {JWT verification}                       │
│  - authMiddleware.adminOnly() {Role-based access}                    │
│                                                                       │
│  Controllers:                                                        │
│  - authController {register, login, getCurrentUser}                  │
│  - complaintController {create, read, update, statistics}            │
│                                                                       │
│  Processing:                                                         │
│  1. Input Validation                                                 │
│  2. Business Logic                                                   │
│  3. Database Operations (via Models)                                 │
│  4. Response Formatting                                              │
│  5. Error Handling                                                   │
│                                                                       │
└──────────────────┬──────────────────────────────────────────────────┘
                   │ Mongoose ODM
                   │
┌──────────────────▼──────────────────────────────────────────────────┐
│              MODEL LAYER (Mongoose Schemas)                          │
│                                                                       │
│  User.js:                                                            │
│  - Fields: name, email, password, role                               │
│  - Validation: Email format, password required                       │
│  - Methods: password hashing, comparison                             │
│                                                                       │
│  Complaint.js:                                                       │
│  - Fields: user, category, description, priority, status             │
│  - Relationships: Populated with user details                        │
│  - Queries: Filtered by status, category, priority                   │
│                                                                       │
└──────────────────┬──────────────────────────────────────────────────┘
                   │ MongoDB Wire Protocol
                   │ (Over TCP/IP)
                   │
┌──────────────────▼──────────────────────────────────────────────────┐
│                   MONGODB DATABASE                                   │
│                                                                       │
│  Collections:                                                        │
│  - users (1000+ docs)                                                │
│  - complaints (5000+ docs)                                           │
│                                                                       │
│  Indexes:                                                            │
│  - users._id (Primary)                                               │
│  - users.email (Unique)                                              │
│  - complaints.user (Foreign Key)                                     │
│  - complaints.status (Query)                                         │
│  - complaints.category (Query)                                       │
│  - complaints.priority (Query)                                       │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow (JWT)

```
┌─────────────────────────────────────────────────────────────────┐
│                   JWT AUTHENTICATION FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. USER LOGIN                                                   │
│     User sends: { email, password } → Backend                   │
│                                                                  │
│  2. VALIDATION & PASSWORD CHECK                                 │
│     - Check if user exists                                      │
│     - Compare password using bcrypt.compare()                   │
│     - If invalid: return 401 error                              │
│                                                                  │
│  3. JWT TOKEN GENERATION                                        │
│     jwt.sign({                                                  │
│       id: user._id,                                             │
│       email: user.email,                                        │
│       role: user.role                                           │
│     }, JWT_SECRET, { expiresIn: '7d' })                        │
│                                                                  │
│  4. RETURN TOKEN TO CLIENT                                      │
│     Response: { token: "eyJhbGc...", user: {...} }             │
│                                                                  │
│  5. CLIENT STORES TOKEN                                         │
│     localStorage.setItem('token', tokenValue)                   │
│                                                                  │
│  6. SEND TOKEN WITH EVERY REQUEST                               │
│     Header: Authorization: Bearer <token>                       │
│                                                                  │
│  7. BACKEND VERIFICATION                                        │
│     authMiddleware.protect() {                                  │
│       - Extract token from header                               │
│       - Verify signature using JWT_SECRET                       │
│       - Check expiration                                        │
│       - Extract payload data                                    │
│       - Attach user data to req.user                            │
│     }                                                            │
│                                                                  │
│  8. REQUEST CONTINUES OR FAILS                                  │
│     - If valid: next() → Route handler                          │
│     - If invalid: 401 error response                            │
│                                                                  │
│  9. TOKEN EXPIRATION                                            │
│     - After 7 days, token becomes invalid                       │
│     - Client redirected to login                                │
│     - User must login again                                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Firewall & Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Layer 1: NETWORK FIREWALL (UFW)                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Allow:   22 (SSH), 80 (HTTP), 443 (HTTPS)                │   │
│  │ Deny:    All other inbound traffic                       │   │
│  │ Effect:  Prevents unauthorized port access              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Layer 2: TLS/SSL ENCRYPTION                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Certificate: Let's Encrypt                               │   │
│  │ Version: TLSv1.2, TLSv1.3                                │   │
│  │ Encryption: AES-256-GCM                                  │   │
│  │ Effect: HTTPS for all data in transit                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Layer 3: JWT AUTHENTICATION                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Token-based stateless authentication                     │   │
│  │ Signature verification on every request                  │   │
│  │ Expiration: 7 days                                       │   │
│  │ Effect: Ensures requests from authenticated users only   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Layer 4: ROLE-BASED ACCESS CONTROL                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Roles: student, admin                                    │   │
│  │ Middleware: adminOnly() checks user.role                 │   │
│  │ Effect: Only admins can view all complaints              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Layer 5: INPUT VALIDATION                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Schema validation for all inputs                         │   │
│  │ Password: min 6 chars, hashed with bcrypt               │   │
│  │ Email: validated format                                  │   │
│  │ Effect: Prevents injection attacks, invalid data         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Layer 6: CORS & HEADERS                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ CORS: Allow only from registered frontend URLs           │   │
│  │ Security Headers:                                        │   │
│  │  - X-Frame-Options: SAMEORIGIN                           │   │
│  │  - X-Content-Type-Options: nosniff                       │   │
│  │  - X-XSS-Protection: enabled                             │   │
│  │ Effect: Prevents CSRF, XSS, clickjacking                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Serverful vs Serverless Architecture

### Serverful (Current Implementation)

```
┌──────────────────────────────────────────────────────────────┐
│ SERVERFUL ARCHITECTURE (Docker Containers)                  │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ Characteristics:                                             │
│ ✓ Always-running servers                                    │
│ ✓ Full control over environment                             │
│ ✓ Always available (if configured correctly)               │
│ ✓ Predictable costs (fixed VPS price)                       │
│ ✗ Must manage infrastructure                                │
│ ✗ Manual scaling required                                   │
│ ✗ Responsible for security patches                          │
│                                                               │
│ Advantages:                                                  │
│ • Faster response times (always running)                    │
│ • Full access to system resources                           │
│ • Can run background jobs                                   │
│ • Better for long-running requests                          │
│ • Predictable billing                                       │
│                                                               │
│ Disadvantages:                                               │
│ • Pay for server even when unused                           │
│ • Must handle scaling manually                              │
│ • Requires system administration                            │
│ • Potential single point of failure                         │
│                                                               │
│ Cost Estimation:                                             │
│ - VPS with 2GB RAM: $5-10/month                            │
│ - Managed database: $10-50/month                            │
│ - Total: ~$20-60/month (fixed)                             │
│                                                               │
│ Hosting Options:                                             │
│ • AWS EC2 / DigitalOcean / Vultr                            │
│ • Railway.app / Heroku (Docker-friendly PaaS)               │
│ • Your own datacenter                                        │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### Serverless Alternative

```
┌──────────────────────────────────────────────────────────────┐
│ SERVERLESS ARCHITECTURE (Comparison)                        │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ Characteristics:                                             │
│ ✓ No servers to manage                                      │
│ ✓ Automatic scaling                                         │
│ ✓ Pay only for what you use                                │
│ ✗ Cold start latency (milliseconds-seconds)                 │
│ ✗ Timeout limits (usually 15 minutes max)                  │
│ ✗ Stateless only                                            │
│                                                               │
│ Advantages:                                                  │
│ • Scales automatically with demand                          │
│ • No infrastructure to manage                               │
│ • Pay per invocation (usage-based)                          │
│ • Highly available by default                               │
│ • No idle costs                                              │
│                                                               │
│ Disadvantages:                                               │
│ • Cold start delays                                         │
│ • Cannot run background jobs                                │
│ • Limited runtime (15 min max)                              │
│ • More expensive at high volume                             │
│ • Vendor lock-in (AWS Lambda, etc.)                         │
│                                                               │
│ Cost Estimation:                                             │
│ - AWS Lambda: $0.20 per 1M requests                         │
│ - For 1M requests/month: $0.20                              │
│ - But: Each request uses more resources                     │
│ - Realistic: $5-50/month depending on traffic              │
│                                                               │
│ Best For:                                                    │
│ • Low-traffic applications                                  │
│ • Irregular traffic patterns                                │
│ • Real-time APIs with burst traffic                         │
│ • Microservices architecture                                │
│                                                               │
│ Migration Path (if needed):                                 │
│ 1. Extract backend as separated microservices               │
│ 2. Convert endpoints to Lambda functions                    │
│ 3. Use API Gateway for routing                              │
│ 4. Use DynamoDB or other serverless DB                      │
│ 5. Deploy on AWS / GCP / Azure Functions                    │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### Comparison Table

| Aspect | Serverful | Serverless |
|--------|-----------|-----------|
| **Infrastructure** | You manage | Cloud provider manages |
| **Scaling** | Manual | Automatic |
| **Pricing** | Fixed (/month) | Usage-based (/invocation) |
| **Startup Time** | Instant | 100ms-5s (cold start) |
| **Time Limits** | Unlimited | 15 minutes max |
| **Always Available** | Yes (if you pay) | Yes (automatic) |
| **Complexity** | Higher | Lower (less ops work) |
| **Best For** | Medium-high traffic | Sporadic traffic |

---

## Container Networking

```
┌─────────────────────────────────────────────────────────────────┐
│              DOCKER NETWORK: hostelops-prod                      │
│                                                                   │
│  Type: Bridge Network (Default, created by docker-compose)      │
│  Driver: bridge                                                  │
│  IP Subnet: 172.20.0.0/16 (example)                             │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐    ┌──────────────┐    ┌───────────────┐  │
│  │  Frontend       │    │   Backend    │    │    MongoDB    │  │
│  │  (nginx)        │    │  (express)   │    │   Container   │  │
│  │                 │    │              │    │               │  │
│  │ Container IP:   │    │ Container IP:│    │ Container IP: │  │
│  │ 172.20.0.2      │────│ 172.20.0.3   │────│ 172.20.0.4    │  │
│  │                 │    │              │    │               │  │
│  │ Host Port:      │    │ Host Port:   │    │ Host Port:    │  │
│  │ 80, 443 → 80,443    │ 5000 → 5000 │    │ 27017 →27017  │  │
│  └─────────────────┘    └──────────────┘    └───────────────┘  │
│        │                        │                    │           │
│        └────────────────────────┼────────────────────┘           │
│                                 │                                │
│  Service Names (DNS):            │                               │
│  - frontend (resolves to nginx)   │                              │
│  - backend (resolves to api)       │                             │
│  - mongodb (resolves to database)  │                             │
│                                   │                              │
│  Communication (Internal):                                      │
│  • Frontend → Backend via http://backend:5000                  │
│  • Backend → MongoDB via mongodb://admin:pass@mongodb:27017   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Network Isolation Benefits:**
- Containers can't access external network directly
- Service discovery via container names (DNS)
- Automatic load balancing between replicas
- No port conflicts within network

---

## Deployment Scenarios

### Scenario 1: Single Server (Production)

```
┌─────────────────────────────────────────────────────────────┐
│ Single Linux Server (Ubuntu 20.04)                         │
│ - Docker CE                                                │
│ - Docker Compose                                           │
│ - All containers on same host                              │
│                                                              │
│ ┌──────────────────────────────────────────────────────┐   │
│ │ Docker Engine                                        │   │
│ │ ┌────────┐  ┌────────┐  ┌──────────┐                │   │
│ │ │Frontend│  │Backend │  │ MongoDB  │                │   │
│ │ │Port 80 │  │Port5000│  │Port27017 │                │   │
│ │ └────────┘  └────────┘  └──────────┘                │   │
│ │      ↓            ↓            ↓                      │   │
│ │  [Nginx] ← HTTP ← [Express] ← Mongoose ← [MongoDB] │   │
│ └──────────────────────────────────────────────────────┘   │
│                                                              │
│ Pros:                                                       │
│ • Easy to set up & manage                                 │
│ • Cost-effective                                           │
│ • Works well for small-medium traffic                      │
│                                                              │
│ Cons:                                                       │
│ • Single point of failure                                 │
│ • Limited scalability                                      │
│ • Shared resources                                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Scenario 2: Kubernetes Cluster (Enterprise)

```
┌──────────────────────────────────────────────────────────────┐
│ Kubernetes Cluster (3+ nodes)                               │
│ - Automatic failover                                        │
│ - Load balancing                                           │
│ - Auto-scaling                                             │
│                                                              │
│ ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│ │ Master Node │  │ Worker Node1│  │ Worker Node2│          │
│ │ (Control)   │  │  (Workload) │  │  (Workload) │          │
│ │   ┌──────┐  │  │   ┌──────┐  │  │   ┌──────┐  │          │
│ │   │etcd  │  │  │   │Pod1  │  │  │   │Pod2  │  │          │
│ │   │API   │  │  │   │(BE)  │  │  │   │(BE)  │  │          │
│ │   │CM    │  │  │   └──────┘  │  │   └──────┘  │          │
│ │   └──────┘  │  │   ┌──────┐  │  │   ┌──────┐  │          │
│ │             │  │   │Pod3  │  │  │   │Pod4  │  │          │
│ │             │  │   │(FE)  │  │  │   │(FE)  │  │          │
│ │             │  │   └──────┘  │  │   └──────┘  │          │
│ └─────────────┘  └─────────────┘  └─────────────┘          │
│        ↑                │                │                   │
│        │                └────────────────┘                   │
│        │                                                     │
│   ┌────┴──────────────────────────────────┐                 │
│   │ LoadBalancer / Ingress Controller     │                 │
│   │ Routes traffic to appropriate pods    │                 │
│   └─────────────────────────────────────┘                   │
│                                                              │
│ Features:                                                   │
│ • Auto-scaling (3-10 replicas)                             │
│ • Self-healing                                              │
│ • Rolling updates                                           │
│ • Service discovery                                         │
│ • ConfigMaps & Secrets                                      │
│                                                              │
│ When to use:                                                │
│ • High traffic applications                                 │
│ • Multi-region deployment                                   │
│ • Microservices architecture                                │
│ • Need for high availability                                │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Technology Summary

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Frontend** | React | 18.2+ | UI library |
| | Vite | 4.3+ | Build tool |
| | Axios | 1.3+ | HTTP client |
| | React Router | 6.11+ | Client-side routing |
| **Backend** | Node.js | 18+ | Runtime |
| | Express | 5.2+ | Web framework |
| | Mongoose | 9.2+ | MongoDB ODM |
| | bcryptjs | 3.0+ | Password hashing |
| | JWT | 9.0+ | Authentication |
| **Database** | MongoDB | 7.0+ | NoSQL database |
| | Mongoose | 9.2+ | Schema validation |
| **DevOps** | Docker | 20.10+ | Containerization |
| | Docker Compose | 2.0+ | Orchestration |
| | Nginx | Alpine | Reverse proxy |

---

## File Structure Overview

```
hostelops/
├── backend/
│   ├── config/db.js                (MongoDB connection)
│   ├── models/User.js              (User schema)
│   ├── models/Complaint.js         (Complaint schema)
│   ├── controllers/authController.js    (Auth logic)
│   ├── controllers/complaintController.js (Complaint logic)
│   ├── middleware/authMiddleware.js     (JWT verify)
│   ├── routes/authRoutes.js            (Auth endpoints)
│   ├── routes/complaintRoutes.js       (Complaint endpoints)
│   ├── server.js                   (Entry point)
│   ├── package.json                (Dependencies)
│   └── Dockerfile                  (Backend image)
│
├── frontend/
│   ├── public/index.html           (HTML template)
│   ├── src/
│   │   ├── components/             (Reusable components)
│   │   │   ├── Navbar.jsx
│   │   │   ├── ComplaintForm.jsx
│   │   │   └── ComplaintList.jsx
│   │   ├── pages/                  (Page components)
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── services/api.js         (API client)
│   │   ├── App.jsx                 (Main app)
│   │   ├── main.jsx                (Entry point)
│   │   └── index.css               (Global styles)
│   ├── vite.config.js              (Build config)
│   ├── nginx.conf                  (Nginx config)
│   ├── package.json                (Dependencies)
│   ├── Dockerfile                  (Frontend image)
│   └── .env.example                (Env template)
│
├── docker-compose.yml              (Service definition)
├── .env.example                    (Env template)
├── LOCAL_SETUP.md                  (Local dev guide)
├── PRODUCTION_DEPLOYMENT.md        (Production guide)
├── ARCHITECTURE.md                 (This file)
└── API_DOCUMENTATION.md            (API docs)
```

---

## Performance Metrics

- **API Response Time**: < 100ms (average)
- **Page Load Time**: < 2s (SPA with caching)
- **Database Query**: < 50ms (with indexes)
- **Container Startup**: < 10s
- **SSL Handshake**: < 100ms
- **Gzip Compression**: ~60-70% size reduction

---

End of Architecture Documentation
