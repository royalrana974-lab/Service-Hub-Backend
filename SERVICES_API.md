# Services API Documentation

## Base URL
```
http://localhost:3007
```
*Update the port if your backend runs on a different port*

---

## Endpoints

### 1. Create a Service
**POST** `/services`

Creates a new service and assigns it to a category.

**Request Body:**
```json
{
  "name": "Deep Home Cleaning",
  "categoryId": "507f1f77bcf86cd799439011",
  "description": "Complete deep cleaning service for your entire home",
  "icon": "🧹",
  "price": 2499,
  "rating": 4.8,
  "duration": "4-6 hours",
  "reviewsCount": 235
}
```

**Required Fields:**
- `name` (string) - Service name
- `categoryId` (string) - Valid MongoDB ObjectId of an existing category

**Optional Fields:**
- `description` (string)
- `icon` (string)
- `price` (number, min: 0)
- `rating` (number, min: 0, max: 5)
- `duration` (string) - e.g., "4-6 hours"
- `reviewsCount` (number, min: 0)

**cURL Example:**
```bash
curl -X POST "http://localhost:3007/services" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Deep Home Cleaning",
    "categoryId": "507f1f77bcf86cd799439011",
    "description": "Complete deep cleaning service",
    "icon": "🧹",
    "price": 2499,
    "rating": 4.8,
    "duration": "4-6 hours",
    "reviewsCount": 235
  }'
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "Deep Home Cleaning",
  "categoryId": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Cleaning",
    "refId": "cleaning",
    "icon": "cleaning"
  },
  "description": "Complete deep cleaning service",
  "icon": "🧹",
  "price": 2499,
  "rating": 4.8,
  "duration": "4-6 hours",
  "reviewsCount": 235,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### 2. Get All Services
**GET** `/services`

Retrieves all services with populated category information.

**cURL Example:**
```bash
curl -X GET "http://localhost:3007/services" \
  -H "Content-Type: application/json"
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Deep Home Cleaning",
    "categoryId": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Cleaning",
      "refId": "cleaning"
    },
    "price": 2499,
    "rating": 4.8,
    "duration": "4-6 hours",
    "reviewsCount": 235
  }
]
```

---

### 3. Get Service by ID
**GET** `/services/:id`

Retrieves a specific service by its ID.

**cURL Example:**
```bash
curl -X GET "http://localhost:3007/services/507f1f77bcf86cd799439012" \
  -H "Content-Type: application/json"
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "Deep Home Cleaning",
  "categoryId": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Cleaning",
    "refId": "cleaning"
  },
  "description": "Complete deep cleaning service",
  "price": 2499,
  "rating": 4.8
}
```

---

### 4. Get Services by Category
**GET** `/services/category/:categoryId`

Retrieves all services assigned to a specific category.

**cURL Example:**
```bash
curl -X GET "http://localhost:3007/services/category/507f1f77bcf86cd799439011" \
  -H "Content-Type: application/json"
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Deep Home Cleaning",
    "categoryId": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Cleaning"
    },
    "price": 2499,
    "rating": 4.8
  },
  {
    "_id": "507f1f77bcf86cd799439013",
    "name": "Bathroom Cleaning",
    "categoryId": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Cleaning"
    },
    "price": 599,
    "rating": 4.7
  }
]
```

---

### 5. Update a Service
**PUT** `/services/:id`

Updates an existing service. Only include fields you want to update.

**Request Body:**
```json
{
  "name": "Deep Home Cleaning - Premium",
  "price": 2999,
  "rating": 4.9,
  "reviewsCount": 300
}
```

**cURL Example:**
```bash
curl -X PUT "http://localhost:3007/services/507f1f77bcf86cd799439012" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Deep Home Cleaning - Premium",
    "price": 2999,
    "rating": 4.9,
    "reviewsCount": 300
  }'
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "Deep Home Cleaning - Premium",
  "price": 2999,
  "rating": 4.9,
  "reviewsCount": 300,
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

---

### 6. Delete a Service
**DELETE** `/services/:id`

Deletes a service by its ID.

**cURL Example:**
```bash
curl -X DELETE "http://localhost:3007/services/507f1f77bcf86cd799439012" \
  -H "Content-Type: application/json"
```

**Response:**
```json
{
  "message": "Service deleted successfully"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["name must be a string", "categoryId must be a valid MongoDB ObjectId"],
  "error": "Bad Request"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Category with ID 507f1f77bcf86cd799439011 not found",
  "error": "Not Found"
}
```

### 404 Not Found (Service)
```json
{
  "statusCode": 404,
  "message": "Service with ID 507f1f77bcf86cd799439012 not found",
  "error": "Not Found"
}
```

---

## Quick Start

1. **Get a category ID first:**
```bash
curl -X GET "http://localhost:3007/categories"
```

2. **Create a service using that category ID:**
```bash
curl -X POST "http://localhost:3007/services" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Deep Home Cleaning",
    "categoryId": "YOUR_CATEGORY_ID_HERE",
    "price": 2499,
    "rating": 4.8,
    "duration": "4-6 hours"
  }'
```

3. **List all services:**
```bash
curl -X GET "http://localhost:3007/services"
```

---

## Notes

- All `categoryId` values must be valid MongoDB ObjectIds
- The category must exist before creating a service
- Services are automatically populated with category information when retrieved
- Price is in the smallest currency unit (e.g., cents for USD, paise for INR, or use full amount for EUR)
- Rating must be between 0 and 5

