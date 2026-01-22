# Physical Device Setup Guide

## Your Configuration
- **Your Computer IP**: `192.168.1.4`
- **Backend Port**: `8080`
- **API URL**: `http://192.168.1.4:8080/api`

## Steps to Connect

### 1. ✅ API Config Updated
The config file has been updated to use your IP address (`192.168.1.4`).

### 2. Check WiFi Connection
**IMPORTANT**: Your iPhone and computer must be on the **same WiFi network**!

- Make sure your iPhone is connected to the same WiFi as your computer
- Check your computer's WiFi network name
- Check your iPhone's WiFi network name
- They must match!

### 3. Check Windows Firewall
Windows Firewall might be blocking the connection. You need to allow port 8080:

**Option A: Allow through Firewall (Recommended)**
1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → Next
5. Select "TCP" and enter port `8080`
6. Select "Allow the connection"
7. Apply to all profiles
8. Name it "Spring Boot API"

**Option B: Temporarily Disable Firewall (For Testing Only)**
1. Open Windows Defender Firewall
2. Turn off firewall temporarily (just for testing)
3. **Remember to turn it back on after testing!**

### 4. Verify Backend is Running
Make sure your Spring Boot backend is running:
```bash
cd limitbeyond
./mvnw spring-boot:run
```

You should see: "Started LimitbeyondApplication"

### 5. Test Backend from Computer
Open your browser on your computer and go to:
```
http://192.168.1.4:8080/api/exercises
```

If this works, your backend is accessible on the network.

### 6. Restart Expo App
After changing the config:
1. Stop the Metro bundler (Ctrl+C)
2. Restart with `npm start`
3. Reload the app on your iPhone (shake device → Reload, or press `r` in Metro)

### 7. Check Console Logs
In the Metro bundler terminal, you should see:
```
API Base URL: http://192.168.1.4:8080/api
Platform: ios
```

## Troubleshooting

### Still Can't Connect?

1. **Test from iPhone Browser**:
   - Open Safari on your iPhone
   - Go to: `http://192.168.1.4:8080/api/exercises`
   - If this doesn't work, it's a network/firewall issue

2. **Check IP Address**:
   - Your IP might have changed
   - Run `ipconfig` again to verify
   - Update `config/api.ts` if it changed

3. **Try Different Network**:
   - Sometimes corporate/guest WiFi blocks device-to-device communication
   - Try a personal hotspot or different WiFi

4. **Check Backend CORS**:
   - Make sure your Spring Boot app allows requests from your iPhone
   - Check CORS configuration in your backend

5. **Use ngrok (Alternative)**:
   If nothing works, you can use ngrok to create a tunnel:
   ```bash
   ngrok http 8080
   ```
   Then use the ngrok URL in `config/api.ts`

## Quick Test

After setup, try signing up with:
- Email: `test@test.com`
- Password: `test123`

If it works, you're all set! 🎉
