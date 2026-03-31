# Burnout Detector Backend - Node.js API Server

Industrial-grade REST API for the burnout detection system built with Express.js and MongoDB.

## Overview

The backend provides:
- **User Authentication** - JWT-based signup/login with secure password hashing
- **Activity Logging** - MongoDB collection for OS-level monitoring data
- **Burnout Scoring** - Data models for storing calculated burnout scores
- **Alert Management** - Alert generation and tracking
- **Analytics** - Trend analysis and forecasting storage
- **Security** - Rate limiting, input validation, CORS protection

## Architecture

```
backend/
├── server/
│   ├── config/           # Configuration (database, JWT)
│   ├── models/           # Mongoose schemas
│   ├── middleware/       # Authentication, validation, errors
│   ├── api/
│   │   └── auth/        # Authentication endpoints
│   └── index.js         # Express app entry point
├── package.json
├── .env.example
└── README.md
```

## Installation

### Prerequisites
- Node.js 18+
- MongoDB 5+
- npm or yarn

### Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Create `.env` file from template:
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB URI and JWT secret:
```env
MONGODB_URI=mongodb://localhost:27017/burnout_db
JWT_SECRET=your_very_long_and_secure_secret_key
```

4. Start MongoDB (if local):
```bash
mongod
```

5. Start the server:
```bash
npm run dev  # Development with auto-reload
npm start   # Production
```

Server will run on `http://localhost:3001`

## API Endpoints

### Authentication

#### Signup
```
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe",
  "department": "Engineering"
}

Response: 201 Created
{
  "message": "User created successfully",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response: 200 OK
{
  "message": "Login successful",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Logout
```
POST /api/auth/logout
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Logged out successfully"
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>

Response: 200 OK
{
  "user": {
    "id": "...",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "employee",
    "department": "Engineering",
    "lastLogin": "2024-01-15T10:30:00Z",
    "createdAt": "2024-01-10T08:00:00Z"
  }
}
```

#### Refresh Token
```
POST /api/auth/refresh
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Token refreshed",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

Tokens are also stored in HTTP-only cookies for browser requests.

## Models

### User
- `email` - Unique email address
- `passwordHash` - Bcrypt hashed password (never returned)
- `fullName` - User's full name
- `role` - 'employee', 'manager', or 'admin'
- `department` - Optional department
- `emailVerified` - Email verification status
- `lastLogin` - Last login timestamp
- `loginAttempts` - Failed login counter
- `lockUntil` - Account lock timestamp (after 5 failed attempts)

### ActivityLog
- `userId` - Reference to User
- `timestamp` - When activity was recorded
- `keyboardEvents` - Number of keyboard inputs
- `mouseEvents` - Number of mouse movements
- `activeWindow` - Currently active application
- `cpuUsage` - CPU utilization percentage (0-100)
- `memoryUsage` - Memory utilization percentage (0-100)
- `isBreakTime` - Whether user is on break
- `breakDuration` - Break length in minutes
- `activityIntensity` - Intensity score (0-10)

### BurnoutScore
- `userId` - Reference to User
- `timestamp` - When score was calculated
- `workHoursScore` - Work hours factor (0-10)
- `stressLevelScore` - Stress factor (0-10)
- `sleepQualityScore` - Sleep factor (0-10, inverted)
- `breakFrequencyScore` - Breaks factor (0-10)
- `focusScore` - Focus factor (0-100)
- `overallBurnoutScore` - Final score (0-100)
- `riskLevel` - 'low', 'moderate', 'high', or 'critical'
- `calculation` - Metadata about calculation

### Alert
- `userId` - Reference to User
- `riskLevel` - 'high' or 'critical'
- `message` - Alert message
- `factorContributing` - Primary contributing factor
- `secondaryFactors` - Additional factors
- `recommendedAction` - Suggested action
- `severity` - Severity level (1-3)
- `acknowledged` - Whether alert was seen
- `escalated` - Whether escalated to manager

### AnalyticsResult
- `userId` - Reference to User
- `timestamp` - When analysis was done
- `trend7Day` - 7-day trend data
- `trend30Day` - 30-day trend data
- `forecast30Day` - 30-day prediction
- `activityPatterns` - Work pattern analysis
- `weeklyMetrics` - Day-by-day breakdown
- `topFactors` - Most contributing factors

## Database Indexes

The following indexes are created automatically for performance:

**Users:**
- `email` (unique)
- `role`
- `createdAt` (descending)

**Activity Logs:**
- `userId, timestamp` (compound)
- `userId, isBreakTime` (compound)
- `timestamp` (TTL: 90 days)

**Burnout Scores:**
- `userId, timestamp` (compound)
- `userId, riskLevel` (compound)

**Alerts:**
- `userId, riskLevel` (compound)
- `userId, createdAt` (compound)
- `acknowledged, createdAt` (TTL for old alerts)

**Analytics Results:**
- `userId, timestamp` (compound)
- `timestamp` (TTL: 1 year)

## Security Features

- **Password Hashing** - bcrypt with 10 salt rounds
- **JWT Tokens** - Signed, expiring in 7 days
- **HTTP-Only Cookies** - Tokens stored securely
- **CORS Protection** - Restricted to configured origins
- **Rate Limiting** - 100 requests per 15-minute window
- **Input Validation** - All inputs validated with express-validator
- **Account Lockout** - 5 failed login attempts lock account for 30 minutes
- **Helmet.js** - Security headers configured
- **Error Handling** - Detailed errors in development, minimal in production

## Error Handling

API uses standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad request / validation error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `429` - Too many requests
- `500` - Internal server error

Error response format:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": []
}
```

## Development

### Running Tests
```bash
npm test
```

### Code Quality
```bash
npm run lint
```

### Database

Connect to MongoDB shell:
```bash
mongo mongodb://localhost:27017/burnout_db
```

View collections:
```javascript
db.users.find()
db.activity_logs.find()
db.burnout_scores.find()
db.alerts.find()
db.analytics_results.find()
```

## Deployment

### Docker

Build image:
```bash
docker build -t burnout-backend .
```

Run container:
```bash
docker run -p 3001:3001 \
  -e MONGODB_URI=mongodb://mongo:27017/burnout_db \
  -e JWT_SECRET=your_secret \
  burnout-backend
```

### Environment Variables

Always set in production:
- `NODE_ENV=production`
- `JWT_SECRET` - Long, random, unique key
- `MONGODB_URI` - Production MongoDB connection string
- `CORS_ORIGIN` - Allowed frontend URLs

## Monitoring

Health check endpoint:
```bash
curl http://localhost:3001/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

## Troubleshooting

**MongoDB Connection Failed**
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in .env
- Verify network connectivity

**JWT Token Invalid**
- Ensure JWT_SECRET is consistent across restarts
- Check token expiration (7 days by default)
- Verify Authorization header format: `Bearer <token>`

**Rate Limit Exceeded**
- Wait 15 minutes or change RATE_LIMIT_WINDOW
- Increase RATE_LIMIT_MAX_REQUESTS if needed

## Next Steps

1. Implement Python ML service (burnout scoring)
2. Create burnout score endpoints
3. Add activity logging endpoints
4. Build alert generation
5. Connect frontend to API

## Support

For issues or questions, check the main project documentation or open an issue.
