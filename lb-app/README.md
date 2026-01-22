# LimitBeyond Fitness App

A React Native fitness tracking application built with Expo Router.

## Features

- **Authentication**: Login and Signup with JWT token management
- **Home Dashboard**: Activity progress, stats cards, and recent workouts
- **Workout Tracking**: Multi-select exercises with set/reps/weight input (similar to Strong app)
- **Progress Tracking**: View workout history and statistics
- **Profile Management**: Update user profile information
- **Nutrition**: Placeholder for nutrition tracking (coming soon)

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Backend API running on `http://localhost:8080` (or update `config/api.ts`)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure API URL:
   - Open `config/api.ts`
   - Update `API_BASE_URL` if your backend is running on a different URL
   - For physical devices, use your computer's IP address instead of `localhost`
     - Example: `http://192.168.1.100:8080/api`

## Running the App

### Development

```bash
npm start
```

Then:
- Press `a` for Android
- Press `i` for iOS
- Press `w` for Web
- Scan QR code with Expo Go app on your phone

### For Physical Devices

If testing on a physical device:
1. Make sure your phone and computer are on the same WiFi network
2. Update `config/api.ts` with your computer's IP address
3. Make sure your backend allows connections from your network

## Project Structure

```
lb-app/
├── app/
│   ├── (auth)/          # Authentication screens
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (tabs)/          # Main app tabs
│   │   ├── index.tsx    # Home
│   │   ├── workout.tsx  # Workout tracking
│   │   ├── progress.tsx
│   │   ├── nutrition.tsx
│   │   └── profile.tsx
│   └── _layout.tsx      # Root layout with auth provider
├── components/          # Reusable components
├── config/              # Configuration files
├── contexts/            # React contexts (Auth)
├── services/            # API service layer
├── types/               # TypeScript types
└── constants/           # Theme and constants
```

## API Integration

The app integrates with the LimitBeyond backend API. Make sure your backend is running and accessible.

### API Endpoints Used

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `GET /api/exercises` - Get exercise list
- `POST /api/workouts` - Create workout
- `GET /api/workouts` - Get all workouts
- And more...

See `limitbeyond/api.md` for full API documentation.

## Theme

The app uses a dark theme with yellow/green accents matching the design:
- Background: Pure black (#000000)
- Cards: Dark gray (#1A1A1A)
- Primary Yellow: #FFD700
- Primary Green: #00FF88
- Text: White with secondary gray

## Workout Flow

1. Navigate to Workout tab
2. Enter workout name
3. Search and select exercises (multi-select)
4. For each selected exercise:
   - Add sets
   - Enter reps and weight for each set
   - Mark as completed (optional)
5. Save workout

## Troubleshooting

### API Connection Issues

- Make sure backend is running on the configured port
- For physical devices, use IP address instead of localhost
- Check firewall settings
- Verify CORS is enabled on backend

### Build Issues

- Clear cache: `npx expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## License

Private project
