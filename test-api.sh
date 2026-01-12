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

# Generate actions from website
echo "2. Generate Actions from Website (AI)"
curl -s -X POST "${API_URL}/api/actions/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://instagram.com"
  }' | jq
echo ""

# Create action
echo "3. Create Action"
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
echo "4. Get All Actions"
curl -s "${API_URL}/api/actions" | jq
echo ""

# Get action by ID
echo "5. Get Action by ID: $ACTION_ID"
curl -s "${API_URL}/api/actions/${ACTION_ID}" | jq
echo ""

# Update action
echo "6. Update Action"
curl -s -X PUT "${API_URL}/api/actions/${ACTION_ID}" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "button[aria-label=\"Like\"]"
  }' | jq
echo ""

# Search actions
echo "7. Search Actions (twitter)"
curl -s "${API_URL}/api/actions/search/twitter" | jq
echo ""

# Get actions by website
echo "8. Get Actions by Website"
ENCODED_URL=$(echo "https://twitter.com" | jq -sRr @uri)
curl -s "${API_URL}/api/actions/website/${ENCODED_URL}" | jq
echo ""

# Delete action
echo "9. Delete Action"
curl -s -X DELETE "${API_URL}/api/actions/${ACTION_ID}" | jq
echo ""

echo "✅ All tests completed!"
echo ""
echo "📚 Interactive docs: ${API_URL}/api-docs"
echo "🔍 To find action data: POST ${API_URL}/api/actions/find-data"
echo "Note: /find-data discovers action paths & selectors, does not execute actions"
