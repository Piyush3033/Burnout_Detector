# Burnout Detector - Deployment & Running Guide

## Project Overview

This is a complete **Industrial-Grade Burnout Detection System** with:
- Next.js 16 frontend with authentication
- Node.js/Express backend API with JWT
- Python ML service with scikit-learn algorithms
- MongoDB database with optimized indexing
- Real-time monitoring and 30-day forecasting
- Multi-user admin/manager/employee roles

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Web Browser / Desktop App                    │
│  (Next.js 16 Frontend - Port 3000)                              │
└────────────────────┬────────────────────────────────────────────┘
                     │ HTTP(S)
        ┌────────────┴────────────┐
        │                         │
    ┌───▼──────────┐      ┌──────▼────┐
    │ Backend API  │      │   ML      │
    │ Node.js 18   │      │  Service  │
    │ Port 3001    │      │  Python   │
    └───┬──────────┘      │  Port 3002│
        │                 └──────┬────┘
        └─────────────┬──────────┘
                      │
              ┌───────▼────────┐
              │    MongoDB     │
              │   Collections: │
              │   - users      │
              │   - scores     │
              │   - alerts     │
              │   - analytics  │
              └────────────────┘
```

---

## Prerequisites

### Required Software
- Node.js 18+ with npm/pnpm
- Python 3.8+
- MongoDB 5+ (local or remote)
- Git

### Recommended
- Docker & Docker Compose
- VSCode with ES Lint & Python extensions
- Postman (for API testing)

---

## Quick Start (Development)

### 1. Setup MongoDB

**Local MongoDB:**
```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Linux (Ubuntu)
sudo systemctl start mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

Verify connection:
```bash
mongosh mongodb://localhost:27017
```

### 2. Setup Backend (Node.js API)

```bash
cd backend
cp .env.example .env

# Edit .env with your MongoDB URI
nano .env

npm install
npm run dev
# API running on http://localhost:3001
```

Test backend:
```bash
# Health check
curl http://localhost:3001/health

# Test signup
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "fullName": "Test User",
    "department": "Engineering"
  }'
```

### 3. Setup ML Service (Python)

```bash
cd ml-service

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env
cp .env.example .env

# Run service
python3 -m uvicorn app.main:app --reload --port 3002
# ML Service running on http://localhost:3002
```

Test ML service:
```bash
curl http://localhost:3002/health
```

### 4. Setup Frontend (Next.js)

```bash
# From project root
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local

# Run development server
npm run dev
# Frontend running on http://localhost:3000
```

---

## Testing Credentials

### Default Admin Account
```
Email: admin@burnout-detector.com
Password: AdminPass123!
Role: admin
```

### Sample Employee
```
Email: employee@burnout-detector.com
Password: EmployeePass123!
Role: employee
```

### Sample Manager
```
Email: manager@burnout-detector.com
Password: ManagerPass123!
Role: manager
```

---

## Core Features

### Authentication
- Secure signup with password strength validation
- JWT token-based authentication (7-day expiry)
- HTTP-only cookie storage
- Account lockout after 5 failed attempts
- Role-based access control (RBAC)

### Burnout Scoring
- **5-Factor Algorithm**: Work Hours (20%) + Stress (25%) + Sleep (25%) + Breaks (15%) + Focus (15%)
- Real-time score calculation
- Risk classification: Low (0-25), Moderate (26-50), High (51-75), Critical (76-100)
- Personalized recommendations

### Monitoring & Alerts
- Activity tracking (keyboard, mouse, CPU, memory)
- Automatic alert generation for high/critical risk
- Manager escalation system
- 90-day activity retention
- Peak stress time identification

### Analytics & Forecasting
- 7-day and 30-day trend analysis
- Linear regression-based 30-day forecast
- Contributing factor analysis
- Intervention day prediction
- Weekly breakdown by day of week
- 1-year analytics retention

### Admin Dashboard
- User management
- System activity monitoring
- Alert oversight
- Algorithm weight configuration
- Threshold adjustment
- Risk level management

---

## API Endpoints

### Authentication (Live)
```
POST /api/auth/signup           # Create account
POST /api/auth/login            # Login
POST /api/auth/logout           # Logout
GET  /api/auth/me               # Current user
POST /api/auth/refresh          # Refresh token
```

### Scores (Coming Soon)
```
POST /api/scores                # Submit activity
GET  /api/scores/{userId}       # Get latest score
GET  /api/scores/{userId}/trend # 30-day trend
```

### Alerts (Coming Soon)
```
GET  /api/alerts/{userId}       # Get user alerts
POST /api/alerts/{id}/acknowledge # Mark as read
```

### Analytics (Coming Soon)
```
GET /api/analytics/{userId}/trend
GET /api/analytics/{userId}/forecast
```

---

## Database Collections

### users
```javascript
{
  email: String (unique),
  passwordHash: String (bcrypt),
  fullName: String,
  role: String (employee/manager/admin),
  department: String,
  lastLogin: Date,
  loginAttempts: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### activity_logs (TTL: 90 days)
```javascript
{
  userId: ObjectId,
  timestamp: Date,
  keyboardEvents: Number,
  mouseEvents: Number,
  cpuUsage: Number (0-100),
  memoryUsage: Number (0-100),
  isBreakTime: Boolean,
  activityIntensity: Number (0-10)
}
```

### burnout_scores
```javascript
{
  userId: ObjectId,
  timestamp: Date,
  workHoursScore: Number (0-10),
  stressLevelScore: Number (0-10),
  sleepQualityScore: Number (0-10),
  breakFrequencyScore: Number (0-10),
  focusScore: Number (0-100),
  overallBurnoutScore: Number (0-100),
  riskLevel: String (low/moderate/high/critical)
}
```

### alerts
```javascript
{
  userId: ObjectId,
  riskLevel: String,
  message: String,
  factorContributing: String,
  severity: Number (1-3),
  acknowledged: Boolean,
  createdAt: Date
}
```

### analytics_results (TTL: 1 year)
```javascript
{
  userId: ObjectId,
  timestamp: Date,
  trend7Day: Object,
  trend30Day: Object,
  forecast30Day: Object,
  topFactors: Array
}
```

---

## Production Deployment

### Environment Setup

Create `.env` files for each service:

**backend/.env**
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=generate_strong_random_secret_64_chars
CORS_ORIGIN=https://yourdomain.com
```

**ml-service/.env**
```env
ENV=production
PORT=3002
MONGODB_URI=your_production_mongodb_uri
NODE_API_URL=https://api.yourdomain.com
```

**.env.production.local** (Next.js)
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Docker Deployment

```bash
# Build Docker images
docker build -t burnout-backend ./backend
docker build -t burnout-ml ./ml-service
docker build -t burnout-frontend .

# Run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f
```

**docker-compose.yml** example:
```yaml
version: '3.9'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: secure_password

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      MONGODB_URI: mongodb://admin:password@mongodb:27017
      JWT_SECRET: your_secret_key
    depends_on:
      - mongodb

  ml:
    build: ./ml-service
    ports:
      - "3002:3002"
    environment:
      MONGODB_URI: mongodb://admin:password@mongodb:27017
    depends_on:
      - mongodb

  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://backend:3001
```

### Vercel Deployment (Frontend Only)

1. Push to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy

```bash
vercel deploy --prod
```

### AWS/GCP/Azure

1. Backend API: Deploy to EC2/App Engine/App Service
2. ML Service: Deploy to Lambda/Cloud Functions/Container Service
3. Database: AWS RDS MongoDB, Google Cloud SQL, Azure Cosmos DB
4. Frontend: S3 + CloudFront, Firebase Hosting, Netlify

---

## Monitoring & Logs

### Backend Logs
```bash
# Real-time logs
npm run dev

# Production with PM2
pm2 start npm --name backend -- run start
pm2 logs backend
```

### ML Service Logs
```bash
# Development
python3 -m uvicorn app.main:app --reload

# Production
gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
```

### Database Monitoring
```bash
# Connect to MongoDB
mongosh mongodb://localhost:27017

# View collections
db.users.find()
db.burnout_scores.find().limit(5)
db.alerts.find({ riskLevel: 'critical' })

# Check indexes
db.activity_logs.getIndexes()

# Monitor connections
db.serverStatus().connections
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3001
lsof -i :3001
# Kill process
kill -9 <PID>
```

### MongoDB Connection Failed
- Verify MongoDB is running: `mongosh`
- Check connection string in .env
- Ensure credentials are correct
- Check network/firewall access

### JWT Token Invalid
- Verify JWT_SECRET is the same across restarts
- Check token expiration (default 7 days)
- Clear browser cookies and try again

### ML Service Not Calculating Scores
- Check Python service is running: `curl http://localhost:3002/health`
- Verify APScheduler is configured
- Check MongoDB connection from Python service
- Review Python service logs for errors

---

## Performance Optimization

### Database Indexes
Already configured on:
- `users.email` (unique)
- `activity_logs(userId, timestamp)` (compound)
- `burnout_scores(userId, timestamp)` (compound)
- `alerts.userId` + TTL

### Caching Strategy
- JWT tokens (browser cookies, 7 days)
- User profile (cached per session)
- Analytics (calculated hourly)

### Rate Limiting
- API: 100 requests per 15 minutes per IP
- Auth: 5 login attempts before 30-min lockout

---

## Security Checklist

- [x] Password hashing with bcrypt (10 rounds)
- [x] JWT token with expiry
- [x] HTTP-only cookies
- [x] CORS protection
- [x] Rate limiting
- [x] Input validation
- [x] Account lockout protection
- [x] Security headers (Helmet.js)
- [ ] HTTPS enforcement (configure in production)
- [ ] SQL injection protection (N/A - MongoDB with validation)
- [ ] CSRF token (configure in production)
- [ ] OAuth integration (optional enhancement)

---

## Next Steps

1. **Connect Frontend to API** - Implement SWR/React Query for data fetching
2. **Desktop App** - Build Electron wrapper for Windows/macOS
3. **Mobile App** - React Native for iOS/Android
4. **Real-time Updates** - WebSocket integration for live scoring
5. **Email Notifications** - SendGrid integration
6. **Advanced Analytics** - Grafana dashboard
7. **Multi-tenant** - Support for organization hierarchies

---

## Support & Documentation

- **Backend Docs**: `backend/README.md`
- **Frontend Code**: Well-commented components in `/app`
- **Database**: See Collections section above
- **API Testing**: Use Postman collection in `/docs`

---

## License

Proprietary - Industrial Burnout Detection System

---

## Timeline Summary

**Phase 1 (Current)**: Foundation & Core Features (Weeks 1-4)
- ✅ Node.js Backend API with Auth
- ✅ Python ML Service
- ✅ MongoDB Setup
- ✅ Frontend Auth Pages
- ✅ Admin Dashboard

**Phase 2**: Real-time Features (Weeks 5-8)
- Activity monitoring endpoints
- Real-time score calculation
- WebSocket integration
- Email notifications

**Phase 3**: Mobile & Desktop (Weeks 9-12)
- Electron desktop app
- React Native mobile app
- Offline sync capability
- Push notifications

---

**Ready to deploy! Follow the Quick Start guide above to get running locally.**
