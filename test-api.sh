#!/bin/bash

# Test script for Xplor REST API
# Make sure the server is running: npm run dev

API_URL="http://localhost:3000"

echo "🧪 Testing Xplor REST API"
echo "=========================="
echo ""

# Health check
echo "1. Health Check"
curl -s "${API_URL}/health" | jq
echo ""

# Create action
echo "2. Create Action"
ACTION_ID=$(curl -s -X POST "${API_URL}/api/actions" \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]"
  }' | jq -r '.id')
echo "Created action with ID: $ACTION_ID"
echo ""

# Get all actions
echo "3. Get All Actions"
curl -s "${API_URL}/api/actions" | jq
echo ""

# Get action by ID
echo "4. Get Action by ID: $ACTION_ID"
curl -s "${API_URL}/api/actions/${ACTION_ID}" | jq
echo ""

# Update action
echo "5. Update Action"
curl -s -X PUT "${API_URL}/api/actions/${ACTION_ID}" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "button[aria-label=\"Like\"]"
  }' | jq
echo ""

# Search actions
echo "6. Search Actions (twitter)"
curl -s "${API_URL}/api/actions/search/twitter" | jq
echo ""

# Delete action
echo "7. Delete Action"
curl -s -X DELETE "${API_URL}/api/actions/${ACTION_ID}" | jq
echo ""

echo "✅ All tests completed!"
echo "📚 View Swagger docs: ${API_URL}/api-docs"
