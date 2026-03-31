# Failed to Fetch Error - Comprehensive Diagnosis & Resolution Guide

## Executive Summary
The "failed to fetch" error when creating an account indicates a communication failure between the Next.js frontend (port 3000) and the Express backend (port 3001). This document provides a systematic approach to identify and resolve the issue.

---

## Part 1: Root Cause Analysis

### 1.1 Most Common Causes (in order of likelihood)

#### A. Backend Server Not Running
**Impact**: HIGH - Most common issue
**Symptoms**: 
- Immediate fetch failure without any response
- Network tab shows connection refused
- Error appears instantly on submit

**Verification Steps**:
```bash
# Check if backend is running
curl http://localhost:3001/health

# Should return:
# {"status":"ok","timestamp":"2026-03-30T...","uptime":123.45}
```

#### B. MongoDB Connection Failure
**Impact**: HIGH - Server runs but DB connection fails
**Symptoms**:
- Backend starts but API requests fail with 500 errors
- Error: "Database connection refused"
- Slow responses that timeout

**Verification Steps**:
```bash
# Check MongoDB service
mongod --version
# Ensure MongoDB is running: mongod

# Check connection string in backend/.env
MONGODB_URI=mongodb://localhost:27017/burnout_db
```

#### C. Incorrect CORS Configuration
**Impact**: HIGH - Browser blocks request
**Symptoms**:
- Browser console shows CORS error
- Request appears in Network tab but response is blocked
- Error message includes "blocked by CORS policy"

**Verification in Network Tab**:
```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true
```

#### D. Wrong API Endpoint URL
**Impact**: MEDIUM - Request goes to wrong place
**Symptoms**:
- Fetch succeeds but returns 404
- Network tab shows request to incorrect URL
- Error: "Not Found"

**Current Setup**:
- Frontend: `http://localhost:3000` (Next.js dev server)
- Backend: `http://localhost:3001` (Express API)
- Frontend uses: `NEXT_PUBLIC_API_URL=http://localhost:3001`

#### E. Environment Variables Not Set
**Impact**: MEDIUM - API defaults to wrong endpoint
**Symptoms**:
- Frontend makes requests to wrong address
- Requests timeout or connect to wrong service

**Frontend `.env.local`**:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### F. JWT/Authentication Header Issues
**Impact**: MEDIUM - Signup succeeds but subsequent requests fail
**Symptoms**:
- Signup returns error but backend didn't receive request
- Cookie not being set properly
- CORS credentials mode mismatch

---

## Part 2: Frontend Issues & Fixes

### 2.1 API Client Issues (lib/api.ts)

#### Issue 1: Missing Error Handling for Network Failures
**Current Code**:
```javascript
const response = await fetch(url, defaultOptions);
const data = await response.json();  // ← Can fail if response is not JSON

if (!response.ok) {
  throw new Error(data.error || 'API request failed');
}
```

**Problem**: If fetch completely fails (server down), `response.json()` throws an error

**Solution**:
```javascript
try {
  const response = await fetch(url, defaultOptions);
  
  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { error: response.statusText };
    }
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }
  
  return await response.json();
} catch (error) {
  if (error instanceof TypeError && error.message.includes('fetch')) {
    throw new Error('Failed to connect to server. Is the backend running?');
  }
  throw error;
}
```

#### Issue 2: API URL Not Resolving
**Current Code**:
```javascript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
```

**Problem**: May default to wrong URL if env var not set

**Solution**:
```javascript
// Add validation and logging
const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  console.warn('[API] NEXT_PUBLIC_API_URL not set, defaulting to localhost:3001');
}

const BASE_URL = API_URL || 'http://localhost:3001';
```

#### Issue 3: Missing Network Error Detection
**Solution - Add Debug Helper**:
```javascript
static async testConnection() {
  try {
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      timeout: 5000
    });
    return response.ok;
  } catch (error) {
    console.error('[API] Connection test failed:', error.message);
    return false;
  }
}
```

### 2.2 Frontend Form Issues

#### Issue 1: No Loading State During Request
**Current**: Loading state is set, but UX could be clearer

#### Issue 2: Error Messages Not Specific Enough
**Current**: "Signup failed. Please try again."
**Improvement**: Show actual error from server or network issue

---

## Part 3: Backend Issues & Fixes

### 3.1 Server Configuration Issues

#### Issue 1: CORS Origin Mismatch
**Current Code** (backend/server/index.js):
```javascript
cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true
})
```

**Problem**: If `CORS_ORIGIN` env var is wrong, requests blocked

**Required Configuration**:
```
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

#### Issue 2: Rate Limiting Too Aggressive
**Current Code**:
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests...'
});
app.use('/api/', limiter);
```

**Problem**: On localhost with multiple rapid requests, might hit limit

**Solution for Development**:
```javascript
const limiter = process.env.NODE_ENV === 'production' 
  ? rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100
    })
  : (req, res, next) => next(); // Disable in dev
```

#### Issue 3: Missing Error Response Headers
**Current**: Server might not include proper CORS headers in error responses

**Fix**:
```javascript
// Ensure CORS headers on error responses too
app.use((err, req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.get('origin'));
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // ... error handling
});
```

### 3.2 MongoDB Connection Issues

#### Issue 1: Connection Not Awaited
**Current** (backend/server/index.js):
```javascript
await connectDB();  // ✓ Good - already awaiting
```

**Verification**:
```javascript
connectDB().then(() => {
  console.log('[DB] Connected');
}).catch(err => {
  console.error('[DB] Failed to connect:', err.message);
  process.exit(1);
});
```

#### Issue 2: MongoDB URI Invalid
**Common Problems**:
- Missing protocol: `mongodb://localhost` → `mongodb://localhost:27017`
- Wrong port: `27017` is default
- Missing database: `/burnout_db`
- Wrong credentials in production

**Verification**:
```bash
# Test MongoDB connection
mongosh mongodb://localhost:27017/burnout_db

# Should show:
# Connecting to: mongodb://localhost:27017/burnout_db
```

---

## Part 4: Network & Browser Issues

### 4.1 Browser Network Tab Analysis

**What to Look For**:

1. **Request Shows but Response Missing**:
   - CORS issue - check Access-Control-* headers
   - Server not responding - backend down

2. **Request Times Out (gray)**:
   - Server not running
   - Port blocked by firewall
   - DNS resolution issue

3. **Request Blocked (red)**:
   - CORS headers missing/wrong
   - Content-Type mismatch
   - Credentials mode issue

4. **200 OK but Error Thrown**:
   - Response not JSON
   - JSON parsing error
   - Unexpected response format

### 4.2 Console Errors to Check

```javascript
// Error 1: "Failed to fetch"
// = Network unreachable, server down, or CORS

// Error 2: "CORS policy"
// = Backend CORS configuration issue

// Error 3: "Network request failed"
// = DNS, firewall, or connectivity issue

// Error 4: "Unexpected token"
// = Server returned HTML/error page instead of JSON
```

---

## Part 5: Step-by-Step Troubleshooting

### Step 1: Verify Backend is Running
```bash
cd backend
npm install
node server/index.js

# Expected output:
# [SERVER] Burnout Detector API running on http://localhost:3001
# [DB] Connected to MongoDB
```

### Step 2: Test Backend Health
```bash
# Terminal 1: Backend running
# Terminal 2: Test endpoint
curl -v http://localhost:3001/health

# Expected: 200 OK with JSON response
```

### Step 3: Check MongoDB Connection
```bash
# Verify MongoDB is running
mongod

# Check if database exists and is accessible
mongosh mongodb://localhost:27017/burnout_db
```

### Step 4: Verify Frontend Environment
```bash
# Check .env.local file exists with:
NEXT_PUBLIC_API_URL=http://localhost:3001

# Restart Next.js dev server after changing .env
npm run dev
```

### Step 5: Test Signup with cURL
```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"TestPassword123!",
    "fullName":"Test User",
    "department":"Engineering"
  }'

# Should return 201 with user object
```

### Step 6: Check Browser Console & Network Tab
1. Open DevTools (F12)
2. Click "Network" tab
3. Click "Create Account"
4. Look for request to `http://localhost:3001/api/auth/signup`
5. Check response headers and body
6. Check Console for error messages

### Step 7: Enable Debug Logging
Add to API client (lib/api.ts):
```javascript
console.log('[API] Request:', { url, options });
console.log('[API] Response:', { status: response.status, data });
```

---

## Part 6: Enhanced Frontend Implementation

### Improved API Client with Error Handling

I recommend updating `lib/api.ts` with better error handling and debugging. Here's the enhanced version:

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

class BurnoutAPI {
  private static async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_URL}${endpoint}`;
    
    console.log('[v0] API Request:', { method: options.method || 'GET', url });
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      
      console.log('[v0] API Response:', { status: response.status, url });

      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new Error(`Invalid JSON response: ${response.statusText}`);
      }

      if (!response.ok) {
        const error: ApiError = {
          message: data.error || `HTTP ${response.status}`,
          code: data.code,
          status: response.status
        };
        throw new Error(error.message);
      }

      return data;
    } catch (error) {
      if (error instanceof TypeError) {
        if (error.message.includes('fetch')) {
          const msg = 'Cannot connect to server. Is the backend running on localhost:3001?';
          console.error('[v0] Network Error:', msg);
          throw new Error(msg);
        }
      }
      console.error('[v0] API Error:', error);
      throw error;
    }
  }

  // ... rest of methods
}
```

---

## Part 7: Resolution Checklist

### Prerequisites
- [ ] MongoDB running (`mongod` in terminal)
- [ ] Backend installed (`npm install` in backend folder)
- [ ] Backend running (`npm start` or `node server/index.js`)
- [ ] Frontend `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:3001`

### Backend Configuration
- [ ] `backend/.env` has `MONGODB_URI=mongodb://localhost:27017/burnout_db`
- [ ] `backend/.env` has `CORS_ORIGIN=http://localhost:3000`
- [ ] `backend/server/index.js` imports all routes correctly
- [ ] Auth routes registered: `app.use('/api/auth', authRoutes)`

### Frontend Configuration
- [ ] `NEXT_PUBLIC_API_URL` env var set
- [ ] `lib/api.ts` has correct base URL
- [ ] Fetch includes `credentials: 'include'` for cookies
- [ ] Content-Type header is `application/json`

### Browser Testing
- [ ] DevTools Network tab shows request to correct URL
- [ ] Response has proper CORS headers
- [ ] No CORS errors in Console
- [ ] Response is valid JSON with user data

### If Still Failing
1. Check browser console for specific error message
2. Check Network tab response body for error details
3. Check backend terminal for error logs
4. Verify all services running with `curl http://localhost:3001/health`
5. Check firewall not blocking ports 3000 or 3001

---

## Part 8: Production Deployment Considerations

### Environment Variables Must Be Set:

**Frontend (.env.production)**:
```
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

**Backend (.env.production)**:
```
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/burnout_db
CORS_ORIGIN=https://your-frontend-domain.com
JWT_SECRET=very_long_secure_random_string_here
```

### Additional Production Checks:
- HTTPS enabled (secure cookies require HTTPS in production)
- CORS origins match exactly (no trailing slashes)
- JWT_SECRET is a strong, random 64+ character string
- MongoDB uses connection string from managed service
- Rate limiting appropriate for your traffic
- Error logging configured
- Health endpoint accessible for monitoring

---

## Summary

The "failed to fetch" error is almost always caused by one of these:
1. **Backend not running** (60% of cases)
2. **MongoDB not connected** (20% of cases)
3. **CORS misconfigured** (10% of cases)
4. **Wrong API URL** (7% of cases)
5. **Other** (3% of cases)

Follow the Step-by-Step Troubleshooting section to systematically identify and resolve the issue. Use the browser DevTools Network tab as your primary debugging tool - it will show exactly where the request fails.
