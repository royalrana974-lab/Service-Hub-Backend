# Bookings API - cURL Examples

## Base URL
```
http://localhost:3007
```

## Authentication
All endpoints (except public ones) require JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Create Booking

**Endpoint:** `POST /bookings`

**Description:** Create a new booking (requires authentication)

**Request:**
```bash
curl -X POST http://localhost:3007/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "serviceId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "providerId": "65a1b2c3d4e5f6g7h8i9j0k2",
    "bookingDate": "2024-01-15",
    "bookingTime": "10:00 AM",
    "customerName": "Rahul Sharma",
    "customerPhone": "+919876543210",
    "customerEmail": "rahul.sharma@example.com",
    "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
    "amount": 2499
  }'
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
  "bookingId": "B001",
  "userId": "65a1b2c3d4e5f6g7h8i9j0k4",
  "serviceId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "providerId": "65a1b2c3d4e5f6g7h8i9j0k2",
  "bookingDate": "2024-01-15T00:00:00.000Z",
  "bookingTime": "10:00 AM",
  "customerName": "Rahul Sharma",
  "customerPhone": "+919876543210",
  "customerEmail": "rahul.sharma@example.com",
  "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
  "status": "PENDING",
  "amount": 2499,
  "createdAt": "2024-01-10T10:30:00.000Z",
  "updatedAt": "2024-01-10T10:30:00.000Z"
}
```

---

## 2. Get All Bookings (Admin) or User's Bookings

**Endpoint:** `GET /bookings`

**Description:** 
- Admin: Gets all bookings
- Regular User: Gets only their own bookings

**Request (Admin):**
```bash
curl -X GET http://localhost:3007/bookings \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Request (User):**
```bash
curl -X GET http://localhost:3007/bookings \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
    "bookingId": "B001",
    "userId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
      "firstName": "Rahul",
      "lastName": "Sharma",
      "email": "rahul.sharma@example.com"
    },
    "serviceId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Deep Home Cleaning"
    },
    "providerId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "businessName": "CleanPro Services"
    },
    "bookingDate": "2024-01-15T00:00:00.000Z",
    "bookingTime": "10:00 AM",
    "customerName": "Rahul Sharma",
    "customerPhone": "+919876543210",
    "customerEmail": "rahul.sharma@example.com",
    "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
    "status": "PENDING",
    "amount": 2499,
    "createdAt": "2024-01-10T10:30:00.000Z",
    "updatedAt": "2024-01-10T10:30:00.000Z"
  }
]
```

---

## 3. Get Booking Statistics (Admin Only)

**Endpoint:** `GET /bookings/stats`

**Description:** Get booking statistics (total, completed, pending, in progress, accepted)

**Request:**
```bash
curl -X GET http://localhost:3007/bookings/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "total": 4,
  "completed": 1,
  "pending": 2,
  "inProgress": 1,
  "accepted": 0
}
```

---

## 4. Get My Bookings

**Endpoint:** `GET /bookings/my-bookings`

**Description:** Get all bookings for the authenticated user

**Request:**
```bash
curl -X GET http://localhost:3007/bookings/my-bookings \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
    "bookingId": "B001",
    "serviceId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Deep Home Cleaning"
    },
    "providerId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "businessName": "CleanPro Services"
    },
    "bookingDate": "2024-01-15T00:00:00.000Z",
    "bookingTime": "10:00 AM",
    "customerName": "Rahul Sharma",
    "customerPhone": "+919876543210",
    "customerEmail": "rahul.sharma@example.com",
    "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
    "status": "PENDING",
    "amount": 2499,
    "createdAt": "2024-01-10T10:30:00.000Z",
    "updatedAt": "2024-01-10T10:30:00.000Z"
  }
]
```

---

## 5. Get Provider Bookings

**Endpoint:** `GET /bookings/provider/:providerId`

**Description:** Get all bookings for a specific provider

**Request:**
```bash
curl -X GET http://localhost:3007/bookings/provider/65a1b2c3d4e5f6g7h8i9j0k2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
    "bookingId": "B001",
    "userId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
      "firstName": "Rahul",
      "lastName": "Sharma",
      "email": "rahul.sharma@example.com"
    },
    "serviceId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Deep Home Cleaning"
    },
    "bookingDate": "2024-01-15T00:00:00.000Z",
    "bookingTime": "10:00 AM",
    "customerName": "Rahul Sharma",
    "customerPhone": "+919876543210",
    "customerEmail": "rahul.sharma@example.com",
    "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
    "status": "PENDING",
    "amount": 2499,
    "createdAt": "2024-01-10T10:30:00.000Z",
    "updatedAt": "2024-01-10T10:30:00.000Z"
  }
]
```

---

## 6. Get Single Booking

**Endpoint:** `GET /bookings/:id`

**Description:** Get details of a specific booking

**Request:**
```bash
curl -X GET http://localhost:3007/bookings/65a1b2c3d4e5f6g7h8i9j0k3 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
  "bookingId": "B001",
  "userId": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
    "firstName": "Rahul",
    "lastName": "Sharma",
    "email": "rahul.sharma@example.com"
  },
  "serviceId": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Deep Home Cleaning"
  },
  "providerId": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "businessName": "CleanPro Services"
  },
  "bookingDate": "2024-01-15T00:00:00.000Z",
  "bookingTime": "10:00 AM",
  "customerName": "Rahul Sharma",
  "customerPhone": "+919876543210",
  "customerEmail": "rahul.sharma@example.com",
  "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
  "status": "PENDING",
  "amount": 2499,
  "createdAt": "2024-01-10T10:30:00.000Z",
  "updatedAt": "2024-01-10T10:30:00.000Z"
}
```

---

## 7. Update Booking Status

**Endpoint:** `PUT /bookings/:id/status`

**Description:** Update the status of a booking

**Valid Status Values:**
- `PENDING`
- `ACCEPTED`
- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

**Request:**
```bash
curl -X PUT http://localhost:3007/bookings/65a1b2c3d4e5f6g7h8i9j0k3/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "status": "ACCEPTED"
  }'
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
  "bookingId": "B001",
  "status": "ACCEPTED",
  "updatedAt": "2024-01-10T11:00:00.000Z"
}
```

**Example: Update to IN_PROGRESS:**
```bash
curl -X PUT http://localhost:3007/bookings/65a1b2c3d4e5f6g7h8i9j0k3/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "status": "IN_PROGRESS"
  }'
```

**Example: Update to COMPLETED:**
```bash
curl -X PUT http://localhost:3007/bookings/65a1b2c3d4e5f6g7h8i9j0k3/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "status": "COMPLETED"
  }'
```

---

## 8. Cancel Booking

**Endpoint:** `DELETE /bookings/:id`

**Description:** Cancel a booking (sets status to CANCELLED)

**Request:**
```bash
curl -X DELETE http://localhost:3007/bookings/65a1b2c3d4e5f6g7h8i9j0k3 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
  "bookingId": "B001",
  "status": "CANCELLED",
  "updatedAt": "2024-01-10T11:30:00.000Z"
}
```

---

## Complete Workflow Example

### Step 1: Login to get JWT Token
```bash
curl -X POST http://localhost:3007/auth/email/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
    "email": "user@example.com",
    "firstName": "Rahul",
    "lastName": "Sharma",
    "role": "customer"
  }
}
```

### Step 2: Create a Booking
```bash
export JWT_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:3007/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -d '{
    "serviceId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "providerId": "65a1b2c3d4e5f6g7h8i9j0k2",
    "bookingDate": "2024-01-15",
    "bookingTime": "10:00 AM",
    "customerName": "Rahul Sharma",
    "customerPhone": "+919876543210",
    "customerEmail": "rahul.sharma@example.com",
    "customerAddress": "123 Main Street, Mumbai, Maharashtra 400001",
    "amount": 2499
  }'
```

### Step 3: View All Bookings (Admin)
```bash
curl -X GET http://localhost:3007/bookings \
  -H "Authorization: Bearer $JWT_TOKEN"
```

### Step 4: Update Booking Status
```bash
curl -X PUT http://localhost:3007/bookings/65a1b2c3d4e5f6g7h8i9j0k3/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -d '{
    "status": "ACCEPTED"
  }'
```

---

## Error Responses

### 400 Bad Request (Validation Error)
```json
{
  "message": [
    "serviceId must be a valid MongoDB ObjectId",
    "bookingDate must be a valid date"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

### 404 Not Found
```json
{
  "message": "Booking not found",
  "statusCode": 404
}
```

---

## Notes

1. **Booking ID Format:** Auto-generated as B001, B002, B003, etc.
2. **Date Format:** Use ISO date format (YYYY-MM-DD) for `bookingDate`
3. **Time Format:** Use string format like "10:00 AM", "2:30 PM", etc.
4. **Amount:** Should be a number (in cents or base currency unit)
5. **Status Flow:** PENDING → ACCEPTED → IN_PROGRESS → COMPLETED (or CANCELLED at any point)
6. **Authentication:** All endpoints require valid JWT token except where noted
7. **Admin Access:** Some endpoints (like `/bookings/stats`) are admin-only

