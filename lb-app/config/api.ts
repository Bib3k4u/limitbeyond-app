// API Configuration
import { Platform } from 'react-native';

// IMPORTANT: For physical devices, you MUST use your computer's IP address, not localhost!
// Your computer's IP: 192.168.1.4 (found via ipconfig)

// Configuration options:
const DEV_API_PORT = '8080';

// Set this to your computer's IP address for physical devices
// For iOS Simulator: leave as 'localhost'
// For Android Emulator: use '10.0.2.2'
// For Physical Devices: use your computer's IP (e.g., '192.168.1.4')
const PHYSICAL_DEVICE_IP = '172.20.10.3'; // Your computer's IP address

// Auto-detect platform for development
const getApiBaseUrl = () => {
  // Check if we're in development mode
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : true;
  
  if (isDev) {
    // For Android emulator, use 10.0.2.2 instead of localhost
    if (Platform.OS === 'android') {
      return `http://10.0.2.2:${DEV_API_PORT}/api`;
    }
    // For iOS simulator, localhost works
    if (Platform.OS === 'ios') {
      // Check if running on physical device (no reliable way to detect, so we'll use IP for safety)
      // For iOS simulator, you can change this back to localhost if needed
      return `http://${PHYSICAL_DEVICE_IP}:${DEV_API_PORT}/api`;
    }
    // For web, localhost works
    return `http://localhost:${DEV_API_PORT}/api`;
  }
  // Production URL
  return 'https://your-production-api.com/api';
};

export const API_BASE_URL = getApiBaseUrl();

// Log the API URL being used (only in development)
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  console.log('API Base URL:', API_BASE_URL);
  console.log('Platform:', Platform.OS);
  console.log('Make sure your backend is running and accessible at this URL!');
}

// If you want to override and use a specific URL, uncomment this:
// export const API_BASE_URL = 'http://192.168.1.4:8080/api';
