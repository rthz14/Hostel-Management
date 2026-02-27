# Hostel Management - API Documentation

## Base URL

```
Development:  http://localhost:5000/api
Production:   https://yourdomain.com/api
```

## Authentication

All endpoints except `/auth/register` and `/auth/login` require JWT authentication.

**Header Format:**
```
Authorization: Bearer <token>
```

**Example:**
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  http://localhost:5000/api/complaints/my
```

---

## Response Format

### Success Response (2xx)

```json
{
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response (4xx, 5xx)

```json
{
  "message": "Error description",
  "error": "Technical error details"
}
```

---

## Authentication Endpoints

### 1. Register New User

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response (201):**
```json
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64abcdef123456789",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

**Error Responses:**
- `400` - User already exists, invalid email, password mismatch
- `500` - Server error

**Example:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

---

### 2. Login User

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64abcdef123456789",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

**Error Responses:**
- `400` - Missing email or password
- `401` - Invalid email or password
- `500` - Server error

**Example:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

---

### 3. Get Current User

**Endpoint:** `GET /auth/me`

**Authentication:** Required (Bearer token)

**Response (200):**
```json
{
  "user": {
    "id": "64abcdef123456789",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

**Error Responses:**
- `401` - Unauthorized (invalid or expired token)
- `500` - Server error

**Example:**
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/auth/me
```

---

## Complaint Endpoints

### 1. Create Complaint

**Endpoint:** `POST /complaints`

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "category": "Plumbing",
  "description": "Water leakage in the bathroom, causing wet floors and potential damage. Needs immediate attention.",
  "priority": "High"
}
```

**Validation:**
- `category`: Required, must be one of: Plumbing, Electrical, Furniture, Hygiene, Noise, Maintenance, Other
- `description`: Required, minimum 10 characters
- `priority`: Optional, defaults to "Medium"

**Response (201):**
```json
{
  "message": "Complaint submitted successfully",
  "complaint": {
    "_id": "64abcdef987654321",
    "user": {
      "_id": "64abcdef123456789",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "category": "Plumbing",
    "description": "Water leakage in the bathroom...",
    "priority": "High",
    "status": "Pending",
    "createdAt": "2024-02-27T10:30:00Z",
    "updatedAt": "2024-02-27T10:30:00Z"
  }
}
```

**Error Responses:**
- `400` - Validation error (missing fields, invalid category, description too short)
- `401` - Unauthorized
- `500` - Server error

**Example:**
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "category": "Plumbing",
    "description": "Water leakage in the bathroom, causing wet floors.",
    "priority": "High"
  }'
```

---

### 2. Get My Complaints (Student)

**Endpoint:** `GET /complaints/my`

**Authentication:** Required (Bearer token)

**Query Parameters:**
- `status`: Filter by status (Pending, In Progress, Resolved)
- `category`: Filter by category

**Response (200):**
```json
{
  "count": 5,
  "complaints": [
    {
      "_id": "64abcdef987654321",
      "user": {
        "_id": "64abcdef123456789",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "category": "Plumbing",
      "description": "Water leakage in the bathroom...",
      "priority": "High",
      "status": "In Progress",
      "createdAt": "2024-02-27T10:30:00Z",
      "updatedAt": "2024-02-27T12:00:00Z"
    },
    {
      "_id": "64abcdef987654322",
      "user": {
        "_id": "64abcdef123456789",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "category": "Electrical",
      "description": "Light not working in room...",
      "priority": "Medium",
      "status": "Resolved",
      "createdAt": "2024-02-26T14:20:00Z",
      "updatedAt": "2024-02-27T08:15:00Z"
    }
  ]
}
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Server error

**Examples:**
```bash
# Get all my complaints
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/complaints/my

# Get only pending complaints
curl -H "Authorization: Bearer <token>" \
  "http://localhost:5000/api/complaints/my?status=Pending"

# Get only plumbing complaints
curl -H "Authorization: Bearer <token>" \
  "http://localhost:5000/api/complaints/my?category=Plumbing"

# Combine filters
curl -H "Authorization: Bearer <token>" \
  "http://localhost:5000/api/complaints/my?status=Pending&category=Plumbing"
```

---

### 3. Get Complaint Details

**Endpoint:** `GET /complaints/detail/:id`

**Authentication:** Required (Bearer token)

**URL Parameters:**
- `id`: Complaint ID

**Response (200):**
```json
{
  "complaint": {
    "_id": "64abcdef987654321",
    "user": {
      "_id": "64abcdef123456789",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "category": "Plumbing",
    "description": "Water leakage in the bathroom, causing wet floors and potential damage...",
    "priority": "High",
    "status": "In Progress",
    "assignedTo": {
      "_id": "64abcdef000000001",
      "name": "Admin Staff",
      "email": "staff@example.com"
    },
    "comments": [],
    "createdAt": "2024-02-27T10:30:00Z",
    "updatedAt": "2024-02-27T12:00:00Z"
  }
}
```

**Error Responses:**
- `401` - Unauthorized
- `403` - Not authorized to view this complaint
- `404` - Complaint not found
- `500` - Server error

**Example:**
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/complaints/detail/64abcdef987654321
```

---

### 4. Get All Complaints (Admin Only)

**Endpoint:** `GET /complaints`

**Authentication:** Required (Bearer token + Admin role)

**Query Parameters:**
- `status`: Filter by status (Pending, In Progress, Resolved)
- `category`: Filter by category
- `priority`: Filter by priority (Low, Medium, High, Critical)

**Response (200):**
```json
{
  "count": 150,
  "complaints": [
    {
      "_id": "64abcdef987654321",
      "user": {
        "_id": "64abcdef123456789",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "category": "Plumbing",
      "description": "Water leakage...",
      "priority": "High",
      "status": "Pending",
      "assignedTo": null,
      "createdAt": "2024-02-27T10:30:00Z",
      "updatedAt": "2024-02-27T10:30:00Z"
    }
  ]
}
```

**Error Responses:**
- `401` - Unauthorized
- `403` - Admin access only
- `500` - Server error

**Examples:**
```bash
# Get all complaints
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/complaints

# Get pending complaints
curl -H "Authorization: Bearer <token>" \
  "http://localhost:5000/api/complaints?status=Pending"

# Get high priority plumbing complaints
curl -H "Authorization: Bearer <token>" \
  "http://localhost:5000/api/complaints?priority=High&category=Plumbing"
```

---

### 5. Update Complaint Status (Admin Only)

**Endpoint:** `PUT /complaints/status/:id`

**Authentication:** Required (Bearer token + Admin role)

**URL Parameters:**
- `id`: Complaint ID

**Request Body:**
```json
{
  "status": "In Progress"
}
```

**Valid Statuses:**
- `Pending` - Not yet assigned
- `In Progress` - Currently being worked on
- `Resolved` - Issue fixed

**Response (200):**
```json
{
  "message": "Complaint status updated",
  "complaint": {
    "_id": "64abcdef987654321",
    "user": {
      "_id": "64abcdef123456789",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "category": "Plumbing",
    "description": "Water leakage...",
    "priority": "High",
    "status": "In Progress",
    "assignedTo": null,
    "createdAt": "2024-02-27T10:30:00Z",
    "updatedAt": "2024-02-27T14:45:00Z"
  }
}
```

**Error Responses:**
- `400` - Missing status field
- `401` - Unauthorized
- `403` - Admin access only
- `404` - Complaint not found
- `500` - Server error

**Example:**
```bash
curl -X PUT http://localhost:5000/api/complaints/status/64abcdef987654321 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "status": "In Progress"
  }'
```

---

### 6. Assign Complaint (Admin Only)

**Endpoint:** `PUT /complaints/assign/:id`

**Authentication:** Required (Bearer token + Admin role)

**URL Parameters:**
- `id`: Complaint ID

**Request Body:**
```json
{
  "assignedTo": "64abcdef000000001"
}
```

**Response (200):**
```json
{
  "message": "Complaint assigned successfully",
  "complaint": {
    "_id": "64abcdef987654321",
    "user": {
      "_id": "64abcdef123456789",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "category": "Plumbing",
    "description": "Water leakage...",
    "priority": "High",
    "status": "Pending",
    "assignedTo": {
      "_id": "64abcdef000000001",
      "name": "Admin Staff",
      "email": "staff@example.com"
    },
    "createdAt": "2024-02-27T10:30:00Z",
    "updatedAt": "2024-02-27T15:00:00Z"
  }
}
```

**Error Responses:**
- `400` - Missing staff ID / Staff user not found
- `401` - Unauthorized
- `403` - Admin access only
- `404` - Complaint not found
- `500` - Server error

**Example:**
```bash
curl -X PUT http://localhost:5000/api/complaints/assign/64abcdef987654321 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "assignedTo": "64abcdef000000001"
  }'
```

---

### 7. Get Statistics (Admin Only)

**Endpoint:** `GET /complaints/stats/all`

**Authentication:** Required (Bearer token + Admin role)

**Response (200):**
```json
{
  "totalComplaints": 250,
  "byStatus": {
    "pending": 45,
    "inProgress": 120,
    "resolved": 85
  },
  "byCategory": [
    { "_id": "Plumbing", "count": 60 },
    { "_id": "Electrical", "count": 50 },
    { "_id": "Furniture", "count": 45 },
    { "_id": "Hygiene", "count": 35 },
    { "_id": "Noise", "count": 30 },
    { "_id": "Maintenance", "count": 25 },
    { "_id": "Other", "count": 5 }
  ],
  "byPriority": [
    { "_id": "Low", "count": 50 },
    { "_id": "Medium", "count": 120 },
    { "_id": "High", "count": 70 },
    { "_id": "Critical", "count": 10 }
  ]
}
```

**Error Responses:**
- `401` - Unauthorized
- `403` - Admin access only
- `500` - Server error

**Example:**
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/complaints/stats/all
```

---

## HTTP Status Codes

| Code | Description |
|------|-------------|
| `200` | OK - Request successful |
| `201` | Created - Resource created successfully |
| `400` | Bad Request - Invalid input |
| `401` | Unauthorized - Invalid/missing token |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource not found |
| `500` | Internal Server Error - Server error |

---

## Rate Limiting

Currently not implemented. Consider adding:
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## Error Examples

### Invalid Email Format
```json
{
  "message": "Please provide a valid email"
}
```

### User Already Exists
```json
{
  "message": "Email already registered"
}
```

### Invalid Credentials
```json
{
  "message": "Invalid email or password"
}
```

### Unauthorized Access
```json
{
  "message": "Not authorized to access this route"
}
```

### Invalid Token
```json
{
  "message": "Invalid or expired token"
}
```

### Admin Access Required
```json
{
  "message": "Admin access only"
}
```

### Validation Error
```json
{
  "message": "Please provide all required fields",
  "error": "Category is required"
}
```

---

## Testing Tools

### cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"pass123","confirmPassword":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123"}'
```

### Postman

1. Create new request
2. Set method to POST
3. Set URL to endpoint
4. Add headers:
   - `Content-Type: application/json`
   - `Authorization: Bearer <token>`
5. Set body as JSON

### Thunder Client / VS Code

1. Install Thunder Client extension
2. Create request
3. Test endpoints

---

## API Versioning

Current version: `v1` (implied in current implementation)

Future versions can be accessed via:
```
/api/v2/auth/login
/api/v2/complaints
```

---

## Pagination (Future Enhancement)

Current implementation returns all results. Future version should support:

```
GET /api/complaints?page=1&limit=10&sort=-createdAt
```

---

## WebSocket Support (Future Enhancement)

For real-time complaint updates:

```javascript
const socket = io('http://localhost:5000');
socket.emit('subscribe-complaints', { userId });
socket.on('complaint-updated', (data) => { ... });
```

---

## API Response Time

- Average: 100-200ms
- P95: 500ms
- P99: 1000ms

---

## Support & Issues

For API issues or feature requests:
1. Check this documentation
2. Review error messages
3. Check server logs: `docker-compose logs backend`
4. Create GitHub issue with request/response details

---

End of API Documentation
