#!/bin/bash

# Provider Registration API - curl Examples
# Base URL - Update if your backend runs on a different port
BASE_URL="http://localhost:3007"

echo "=========================================="
echo "Provider Registration API - curl Examples"
echo "=========================================="
echo ""

# First, get category IDs to use in examples
echo "Step 0: Get category IDs first..."
echo "GET $BASE_URL/categories"
echo ""
CATEGORIES=$(curl -s -X GET "$BASE_URL/categories" -H "Content-Type: application/json")
echo "$CATEGORIES" | jq '.' || echo "$CATEGORIES"
echo ""
echo "=========================================="
echo ""

# Replace with actual category IDs from above
CATEGORY_ID_1="YOUR_CATEGORY_ID_1_HERE"
CATEGORY_ID_2="YOUR_CATEGORY_ID_2_HERE"

# Step 1: Create Provider Account
echo "Step 1: CREATE PROVIDER ACCOUNT"
echo "POST $BASE_URL/provider-registration/step1"
echo ""
STEP1_RESPONSE=$(curl -s -X POST "$BASE_URL/provider-registration/step1" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "provider@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "9876543210"
  }')

echo "$STEP1_RESPONSE" | jq '.' || echo "$STEP1_RESPONSE"
echo ""

# Extract token from response
TOKEN=$(echo "$STEP1_RESPONSE" | jq -r '.token // empty')
if [ -z "$TOKEN" ]; then
  echo "⚠️  Warning: Could not extract token from response"
  echo "Please copy the token manually from the response above"
  echo ""
  read -p "Enter the JWT token: " TOKEN
fi

echo "Token extracted: ${TOKEN:0:50}..."
echo ""
echo "=========================================="
echo ""

# Step 2: Update Business Information
echo "Step 2: UPDATE BUSINESS INFORMATION"
echo "PUT $BASE_URL/provider-registration/step2"
echo ""
curl -X PUT "$BASE_URL/provider-registration/step2" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "businessName": "My Services Co.",
    "address": "123 Main Street, City, PIN 123456",
    "yearsOfExperience": "5 years",
    "selectedServices": ["'$CATEGORY_ID_1'", "'$CATEGORY_ID_2'"]
  }' | jq '.' || echo "Response received"
echo ""
echo "=========================================="
echo ""

# Step 3: Upload Documents
echo "Step 3: UPLOAD DOCUMENTS"
echo "PUT $BASE_URL/provider-registration/step3"
echo ""
curl -X PUT "$BASE_URL/provider-registration/step3" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idProof": "https://example.com/files/id-proof.pdf",
    "businessLicense": "https://example.com/files/license.pdf",
    "taxId": "https://example.com/files/tax-id.pdf",
    "otherDocuments": [
      "https://example.com/files/doc1.pdf",
      "https://example.com/files/doc2.pdf"
    ]
  }' | jq '.' || echo "Response received"
echo ""
echo "=========================================="
echo ""

# Get Current Provider Status
echo "GET CURRENT PROVIDER STATUS"
echo "GET $BASE_URL/provider-registration/me"
echo ""
curl -X GET "$BASE_URL/provider-registration/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" | jq '.' || echo "Response received"
echo ""
echo "=========================================="
echo ""

echo "Examples completed!"
echo ""
echo "Note: Replace CATEGORY_ID_1 and CATEGORY_ID_2 with actual category IDs from Step 0"

