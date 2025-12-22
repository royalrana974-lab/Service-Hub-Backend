#!/bin/bash

# Simple Provider Registration curl Examples
BASE_URL="http://localhost:3007"

echo "=========================================="
echo "Provider Registration - Simple curl Examples"
echo "=========================================="
echo ""

# Step 1: Create Provider Account
echo "STEP 1: Create Provider Account"
echo "--------------------------------"
echo "curl -X POST \"$BASE_URL/provider-registration/step1\" \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -d '{\"email\":\"provider@example.com\",\"password\":\"password123\",\"firstName\":\"John\",\"lastName\":\"Doe\",\"phoneNumber\":\"9876543210\"}'"
echo ""
echo "Copy the 'token' from the response above!"
echo ""
read -p "Press Enter after you've copied the token..."
echo ""

# Get token from user
read -p "Paste your JWT token here: " TOKEN
echo ""

# Get categories first
echo "Getting categories..."
CATEGORIES=$(curl -s -X GET "$BASE_URL/categories" -H "Content-Type: application/json")
echo "$CATEGORIES" | jq -r '.[] | "\(._id) - \(.name)"' || echo "$CATEGORIES"
echo ""
read -p "Enter first category ID: " CAT_ID_1
read -p "Enter second category ID (or press Enter to skip): " CAT_ID_2
echo ""

# Build selectedServices array
if [ -z "$CAT_ID_2" ]; then
  SELECTED_SERVICES="[\"$CAT_ID_1\"]"
else
  SELECTED_SERVICES="[\"$CAT_ID_1\",\"$CAT_ID_2\"]"
fi

# Step 2: Update Business Information
echo "STEP 2: Update Business Information"
echo "--------------------------------"
echo "Executing..."
RESPONSE=$(curl -s -X PUT "$BASE_URL/provider-registration/step2" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"businessName\": \"My Services Co.\",
    \"address\": \"123 Main Street, City, PIN 123456\",
    \"yearsOfExperience\": \"5 years\",
    \"selectedServices\": $SELECTED_SERVICES
  }")

echo "$RESPONSE" | jq '.' || echo "$RESPONSE"
echo ""

# Step 3: Upload Documents
echo "STEP 3: Upload Documents"
echo "--------------------------------"
echo "Executing..."
RESPONSE=$(curl -s -X PUT "$BASE_URL/provider-registration/step3" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idProof": "https://example.com/files/id-proof.pdf",
    "businessLicense": "https://example.com/files/license.pdf",
    "taxId": "https://example.com/files/tax-id.pdf"
  }')

echo "$RESPONSE" | jq '.' || echo "$RESPONSE"
echo ""

echo "=========================================="
echo "Done!"
echo "=========================================="

