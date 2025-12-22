# Provider Registration API Documentation

## Base URL
```
http://localhost:3007
```

---

## 3-Step Registration Process

### Step 1: Provider Information (Create Account)
**POST** `/provider-registration/step1`

Creates a provider account with login credentials.

**Request Body:**
```json
{
  "email": "provider@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "9876543210"
}
```

**Required Fields:**
- `email` (string) - Valid email address
- `password` (string) - Minimum 6 characters

**Optional Fields:**
- `firstName` (string)
- `lastName` (string)
- `phoneNumber` (string)

**cURL Example:**
```bash
curl -X POST "http://localhost:3007/provider-registration/step1" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "provider@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "9876543210"
  }'
```

**Response:**
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "provider@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "9876543210",
    "role": "provider"
  },
  "provider": {
    "_id": "507f1f77bcf86cd799439012",
    "currentStep": 1
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Step 2: Business Information
**PUT** `/provider-registration/step2`

Updates business details. Requires JWT authentication.

**Request Headers:**
```
Authorization: Bearer <token_from_step1>
```

**Request Body:**
```json
{
  "businessName": "My Services Co.",
  "address": "123 Main Street, City, PIN 123456",
  "yearsOfExperience": "5 years",
  "selectedServices": ["category_id_1", "category_id_2"]
}
```

**Required Fields:**
- `businessName` (string)
- `address` (string)
- `yearsOfExperience` (string)
- `selectedServices` (array) - Array of category MongoDB ObjectIds

**cURL Example:**
```bash
curl -X PUT "http://localhost:3007/provider-registration/step2" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -d '{
    "businessName": "My Services Co.",
    "address": "123 Main Street, City, PIN 123456",
    "yearsOfExperience": "5 years",
    "selectedServices": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
  }'
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "userId": "507f1f77bcf86cd799439011",
  "businessName": "My Services Co.",
  "address": "123 Main Street, City, PIN 123456",
  "yearsOfExperience": "5 years",
  "selectedServices": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "currentStep": 2,
  "status": "INCOMPLETE"
}
```

---

### Step 3: Upload Documents
**PUT** `/provider-registration/step3`

Uploads/updates documents. Requires JWT authentication.

**Request Headers:**
```
Authorization: Bearer <token_from_step1>
```

**Request Body:**
```json
{
  "idProof": "https://example.com/files/id-proof.pdf",
  "businessLicense": "https://example.com/files/license.pdf",
  "taxId": "https://example.com/files/tax-id.pdf",
  "otherDocuments": [
    "https://example.com/files/doc1.pdf",
    "https://example.com/files/doc2.pdf"
  ]
}
```

**Optional Fields:**
- `idProof` (string) - URL or file path
- `businessLicense` (string) - URL or file path
- `taxId` (string) - URL or file path
- `otherDocuments` (array) - Array of URLs or file paths

**cURL Example:**
```bash
curl -X PUT "http://localhost:3007/provider-registration/step3" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -d '{
    "idProof": "https://example.com/files/id-proof.pdf",
    "businessLicense": "https://example.com/files/license.pdf",
    "taxId": "https://example.com/files/tax-id.pdf",
    "otherDocuments": ["https://example.com/files/doc1.pdf"]
  }'
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "userId": "507f1f77bcf86cd799439011",
  "businessName": "My Services Co.",
  "address": "123 Main Street, City, PIN 123456",
  "documents": {
    "idProof": "https://example.com/files/id-proof.pdf",
    "businessLicense": "https://example.com/files/license.pdf",
    "taxId": "https://example.com/files/tax-id.pdf",
    "otherDocuments": ["https://example.com/files/doc1.pdf"]
  },
  "currentStep": 3,
  "status": "PENDING"
}
```

---

### Get Current Provider Registration Status
**GET** `/provider-registration/me`

Gets the current provider's registration status. Requires JWT authentication.

**Request Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET "http://localhost:3007/provider-registration/me" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "userId": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "provider@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "businessName": "My Services Co.",
  "address": "123 Main Street, City, PIN 123456",
  "selectedServices": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Cleaning",
      "refId": "cleaning"
    }
  ],
  "currentStep": 3,
  "status": "PENDING"
}
```

---

## Complete Registration Flow Example

```bash
# Step 1: Register provider account
TOKEN=$(curl -X POST "http://localhost:3007/provider-registration/step1" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "provider@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }' | jq -r '.token')

echo "Token: $TOKEN"

# Step 2: Add business information
curl -X PUT "http://localhost:3007/provider-registration/step2" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "businessName": "My Services Co.",
    "address": "123 Main Street, City, PIN 123456",
    "yearsOfExperience": "5 years",
    "selectedServices": ["CATEGORY_ID_1", "CATEGORY_ID_2"]
  }'

# Step 3: Upload documents
curl -X PUT "http://localhost:3007/provider-registration/step3" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idProof": "https://example.com/files/id-proof.pdf",
    "businessLicense": "https://example.com/files/license.pdf",
    "taxId": "https://example.com/files/tax-id.pdf"
  }'
```

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["businessName must be a string", "selectedServices must be an array"],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Provider registration not found. Please complete step 1 first.",
  "error": "Not Found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "User with this email already exists",
  "error": "Conflict"
}
```

---

## Notes

- Step 1 creates the user account and returns a JWT token
- Steps 2 and 3 require the JWT token from Step 1
- The token should be included in the `Authorization: Bearer <token>` header
- Step 2 validates that category IDs exist before saving
- Step 3 requires Step 2 to be completed first
- After Step 3, status changes to `PENDING` for admin approval
- Use `GET /provider-registration/me` to check current progress

