# Hostel Management - Local Development Setup

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Docker**: v20.10 or higher
- **Docker Compose**: v2.0 or higher
- **Git**

## Quick Start (Docker Compose)

### 1. Clone and Setup

```bash
cd hostelops
cp .env.example .env
```

### 2. Update Environment Variables

Edit `.env` file with your MongoDB Atlas connection string (optional):

```bash
# For MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hostelops

# For Local MongoDB (default)
MONGODB_URI=mongodb://admin:password123@mongodb:27017/hostelops?authSource=admin
```

### 3. Start Services

```bash
docker-compose up -d
```

### 4. Access Application

- **Frontend**: http://localhost
- **Backend API**: http://localhost/api
- **MongoDB**: localhost:27017

### 5. Login Credentials

**Student Account:**
- Email: student@test.com
- Password: password123

**Admin Account:**
- Email: admin@test.com
- Password: password123

---

## Manual Setup (Development Mode)

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp ../.env.example .env

# Start development server
npm run dev
```

Backend will be available at: `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update VITE_API_URL in .env
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:3000`

### MongoDB Setup (Local)

Option 1: Using Docker

```bash
docker run -d \
  --name hostelops-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  -p 27017:27017 \
  mongo:7.0
```

Option 2: Using MongoDB Atlas (Cloud)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a project and cluster
3. Get connection string
4. Update `.env` with connection string

---

## Create Demo Data

```bash
# Connect to MongoDB
mongosh mongodb://admin:password123@localhost:27017/hostelops --authenticationDatabase admin

# Run these commands:
db.users.insertMany([
  {
    "name": "John Student",
    "email": "student@test.com",
    "password": "$2a$10$...", // bcrypt hashed password
    "role": "student",
    "createdAt": new Date(),
    "updatedAt": new Date()
  },
  {
    "name": "Admin User",
    "email": "admin@test.com",
    "password": "$2a$10$...", // bcrypt hashed password
    "role": "admin",
    "createdAt": new Date(),
    "updatedAt": new Date()
  }
])
```

---

## Project Structure

```
hostelops/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   └── Complaint.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── complaintController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── complaintRoutes.js
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ComplaintForm.jsx
│   │   │   └── ComplaintList.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docker-compose.yml
└── .env.example
```

---

## Common Commands

### Docker Compose

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild and restart
docker-compose down
docker-compose up -d --build

# Remove volumes (clean slate)
docker-compose down -v
```

### Backend

```bash
# Install dependencies
npm install

# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### Frontend

```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### MongoDB Connection Error

1. Verify MongoDB is running:
   ```bash
   docker ps | grep mongodb
   ```

2. Check credentials in `.env` file
3. Verify connection string format

### Frontend API Not Working

1. Check if backend is running:
   ```bash
   curl http://localhost:5000/health
   ```

2. Verify `VITE_API_URL` in frontend `.env`
3. Clear browser cache and reload

### Docker Build Issues

```bash
# Remove unused images
docker image prune -a

# Rebuild with no cache
docker-compose build --no-cache
docker-compose up -d
```

---

## Testing API

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"pass123","confirmPassword":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123"}'

# Submit Complaint
curl -X POST http://localhost:5000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"category":"Plumbing","description":"Water leakage in Room 101","priority":"High"}'
```

---

## Performance Tips

1. **Enable compression** in nginx
2. **Use environment variables** for sensitive data
3. **Implement caching** for API responses
4. **Use database indexes** for frequently queried fields
5. **Optimize images** before deployment

---

## Next Steps

1. Read [PRODUCTION_DEPLOYMENT.md](./PRODUCTION_DEPLOYMENT.md) for deployment guide
2. Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system architecture
3. Read [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details
