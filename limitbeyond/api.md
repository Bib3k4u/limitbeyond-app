# LimitBeyond API Documentation

## Base URL

```
http://localhost:8080/api
```

## Authentication

All endpoints except `/api/auth/**` require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

JWT tokens expire after 5 days.

---

## User Authentication APIs

### 1. Signup

Create a new user account.

**Endpoint:** `POST /api/auth/signup`

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `201 Created`

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "username": null,
  "contact": null,
  "weight": null,
  "height": null,
  "createdDate": "2024-01-22T10:00:00",
  "updatedDate": "2024-01-22T10:00:00"
}
```

**Error Responses:**

- `400 Bad Request` - Email already exists or validation error

---

### 2. Login

Authenticate and receive JWT token.

**Endpoint:** `POST /api/auth/login`

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "user": {
    "userId": "uuid",
    "email": "user@example.com",
    "username": null,
    "contact": null,
    "weight": null,
    "height": null,
    "createdDate": "2024-01-22T10:00:00",
    "updatedDate": "2024-01-22T10:00:00"
  }
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid email or password

---

### 3. Get Current User

Get authenticated user's information.

**Endpoint:** `GET /api/auth/me`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "username": "testuser",
  "contact": "1234567890",
  "weight": 75.5,
  "height": 180.0,
  "createdDate": "2024-01-22T10:00:00",
  "updatedDate": "2024-01-22T10:00:00"
}
```

---

### 4. Update Profile

Update user profile information (username, contact, weight, height).

**Endpoint:** `PUT /api/auth/profile`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:** (All fields optional)

```json
{
  "username": "testuser",
  "contact": "1234567890",
  "weight": 75.5,
  "height": 180.0
}
```

**Response:** `200 OK`

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "username": "testuser",
  "contact": "1234567890",
  "weight": 75.5,
  "height": 180.0,
  "createdDate": "2024-01-22T10:00:00",
  "updatedDate": "2024-01-22T10:00:00"
}
```

---

### 5. Change Password

Change user password.

**Endpoint:** `PUT /api/auth/change-password`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Password changed successfully"
}
```

**Error Responses:**

- `400 Bad Request` - Current password incorrect or validation error

---

## Check-In APIs

### 1. Check In

Record a daily gym check-in.

**Endpoint:** `POST /api/checkins`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `date` (optional): Date to check in (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `201 Created`

```json
{
  "checkInId": "uuid",
  "checkInDate": "2024-01-22",
  "message": "Checked in successfully"
}
```

**Error Responses:**

- `400 Bad Request` - Already checked in for this date

---

### 2. Remove Check In

Remove a check-in for a specific date.

**Endpoint:** `DELETE /api/checkins`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `date` (optional): Date to remove check-in (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
{
  "message": "Check-in removed successfully"
}
```

---

### 3. Get Check-In Dates

Get list of dates user has checked in.

**Endpoint:** `GET /api/checkins/dates`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `startDate` (optional): Start date (ISO format: YYYY-MM-DD). Defaults to 1 month ago.
- `endDate` (optional): End date (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
["2024-01-15", "2024-01-16", "2024-01-18", "2024-01-20"]
```

---

### 4. Check-In Status

Check if user is checked in for a specific date.

**Endpoint:** `GET /api/checkins/status`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `date` (optional): Date to check (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
{
  "checkedIn": true
}
```

---

## Workout APIs

### 1. Create Workout

Create a new workout with exercises and sets.

**Endpoint:** `POST /api/workouts`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "workoutName": "Push Day",
  "workoutDate": "2024-01-22",
  "exercises": [
    {
      "exerciseId": "exercise-uuid",
      "sets": [
        {
          "setNumber": 1,
          "reps": 10,
          "weightLifted": 80.0
        },
        {
          "setNumber": 2,
          "reps": 8,
          "weightLifted": 85.0
        },
        {
          "setNumber": 3,
          "reps": 6,
          "weightLifted": 90.0
        }
      ],
      "isCompleted": true
    }
  ]
}
```

**Response:** `201 Created`

```json
{
  "workoutId": "uuid",
  "workoutName": "Push Day",
  "workoutDate": "2024-01-22",
  "userId": "user-uuid",
  "exercises": [
    {
      "exerciseId": "exercise-uuid",
      "exerciseName": "Bench Press",
      "sets": [
        {
          "workoutSetId": "uuid",
          "setNumber": 1,
          "reps": 10,
          "weightLifted": 80.0,
          "volume": 800.0
        },
        {
          "workoutSetId": "uuid",
          "setNumber": 2,
          "reps": 8,
          "weightLifted": 85.0,
          "volume": 680.0
        },
        {
          "workoutSetId": "uuid",
          "setNumber": 3,
          "reps": 6,
          "weightLifted": 90.0,
          "volume": 540.0
        }
      ],
      "totalVolume": 2020.0,
      "isCompleted": true
    }
  ],
  "isCheckIn": true
}
```

**Notes:**

- `workoutDate` is optional (defaults to today)
- Each set is stored separately for tracking individual set performance
- Volume is automatically calculated as `reps * weightLifted` for each set
- `isCheckIn` is `true` if any exercise is marked as completed

---

### 2. Update Workout

Update an existing workout.

**Endpoint:** `PUT /api/workouts/{workoutId}`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:** (Same as Create Workout)

**Response:** `200 OK`

```json
{
  "workoutId": "uuid",
  "workoutName": "Updated Push Day",
  "workoutDate": "2024-01-22",
  "userId": "user-uuid",
  "exercises": [...],
  "isCheckIn": true
}
```

**Error Responses:**

- `400 Bad Request` - Workout not found or unauthorized
- `404 Not Found` - Workout not found

---

### 3. Get All Workouts

Get all workouts for the authenticated user.

**Endpoint:** `GET /api/workouts`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
[
  {
    "workoutId": "uuid",
    "workoutName": "Push Day",
    "workoutDate": "2024-01-22",
    "userId": "user-uuid",
    "exercises": [...],
    "isCheckIn": true
  },
  {
    "workoutId": "uuid",
    "workoutName": "Pull Day",
    "workoutDate": "2024-01-20",
    "userId": "user-uuid",
    "exercises": [...],
    "isCheckIn": true
  }
]
```

---

### 4. Get Workout by ID

Get a specific workout by ID.

**Endpoint:** `GET /api/workouts/{workoutId}`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
{
  "workoutId": "uuid",
  "workoutName": "Push Day",
  "workoutDate": "2024-01-22",
  "userId": "user-uuid",
  "exercises": [...],
  "isCheckIn": true
}
```

**Error Responses:**

- `404 Not Found` - Workout not found or unauthorized

---

### 5. Delete Workout

Delete a workout.

**Endpoint:** `DELETE /api/workouts/{workoutId}`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
{
  "message": "Workout deleted successfully"
}
```

**Error Responses:**

- `400 Bad Request` - Workout not found or unauthorized

---

### 6. Copy Workout

Copy an existing workout to create a new one. Useful for repeating previous workouts (e.g., yesterday's workout). Returns a `WorkoutRequestDTO` that can be edited and then saved using the create workout endpoint.

**Endpoint:** `POST /api/workouts/{workoutId}/copy`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `date` (optional): Date for the copied workout (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
{
  "workoutName": "Push Day (Copy)",
  "workoutDate": "2024-01-23",
  "exercises": [
    {
      "exerciseId": "exercise-uuid",
      "sets": [
        {
          "setNumber": 1,
          "reps": 10,
          "weightLifted": 80.0
        },
        {
          "setNumber": 2,
          "reps": 8,
          "weightLifted": 85.0
        },
        {
          "setNumber": 3,
          "reps": 6,
          "weightLifted": 90.0
        }
      ],
      "isCompleted": false
    }
  ]
}
```

**Notes:**

- The workout name is automatically appended with " (Copy)"
- All exercises and sets are copied with the same weights and reps
- `isCompleted` is set to `false` for all exercises in the copy
- You can edit the returned DTO (change name, date, modify sets, etc.) and then POST it to `/api/workouts` to create the new workout

**Example Workflow:**

1. Copy yesterday's workout: `POST /api/workouts/{yesterdayWorkoutId}/copy?date=2024-01-23`
2. Edit the returned DTO (modify sets, weights, etc.)
3. Save the new workout: `POST /api/workouts` with the edited DTO

**Error Responses:**

- `400 Bad Request` - Workout not found or unauthorized

---

### 7. Get Exercise History

Get historical data for a specific exercise (for graphing).

**Endpoint:** `GET /api/workouts/exercises/{exerciseId}/history`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `startDate` (optional): Start date (ISO format: YYYY-MM-DD). Defaults to 3 months ago.
- `endDate` (optional): End date (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
[
  {
    "date": "2024-01-15",
    "workoutName": "Push Day",
    "sets": [
      {
        "workoutSetId": "uuid",
        "setNumber": 1,
        "reps": 10,
        "weightLifted": 75.0,
        "volume": 750.0
      },
      {
        "workoutSetId": "uuid",
        "setNumber": 2,
        "reps": 8,
        "weightLifted": 80.0,
        "volume": 640.0
      }
    ],
    "totalVolume": 1390.0
  },
  {
    "date": "2024-01-22",
    "workoutName": "Push Day",
    "sets": [
      {
        "workoutSetId": "uuid",
        "setNumber": 1,
        "reps": 10,
        "weightLifted": 80.0,
        "volume": 800.0
      },
      {
        "workoutSetId": "uuid",
        "setNumber": 2,
        "reps": 8,
        "weightLifted": 85.0,
        "volume": 680.0
      }
    ],
    "totalVolume": 1480.0
  }
]
```

**Use Cases:**

- Plot weight progression over time
- Track volume changes
- Compare set performance across workouts

---

## Volume APIs

### 1. Get Volume by Exercise and Date Range

Get volume grouped by date for a specific exercise.

**Endpoint:** `GET /api/volume/by-exercise`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `exerciseId` (required): Exercise ID
- `startDate` (optional): Start date (ISO format: YYYY-MM-DD). Defaults to 3 months ago.
- `endDate` (optional): End date (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
{
  "2024-01-15": 1390.0,
  "2024-01-22": 1480.0,
  "2024-01-29": 1520.0
}
```

---

### 2. Get Total Volume by Exercise

Get total volume for an exercise within a date range.

**Endpoint:** `GET /api/volume/total-by-exercise`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `exerciseId` (required): Exercise ID
- `startDate` (optional): Start date (ISO format: YYYY-MM-DD). Defaults to 3 months ago.
- `endDate` (optional): End date (ISO format: YYYY-MM-DD). Defaults to today.

**Response:** `200 OK`

```json
{
  "totalVolume": 4390.0
}
```

---

## Exercise APIs

### 1. Get Exercises

Get list of exercises with filtering options.

**Endpoint:** `GET /api/exercises`

**Query Parameters:**

- `name` (optional): Filter by exercise name
- `category` (optional): Filter by category
- `muscleGroup` (optional): Filter by muscle group
- `page` (optional): Page number (default: 0)
- `size` (optional): Page size (default: 20)

**Response:** `200 OK`

```json
{
  "content": [
    {
      "exerciseId": "uuid",
      "name": "Bench Press",
      "description": "...",
      "category": "Barbell",
      "muscleGroup": "Chest"
    }
  ],
  "totalElements": 100,
  "totalPages": 5,
  "number": 0,
  "size": 20
}
```

---

### 2. Create Exercise

Create a new exercise (Admin only - if implemented).

**Endpoint:** `POST /api/exercises`

**Query Parameters:**

- `name` (required): Exercise name
- `description` (optional): Exercise description
- `primaryMuscleGroupId` (required): Primary muscle group ID
- `secondaryMuscleGroupId` (optional): Secondary muscle group ID
- `categoryId` (required): Category ID

**Response:** `200 OK`

```json
{
  "exerciseId": "uuid",
  "name": "Bench Press",
  "description": "...",
  "category": "Barbell",
  "muscleGroup": "Chest"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "message": "Error description"
}
```

**Common HTTP Status Codes:**

- `200 OK` - Success
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input or business logic error
- `401 Unauthorized` - Invalid or missing authentication token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## CORS Configuration

The API is configured to allow requests from any origin:

- **Allowed Origins**: `*` (all origins)
- **Allowed Methods**: GET, POST, PUT, DELETE, OPTIONS, PATCH
- **Allowed Headers**: `*` (all headers)
- **Exposed Headers**: Authorization

---

## Performance Optimizations

The API includes several performance optimizations:

1. **Batch Inserts**: Workout sets are saved in batches to reduce database round trips
2. **Lazy Loading**: Entity relationships use lazy loading to minimize data transfer
3. **Efficient Queries**: Custom queries are optimized to fetch only required data
4. **Connection Pooling**: Database connections are pooled for better performance

**Expected Performance:**

- Create workout: < 2 seconds (previously 1min 17sec)
- Get all workouts: < 500ms
- Get exercise history: < 1 second

---

## Data Models

### Workout Structure

```
Workout
├── workoutId
├── workoutName
├── workoutDate
├── userId
└── exercises[]
    └── WorkoutExercise
        ├── exerciseId
        ├── exerciseName
        ├── isCompleted
        └── sets[]
            └── WorkoutSet
                ├── setNumber
                ├── reps
                ├── weightLifted
                └── volume (calculated)
```

### Set Tracking

Each set is stored as a separate row in the database, allowing:

- Individual set performance tracking
- Historical comparison of set weights/reps
- Volume calculation per set
- Better data granularity for graphs and analytics

---

## Best Practices

1. **Authentication**: Always include JWT token in Authorization header for protected endpoints
2. **Date Formats**: Use ISO 8601 format (YYYY-MM-DD) for dates
3. **Error Handling**: Check HTTP status codes and error messages
4. **Pagination**: Use pagination for large datasets (exercises list)
5. **Batch Operations**: When creating workouts with many sets, the API automatically batches inserts

---

## Example Workflow

1. **Signup/Login**

   ```bash
   POST /api/auth/signup
   POST /api/auth/login
   # Save token for subsequent requests
   ```

2. **Update Profile**

   ```bash
   PUT /api/auth/profile
   # Add weight, height, contact info
   ```

3. **Check In**

   ```bash
   POST /api/checkins
   # Mark gym attendance
   ```

4. **Create Workout**

   ```bash
   POST /api/workouts
   # Add exercises with sets
   ```

5. **Copy Workout**

   ```bash
   # Copy yesterday's workout
   POST /api/workouts/{workoutId}/copy?date=2024-01-23
   # Returns WorkoutRequestDTO that can be edited
   # Then save it:
   POST /api/workouts
   # With the edited DTO
   ```

6. **View History**

   ```bash
   GET /api/workouts/exercises/{exerciseId}/history
   # Get data for graphs
   ```

7. **View Check-In Calendar**
   ```bash
   GET /api/checkins/dates?startDate=2024-01-01&endDate=2024-01-31
   # Get all check-in dates for calendar
   ```

---

## Support

For issues or questions, please refer to the application logs or contact the development team.
