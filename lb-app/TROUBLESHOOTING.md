# Troubleshooting Guide

## Network Request Failed Error

If you're getting "Network request failed" or "Cannot connect to server" errors, follow these steps:

### 1. Check if Backend is Running

Make sure your Spring Boot backend is running:
```bash
cd limitbeyond
./mvnw spring-boot:run
# or
mvn spring-boot:run
```

The backend should be accessible at `http://localhost:8080`

### 2. Configure API URL Based on Your Platform

Edit `config/api.ts` and set the correct URL:

#### For iOS Simulator:
```typescript
const DEV_API_HOST = 'localhost';
```
This should work automatically.

#### For Android Emulator:
The code auto-detects Android and uses `10.0.2.2`, but if it doesn't work, manually set:
```typescript
export const API_BASE_URL = 'http://10.0.2.2:8080/api';
```

#### For Physical Device (iPhone/Android):
1. Find your computer's IP address:
   - **Windows**: Open Command Prompt and run `ipconfig` - look for "IPv4 Address"
   - **Mac/Linux**: Run `ifconfig` or `ip addr` - look for inet address
   - Example: `192.168.1.100`

2. Update `config/api.ts`:
```typescript
export const API_BASE_URL = 'http://192.168.1.100:8080/api';
```

3. Make sure your phone and computer are on the **same WiFi network**

4. Make sure your backend allows connections from your network (check firewall)

### 3. Test Backend Connection

Test if your backend is accessible:

**From browser:**
- Open `http://localhost:8080/api/exercises` (or your API endpoint)
- You should see a response (might be an error, but that's OK - it means server is reachable)

**From terminal:**
```bash
curl http://localhost:8080/api/exercises
```

### 4. Check CORS Configuration

Make sure your Spring Boot backend has CORS enabled. Check `limitbeyond/src/main/java/.../config/CorsConfig.java` or similar.

### 5. Common Issues

#### Issue: "Network request failed" on Android Emulator
**Solution**: Use `10.0.2.2` instead of `localhost` (already handled automatically)

#### Issue: "Network request failed" on Physical Device
**Solution**: 
1. Use your computer's IP address (not localhost)
2. Make sure phone and computer are on same WiFi
3. Check Windows Firewall - allow port 8080

#### Issue: Backend not accessible
**Solution**:
1. Check if backend is running: `http://localhost:8080`
2. Check if port 8080 is not blocked
3. Try accessing from browser first

### 6. Debug Steps

1. Check the console logs - you should see:
   ```
   API Base URL: http://...
   Platform: ios/android
   ```

2. Try accessing the API directly:
   ```bash
   # Test signup endpoint
   curl -X POST http://localhost:8080/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test123"}'
   ```

3. Check Metro bundler logs for any errors

### 7. Quick Fix for Testing

If you just want to test quickly, you can temporarily hardcode the URL in `config/api.ts`:

```typescript
// For Android emulator
export const API_BASE_URL = 'http://10.0.2.2:8080/api';

// For iOS simulator  
export const API_BASE_URL = 'http://localhost:8080/api';

// For physical device (replace with your IP)
export const API_BASE_URL = 'http://192.168.1.XXX:8080/api';
```

Then restart the Expo app (press `r` in Metro bundler or restart).

### Still Having Issues?

1. Make sure backend is running and accessible
2. Check the exact error message in the app
3. Verify the API URL in console logs
4. Test the backend endpoint directly in browser/Postman
5. Check firewall/antivirus settings
