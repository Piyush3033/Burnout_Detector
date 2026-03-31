# Quick Start: Running the Burnout Detector System

## Prerequisites
- Node.js 18+ installed
- MongoDB 5.0+ running locally
- npm or pnpm package manager

## 30-Second Setup

### Terminal 1: Start MongoDB
```bash
mongod
# MongoDB should start on localhost:27017
```

### Terminal 2: Start Backend
```bash
cd backend
npm install
node server/index.js

# Expected output:
# [SERVER] Burnout Detector API running on http://localhost:3001
# [DB] Connected to MongoDB
```

### Terminal 3: Start Frontend
```bash
# Root directory
npm install
npm run dev

# Frontend runs on http://localhost:3000
```

### Terminal 4 (Optional): Test Backend
```bash
curl http://localhost:3001/health

# Should return:
# {"status":"ok","timestamp":"2026-03-30T...","uptime":123}
```

## If "Failed to Fetch" Error Appears

### Quick Diagnosis:
1. **Check if backend is running**:
   ```bash
   curl http://localhost:3001/health
   ```
   - If fails → Start backend (Terminal 2)

2. **Check if MongoDB is running**:
   ```bash
   mongosh mongodb://localhost:27017/burnout_db
   ```
   - If fails → Start MongoDB (Terminal 1)

3. **Check browser console** (F12):
   - Look for specific error message
   - Check Network tab for request URL

4. **Check backend logs** (Terminal 2):
   - Look for error messages
   - Check if database connection succeeded

### Common Issues:

| Error | Cause | Solution |
|-------|-------|----------|
| "Cannot connect to server" | Backend not running | Run `node server/index.js` in backend folder |
| "CORS policy" | CORS misconfigured | Ensure CORS_ORIGIN in backend/.env includes http://localhost:3000 |
| "Network error" | MongoDB not running | Run `mongod` |
| "Invalid credentials" | Email/password wrong | Check password meets requirements |
| "Email already registered" | Email exists | Use different email or login |

## Verify Everything Works

### Test Signup Flow:
1. Open http://localhost:3000/signup
2. Fill form:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "TestPassword123!"
   - Confirm: "TestPassword123!"
3. Click "Create Account"
4. Should redirect to dashboard

### Test Login Flow:
1. Open http://localhost:3000/login
2. Email: "test@example.com"
3. Password: "TestPassword123!"
4. Click "Login"
5. Should see dashboard

## Full Environment Setup

### Backend (.env)
```
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/burnout_db
JWT_SECRET=your_super_secret_key_64_chars_minimum_change_in_production
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Next Steps

- See `FETCH_ERROR_DIAGNOSIS.md` for detailed troubleshooting
- See `DEPLOYMENT.md` for production setup
- See `PROJECT_SUMMARY.md` for complete project overview
