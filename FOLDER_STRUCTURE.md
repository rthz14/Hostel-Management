# Hostel Management - Complete Folder Structure

## Project Tree

```
hostelops/
│
├── backend/                              (Node.js/Express API Server)
│   ├── config/
│   │   └── db.js                         (MongoDB connection configuration)
│   │
│   ├── models/
│   │   ├── User.js                       (User schema with validation)
│   │   └── Complaint.js                  (Complaint schema with relations)
│   │
│   ├── controllers/
│   │   ├── authController.js             (Login, Register, getCurrentUser)
│   │   └── complaintController.js        (CRUD for complaints, stats)
│   │
│   ├── middleware/
│   │   └── authMiddleware.js             (JWT verification, role checks)
│   │
│   ├── routes/
│   │   ├── authRoutes.js                 (Auth endpoints)
│   │   └── complaintRoutes.js            (Complaint endpoints)
│   │
│   ├── server.js                         (Express app & server start)
│   ├── package.json                      (Dependencies: express, mongoose, jwt, bcrypt)
│   ├── Dockerfile                        (Multi-stage Docker build)
│   └── .gitignore                        (Node modules, env files excluded)
│
├── frontend/                             (React/Vite SPA)
│   ├── public/
│   │   ├── index.html                    (HTML template)
│   │   ├── favicon.svg                   (App favicon)
│   │   └── robots.txt                    (SEO)
│   │
│   ├── src/
│   │   ├── pages/                        (Full page components)
│   │   │   ├── Login.jsx                 (Login form)
│   │   │   ├── Register.jsx              (Registration form)
│   │   │   ├── StudentDashboard.jsx      (Student view)
│   │   │   └── AdminDashboard.jsx        (Admin view)
│   │   │
│   │   ├── components/                   (Reusable components)
│   │   │   ├── Navbar.jsx                (Navigation bar)
│   │   │   ├── ComplaintForm.jsx         (Submit form)
│   │   │   └── ComplaintList.jsx         (Table display)
│   │   │
│   │   ├── services/
│   │   │   └── api.js                    (Axios instance with interceptors)
│   │   │
│   │   ├── App.jsx                       (Main app component with routing)
│   │   ├── main.jsx                      (React DOM render)
│   │   └── index.css                     (Global styles)
│   │
│   ├── vite.config.js                    (Vite build configuration)
│   ├── nginx.conf                        (Nginx server blocks)
│   ├── package.json                      (Dependencies: react, axios, router)
│   ├── Dockerfile                        (Build + Nginx multi-stage)
│   ├── .env.example                      (Environment template)
│   └── .gitignore                        (Dependencies, build excluded)
│
├── docker-compose.yml                    (Container orchestration)
├── .env.example                          (Environment variables template)
├── .gitignore                            (Git exclusions)
│
└── Documentation/
    ├── README.md                         (Project overview & quick start)
    ├── LOCAL_SETUP.md                    (Local development setup)
    ├── PRODUCTION_DEPLOYMENT.md          (Linux/AWS deployment)
    ├── ARCHITECTURE.md                   (System design & diagrams)
    ├── API_DOCUMENTATION.md              (All endpoints with examples)
    └── FOLDER_STRUCTURE.md               (This file)
```

## File Descriptions

### Backend Files

#### `backend/config/db.js`
- Mongoose connection setup
- Supports MongoDB Atlas and local MongoDB
- Error handling with process exit on failure
- Logging for connection status

#### `backend/models/User.js`
- Schema: name, email, password, role, timestamps
- Validation: email format, password required
- Unique constraint on email
- Role enum: ['student', 'admin']

#### `backend/models/Complaint.js`
- Schema: user, category, description, priority, status, assignedTo, comments
- Relations: ObjectId references to User
- Enum validation for category, status, priority
- Automatic timestamps
- Array of comments with nested user references

#### `backend/controllers/authController.js`
- `register()` - Create new student account
- `login()` - Authenticate and return JWT
- `getCurrentUser()` - Fetch current user profile
- Input validation and error handling

#### `backend/controllers/complaintController.js`
- `createComplaint()` - Student submits complaint
- `getMyComplaints()` - Student views own complaints
- `getComplaintById()` - Get single complaint details
- `getAllComplaints()` - Admin views all
- `updateComplaintStatus()` - Admin updates status
- `assignComplaint()` - Admin assigns to staff
- `getStatistics()` - Generate analytics

#### `backend/middleware/authMiddleware.js`
- `protect()` - JWT verification middleware
- `adminOnly()` - Role-based access control
- Token extraction from Authorization header
- Bearer token format handling

#### `backend/routes/authRoutes.js`
- POST /register - Register user
- POST /login - Authenticate user
- GET /me - Get current user (protected)

#### `backend/routes/complaintRoutes.js`
- POST / - Create complaint (protected)
- GET /my - Get student complaints (protected)
- GET /detail/:id - Get single complaint (protected)
- GET / - Get all complaints (protected + admin only)
- PUT /status/:id - Update status (protected + admin only)
- PUT /assign/:id - Assign complaint (protected + admin only)
- GET /stats/all - Get statistics (protected + admin only)

#### `backend/server.js`
- Express app initialization
- Middleware setup (CORS, JSON parser)
- Routes mounting
- Error handling
- Server startup on configurable port

#### `backend/package.json`
- Dependencies: express, mongoose, jsonwebtoken, bcryptjs, dotenv, cors
- Dev: nodemon for auto-reload
- Scripts: start, dev

#### `backend/Dockerfile`
- Multi-stage build (builder → final)
- Alpine Linux base for smaller size
- Health check endpoint
- Exposed port: 5000

### Frontend Files

#### `frontend/public/index.html`
- Root HTML template
- React mount point: `<div id="root"></div>`
- Meta tags for responsiveness
- Script loader for main.jsx

#### `frontend/src/pages/Login.jsx`
- Email + password form
- JWT token handling
- Role-based redirect (student/admin)
- Error messages and validation

#### `frontend/src/pages/Register.jsx`
- Name, email, password, confirm password fields
- Input validation
- Password confirmation check
- Auto-login after registration

#### `frontend/src/pages/StudentDashboard.jsx`
- ComplaintForm component integration
- ComplaintList display
- Filter by status and category
- Real-time complaint list update

#### `frontend/src/pages/AdminDashboard.jsx`
- Statistics cards (total, pending, in progress, resolved)
- Advanced filtering (status, category, priority)
- ComplaintList with admin actions
- Status update modal

#### `frontend/src/components/Navbar.jsx`
- Navigation links
- User greeting
- Logout button
- Role-based menu items
- Responsive design

#### `frontend/src/components/ComplaintForm.jsx`
- Form fields: category select, description textarea, priority
- Client-side validation
- Submit button with loading state
- Error messages

#### `frontend/src/components/ComplaintList.jsx`
- Responsive table display
- Status and priority badges
- Admin action buttons
- Modal for status updates
- Pagination ready

#### `frontend/src/services/api.js`
- Axios instance with baseURL
- Request interceptor (adds JWT token)
- Response interceptor (handles 401)
- authAPI object with methods
- complaintAPI object with methods

#### `frontend/src/App.jsx`
- React Router setup
- Protected routes with role checks
- User state management
- Navigation between pages
- Auth flow logic

#### `frontend/src/main.jsx`
- React DOM render
- StrictMode for development
- CSS import

#### `frontend/src/index.css`
- Global styles and reset
- Component styles (buttons, forms, tables, badges)
- Responsive design (media queries)
- Theme colors and spacing

#### `frontend/vite.config.js`
- React plugin setup
- Dev server config (port 3000)
- Build output configuration
- Asset minification

#### `frontend/nginx.conf`
- Server block configuration
- Gzip compression
- Static asset caching
- API proxy to backend
- React router fallback
- Security headers
- Health check endpoint

#### `frontend/package.json`
- Dependencies: react, axios, react-router-dom
- Dev: vite, @vitejs/plugin-react
- Scripts: dev, build, preview

#### `frontend/Dockerfile`
- Build stage: Node.js with npm
- Final stage: Alpine Nginx
- Production build from source
- Small final image size (~50MB)

### Docker & Configuration Files

#### `docker-compose.yml`
- Service definitions: backend, frontend, mongodb
- Port mappings and networking
- Environment variables
- Volume management
- Restart policies
- Health checks
- Container dependencies

#### `.env.example`
- Node environment
- Database connection string
- JWT secrets
- MongoDB credentials
- Frontend URL
- Vite configuration

### Documentation Files

#### `README.md`
- Project overview
- Features list
- Tech stack
- Quick start guide
- Documentation links
- Security features
- Architecture overview

#### `LOCAL_SETUP.md`
- Prerequisites
- Docker Compose setup
- Manual setup instructions
- Project structure
- Common commands
- Troubleshooting guide
- Testing API examples

#### `PRODUCTION_DEPLOYMENT.md`
- Server setup (Ubuntu)
- Docker installation
- Application deployment
- SSL/TLS certificate setup
- Firewall configuration
- Container networking
- Maintenance procedures
- Security best practices

#### `ARCHITECTURE.md`
- System architecture diagrams (ASCII)
- Request lifecycle flows
- Data flow diagrams
- Authentication flow
- Security layers
- Serverful vs Serverless
- Container networking
- Technology comparison

#### `API_DOCUMENTATION.md`
- Base URL information
- Authentication header format
- Response format standards
- Complete endpoint documentation
- Request/response examples
- Error handling
- Status codes
- Testing tools guide

## Size Specifications

### Docker Images
- Backend image: ~400MB (uncompressed)
- Frontend image: ~50MB (Nginx based)
- MongoDB image: ~700MB

### Build Artifacts
- Frontend build: ~200KB (gzipped)
- Backend node_modules: ~300MB

## Configuration Files Location

```
Backend Environment:     backend/.env
Frontend Environment:    frontend/.env or frontend/.env.local
Docker Config:          docker-compose.yml
Root Environment:       .env (from .env.example)
```

## Database Collections

### MongoDB Structure
```
hostelops_db/
├── users
│   ├── Unique indexes on email
│   ├── Documents: ~100-1000
│   └── Avg size: ~0.5KB per doc
│
└── complaints
    ├── Index on user (foreign key)
    ├── Index on status (filtering)
    ├── Index on category (filtering)
    ├── Documents: ~1000-10000
    └── Avg size: ~1-2KB per doc
```

## Deployment Folder Structure (Linux Server)

```
/var/www/hostelops/                      (Application root)
├── backend/                             (cloned from repo)
├── frontend/                            (cloned from repo)
├── docker-compose.yml                   (from repo)
├── .env                                 (production config)
│
├── Let's Encrypt certs:
│   /etc/letsencrypt/live/yourdomain.com/
│   ├── fullchain.pem
│   └── privkey.pem
│
├── Docker volumes:
│   /var/lib/docker/volumes/
│   ├── hostelops_mongodb_data/
│   └── hostelops_mongodb_config/
│
└── Logs:
    /var/log/
    ├── docker/                         (Docker daemon logs)
    └── nginx/                          (Nginx logs)
```

## Development Workflow

1. **Edit Code**: Work in respective folders (backend/, frontend/)
2. **Test Locally**: Run `npm run dev` or `docker-compose up`
3. **Commit**: Push changes to git repo
4. **Pre-Production**: Test in staging environment
5. **Deploy**: Pull and restart with docker-compose

## Key Directories to Gitignore

```
backend/
├── node_modules/                   (Dependencies)
├── .env                            (Secrets)
├── logs/                           (Runtime logs)
└── dist/                           (Build output)

frontend/
├── node_modules/                   (Dependencies)
├── dist/                           (Build output)
├── .env.local                      (Secrets)
└── coverage/                       (Test coverage)

root/
├── .env                            (Secrets)
├── docker_data/                    (Volume data)
└── logs/                           (Container logs)
```

## Performance Considerations

### Folder Size Optimization
- Keep node_modules in Docker layers
- Use .dockerignore for build context
- Minimize frontend bundle (Vite tree-shaking)

### Database Considerations
- Create indexes on frequently queried fields
- Regular backups of MongoDB data
- Archive old complaints to separate collection

### Frontend Optimization
- Use React lazy loading for routes
- Image optimization
- CSS minification
- Asset caching with nginx

## Maintenance Tasks

### Daily
- Monitor container health: `docker-compose ps`
- Check logs: `docker-compose logs`

### Weekly
- Review MongoDB backups
- Check disk space: `df -h`
- Monitor performance metrics

### Monthly
- Update dependencies: `npm update`
- Review and rotate logs
- Security patches

---

**Total Project Size**: ~2GB (with dependencies)  
**Deployed Size**: ~100MB (Docker images)  
**Database Size**: Grows with complaints (~1KB per complaint)  
**Frontend Build**: ~200KB gzipped (~500KB uncompressed)

---

End of Folder Structure Documentation
