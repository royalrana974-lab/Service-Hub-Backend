#!/bin/bash

# ServiceHub - Services API curl Examples
# Base URL - Update if your backend runs on a different port
BASE_URL="http://localhost:3007"

echo "=========================================="
echo "ServiceHub Services API - curl Examples"
echo "=========================================="
echo ""

# First, let's get a category ID to use in examples
echo "Step 1: Get a category ID first..."
echo "GET $BASE_URL/categories"
echo ""
curl -X GET "$BASE_URL/categories" \
  -H "Content-Type: application/json" | jq '.[0]' || echo "Make sure you have categories seeded!"
echo ""
echo "=========================================="
echo ""

# Replace CATEGORY_ID with an actual category ID from above
CATEGORY_ID="YOUR_CATEGORY_ID_HERE"

# 1. Create a new service
echo "1. CREATE SERVICE"
echo "POST $BASE_URL/services"
echo ""
curl -X POST "$BASE_URL/services" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Deep Home Cleaning",
    "categoryId": "'"$CATEGORY_ID"'",
    "description": "Complete deep cleaning service for your entire home",
    "icon": "🧹",
    "price": 2499,
    "rating": 4.8,
    "duration": "4-6 hours",
    "reviewsCount": 235
  }'
echo ""
echo "=========================================="
echo ""

# 2. Get all services
echo "2. GET ALL SERVICES"
echo "GET $BASE_URL/services"
echo ""
curl -X GET "$BASE_URL/services" \
  -H "Content-Type: application/json"
echo ""
echo "=========================================="
echo ""

# 3. Get service by ID (replace SERVICE_ID with actual ID)
SERVICE_ID="YOUR_SERVICE_ID_HERE"
echo "3. GET SERVICE BY ID"
echo "GET $BASE_URL/services/$SERVICE_ID"
echo ""
curl -X GET "$BASE_URL/services/$SERVICE_ID" \
  -H "Content-Type: application/json"
echo ""
echo "=========================================="
echo ""

# 4. Get services by category ID
echo "4. GET SERVICES BY CATEGORY"
echo "GET $BASE_URL/services/category/$CATEGORY_ID"
echo ""
curl -X GET "$BASE_URL/services/category/$CATEGORY_ID" \
  -H "Content-Type: application/json"
echo ""
echo "=========================================="
echo ""

# 5. Update a service
echo "5. UPDATE SERVICE"
echo "PUT $BASE_URL/services/$SERVICE_ID"
echo ""
curl -X PUT "$BASE_URL/services/$SERVICE_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Deep Home Cleaning - Premium",
    "price": 2999,
    "rating": 4.9,
    "reviewsCount": 300
  }'
echo ""
echo "=========================================="
echo ""

# 6. Delete a service
echo "6. DELETE SERVICE"
echo "DELETE $BASE_URL/services/$SERVICE_ID"
echo ""
curl -X DELETE "$BASE_URL/services/$SERVICE_ID" \
  -H "Content-Type: application/json"
echo ""
echo "=========================================="
echo ""

echo "Examples completed!"
echo ""
echo "Note: Replace CATEGORY_ID and SERVICE_ID with actual IDs from your database"

