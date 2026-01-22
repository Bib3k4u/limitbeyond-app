# PowerShell script to test the User Authentication API
# Make sure the Spring Boot application is running before executing this script

$baseUrl = "http://localhost:8080/api/auth"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Testing User Authentication API" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Signup
Write-Host "Test 1: User Signup" -ForegroundColor Yellow
$signupBody = @{
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $signupResponse = Invoke-RestMethod -Uri "$baseUrl/signup" -Method Post -Body $signupBody -ContentType "application/json"
    Write-Host "✓ Signup successful!" -ForegroundColor Green
    Write-Host "  User ID: $($signupResponse.userId)" -ForegroundColor Gray
    Write-Host "  Email: $($signupResponse.email)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Signup failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 2: Login
Write-Host "Test 2: User Login" -ForegroundColor Yellow
$loginBody = @{
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

$token = $null
try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.token
    Write-Host "✓ Login successful!" -ForegroundColor Green
    Write-Host "  Token: $($token.Substring(0, [Math]::Min(50, $token.Length)))..." -ForegroundColor Gray
    Write-Host "  Token Type: $($loginResponse.tokenType)" -ForegroundColor Gray
    Write-Host "  User Email: $($loginResponse.user.email)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    Write-Host ""
    exit
}

# Test 3: Get Current User (with token)
Write-Host "Test 3: Get Current User" -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
}

try {
    $userResponse = Invoke-RestMethod -Uri "$baseUrl/me" -Method Get -Headers $headers
    Write-Host "✓ Get current user successful!" -ForegroundColor Green
    Write-Host "  User ID: $($userResponse.userId)" -ForegroundColor Gray
    Write-Host "  Email: $($userResponse.email)" -ForegroundColor Gray
    Write-Host "  Username: $($userResponse.username)" -ForegroundColor Gray
    Write-Host "  Contact: $($userResponse.contact)" -ForegroundColor Gray
    Write-Host "  Weight: $($userResponse.weight)" -ForegroundColor Gray
    Write-Host "  Height: $($userResponse.height)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Get current user failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 4: Update Profile
Write-Host "Test 4: Update Profile" -ForegroundColor Yellow
$updateBody = @{
    username = "testuser"
    contact = "1234567890"
    weight = 75.5
    height = 180.0
} | ConvertTo-Json

try {
    $updateResponse = Invoke-RestMethod -Uri "$baseUrl/profile" -Method Put -Body $updateBody -ContentType "application/json" -Headers $headers
    Write-Host "✓ Profile update successful!" -ForegroundColor Green
    Write-Host "  Username: $($updateResponse.username)" -ForegroundColor Gray
    Write-Host "  Contact: $($updateResponse.contact)" -ForegroundColor Gray
    Write-Host "  Weight: $($updateResponse.weight)" -ForegroundColor Gray
    Write-Host "  Height: $($updateResponse.height)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Profile update failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 5: Change Password
Write-Host "Test 5: Change Password" -ForegroundColor Yellow
$changePasswordBody = @{
    currentPassword = "password123"
    newPassword = "newpassword123"
} | ConvertTo-Json

try {
    $changePasswordResponse = Invoke-RestMethod -Uri "$baseUrl/change-password" -Method Put -Body $changePasswordBody -ContentType "application/json" -Headers $headers
    Write-Host "✓ Password change successful!" -ForegroundColor Green
    Write-Host "  Message: $($changePasswordResponse.message)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Password change failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 6: Login with new password
Write-Host "Test 6: Login with New Password" -ForegroundColor Yellow
$newLoginBody = @{
    email = "test@example.com"
    password = "newpassword123"
} | ConvertTo-Json

try {
    $newLoginResponse = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $newLoginBody -ContentType "application/json"
    Write-Host "✓ Login with new password successful!" -ForegroundColor Green
    Write-Host "  Token received: $($newLoginResponse.token -ne $null)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Login with new password failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 7: Test CORS (OPTIONS request)
Write-Host "Test 7: Test CORS Configuration" -ForegroundColor Yellow
try {
    $corsResponse = Invoke-WebRequest -Uri "$baseUrl/me" -Method Options -Headers @{"Origin" = "http://localhost:3000"} -UseBasicParsing
    Write-Host "✓ CORS preflight successful!" -ForegroundColor Green
    Write-Host "  Access-Control-Allow-Origin: $($corsResponse.Headers['Access-Control-Allow-Origin'])" -ForegroundColor Gray
    Write-Host "  Access-Control-Allow-Methods: $($corsResponse.Headers['Access-Control-Allow-Methods'])" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ CORS test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 8: Test invalid token
Write-Host "Test 8: Test Invalid Token" -ForegroundColor Yellow
$invalidHeaders = @{
    "Authorization" = "Bearer invalid_token_here"
}

try {
    $invalidResponse = Invoke-RestMethod -Uri "$baseUrl/me" -Method Get -Headers $invalidHeaders
    Write-Host "✗ Should have failed with invalid token!" -ForegroundColor Red
    Write-Host ""
} catch {
    Write-Host "✓ Invalid token correctly rejected!" -ForegroundColor Green
    Write-Host ""
}

# Test 9: Test duplicate email signup
Write-Host "Test 9: Test Duplicate Email Signup" -ForegroundColor Yellow
try {
    $duplicateResponse = Invoke-RestMethod -Uri "$baseUrl/signup" -Method Post -Body $signupBody -ContentType "application/json"
    Write-Host "✗ Should have failed with duplicate email!" -ForegroundColor Red
    Write-Host ""
} catch {
    Write-Host "✓ Duplicate email correctly rejected!" -ForegroundColor Green
    Write-Host ""
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "All tests completed!" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
