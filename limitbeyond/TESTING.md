# User Authentication API Testing Guide

This document provides instructions for testing the User Authentication API endpoints.

## Prerequisites

1. **Start the Spring Boot Application**
   ```bash
   # Using Maven wrapper
   ./mvnw.cmd spring-boot:run
   
   # Or using Maven directly
   mvn spring-boot:run
   ```

2. **Verify the application is running**
   - The application should start on `http://localhost:8080`
   - Check the console for "Started LimitbeyondApplication" message

## API Endpoints

### 1. Signup
- **Endpoint**: `POST /api/auth/signup`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**: 201 Created with user details

### 2. Login
- **Endpoint**: `POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**: 200 OK with JWT token and user details
- **Token Expiration**: 5 days (432000000 milliseconds)

### 3. Get Current User
- **Endpoint**: `GET /api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: 200 OK with current user details

### 4. Update Profile
- **Endpoint**: `PUT /api/auth/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body** (all fields optional):
  ```json
  {
    "username": "testuser",
    "contact": "1234567890",
    "weight": 75.5,
    "height": 180.0
  }
  ```
- **Response**: 200 OK with updated user details

### 5. Change Password
- **Endpoint**: `PUT /api/auth/change-password`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "currentPassword": "password123",
    "newPassword": "newpassword123"
  }
  ```
- **Response**: 200 OK with success message

## Testing Scripts

Three test scripts are provided for different platforms:

### 1. PowerShell Script (Windows)
```powershell
.\test-api.ps1
```

### 2. Bash Script (Linux/Mac)
```bash
chmod +x test-api.sh
./test-api.sh
```

### 3. Python Script (Cross-platform)
```bash
python test-api.py
```

**Note**: Make sure you have the `requests` library installed for Python:
```bash
pip install requests
```

## Manual Testing with cURL

### 1. Signup
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 2. Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

Save the token from the response for subsequent requests.

### 3. Get Current User
```bash
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer <your-token-here>"
```

### 4. Update Profile
```bash
curl -X PUT http://localhost:8080/api/auth/profile \
  -H "Authorization: Bearer <your-token-here>" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","contact":"1234567890","weight":75.5,"height":180.0}'
```

### 5. Change Password
```bash
curl -X PUT http://localhost:8080/api/auth/change-password \
  -H "Authorization: Bearer <your-token-here>" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"password123","newPassword":"newpassword123"}'
```

## CORS Configuration

The API is configured to allow requests from any origin:
- **Allowed Origins**: `*` (all origins)
- **Allowed Methods**: GET, POST, PUT, DELETE, OPTIONS, PATCH
- **Allowed Headers**: `*` (all headers)
- **Exposed Headers**: Authorization

## Security Features

1. **JWT Authentication**: All protected endpoints require a valid JWT token
2. **Password Encryption**: Passwords are hashed using BCrypt
3. **Token Expiration**: JWT tokens expire after 5 days
4. **Email Validation**: Email format is validated during signup/login
5. **Password Requirements**: Minimum 6 characters for passwords

## Error Responses

All endpoints return appropriate HTTP status codes:
- **200 OK**: Success
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid input or business logic error
- **401 Unauthorized**: Invalid or missing authentication token
- **404 Not Found**: Resource not found

Error responses include a message field:
```json
{
  "message": "Error description"
}
```

## Test Scenarios Covered

The test scripts verify:
1. ✓ User signup with email and password
2. ✓ User login with email and password
3. ✓ Get current user information
4. ✓ Update user profile (username, contact, weight, height)
5. ✓ Change password
6. ✓ Login with new password
7. ✓ CORS configuration
8. ✓ Invalid token rejection
9. ✓ Duplicate email rejection

## Notes

- The test scripts use `test@example.com` as the test email. If you run the tests multiple times, you may need to delete the user from the database or use a different email.
- JWT tokens are valid for 5 days. After expiration, users need to login again.
- All profile fields (username, contact, weight, height) are optional and can be updated after login.
