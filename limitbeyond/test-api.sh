#!/bin/bash

# Bash script to test the User Authentication API
# Make sure the Spring Boot application is running before executing this script

BASE_URL="http://localhost:8080/api/auth"

echo "========================================="
echo "Testing User Authentication API"
echo "========================================="
echo ""

# Test 1: Signup
echo "Test 1: User Signup"
SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

if echo "$SIGNUP_RESPONSE" | grep -q "userId"; then
  echo "✓ Signup successful!"
  echo "$SIGNUP_RESPONSE" | grep -o '"userId":"[^"]*"' | head -1
  echo "$SIGNUP_RESPONSE" | grep -o '"email":"[^"]*"' | head -1
else
  echo "✗ Signup failed: $SIGNUP_RESPONSE"
fi
echo ""

# Test 2: Login
echo "Test 2: User Login"
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -n "$TOKEN" ]; then
  echo "✓ Login successful!"
  echo "  Token: ${TOKEN:0:50}..."
  echo "  Token Type: $(echo "$LOGIN_RESPONSE" | grep -o '"tokenType":"[^"]*"' | cut -d'"' -f4)"
else
  echo "✗ Login failed: $LOGIN_RESPONSE"
  exit 1
fi
echo ""

# Test 3: Get Current User (with token)
echo "Test 3: Get Current User"
USER_RESPONSE=$(curl -s -X GET "$BASE_URL/me" \
  -H "Authorization: Bearer $TOKEN")

if echo "$USER_RESPONSE" | grep -q "userId"; then
  echo "✓ Get current user successful!"
  echo "$USER_RESPONSE" | grep -o '"email":"[^"]*"' | head -1
  echo "$USER_RESPONSE" | grep -o '"username":"[^"]*"' | head -1 || echo "  Username: null"
else
  echo "✗ Get current user failed: $USER_RESPONSE"
fi
echo ""

# Test 4: Update Profile
echo "Test 4: Update Profile"
UPDATE_RESPONSE=$(curl -s -X PUT "$BASE_URL/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "contact": "1234567890",
    "weight": 75.5,
    "height": 180.0
  }')

if echo "$UPDATE_RESPONSE" | grep -q "userId"; then
  echo "✓ Profile update successful!"
  echo "$UPDATE_RESPONSE" | grep -o '"username":"[^"]*"' | head -1
  echo "$UPDATE_RESPONSE" | grep -o '"contact":"[^"]*"' | head -1
  echo "$UPDATE_RESPONSE" | grep -o '"weight":[0-9.]*' | head -1
  echo "$UPDATE_RESPONSE" | grep -o '"height":[0-9.]*' | head -1
else
  echo "✗ Profile update failed: $UPDATE_RESPONSE"
fi
echo ""

# Test 5: Change Password
echo "Test 5: Change Password"
CHANGE_PASSWORD_RESPONSE=$(curl -s -X PUT "$BASE_URL/change-password" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "password123",
    "newPassword": "newpassword123"
  }')

if echo "$CHANGE_PASSWORD_RESPONSE" | grep -q "message"; then
  echo "✓ Password change successful!"
  echo "$CHANGE_PASSWORD_RESPONSE" | grep -o '"message":"[^"]*"' | head -1
else
  echo "✗ Password change failed: $CHANGE_PASSWORD_RESPONSE"
fi
echo ""

# Test 6: Login with new password
echo "Test 6: Login with New Password"
NEW_LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "newpassword123"
  }')

NEW_TOKEN=$(echo "$NEW_LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -n "$NEW_TOKEN" ]; then
  echo "✓ Login with new password successful!"
  echo "  New token received"
else
  echo "✗ Login with new password failed: $NEW_LOGIN_RESPONSE"
fi
echo ""

# Test 7: Test CORS (OPTIONS request)
echo "Test 7: Test CORS Configuration"
CORS_RESPONSE=$(curl -s -X OPTIONS "$BASE_URL/me" \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: GET" \
  -i)

if echo "$CORS_RESPONSE" | grep -q "Access-Control-Allow-Origin"; then
  echo "✓ CORS preflight successful!"
  echo "$CORS_RESPONSE" | grep -i "Access-Control-Allow-Origin"
  echo "$CORS_RESPONSE" | grep -i "Access-Control-Allow-Methods"
else
  echo "✗ CORS test failed"
fi
echo ""

# Test 8: Test invalid token
echo "Test 8: Test Invalid Token"
INVALID_RESPONSE=$(curl -s -X GET "$BASE_URL/me" \
  -H "Authorization: Bearer invalid_token_here")

if echo "$INVALID_RESPONSE" | grep -q "error\|unauthorized\|forbidden"; then
  echo "✓ Invalid token correctly rejected!"
else
  echo "✗ Should have failed with invalid token: $INVALID_RESPONSE"
fi
echo ""

# Test 9: Test duplicate email signup
echo "Test 9: Test Duplicate Email Signup"
DUPLICATE_RESPONSE=$(curl -s -X POST "$BASE_URL/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

if echo "$DUPLICATE_RESPONSE" | grep -q "already exists\|error"; then
  echo "✓ Duplicate email correctly rejected!"
else
  echo "✗ Should have failed with duplicate email: $DUPLICATE_RESPONSE"
fi
echo ""

echo "========================================="
echo "All tests completed!"
echo "========================================="
