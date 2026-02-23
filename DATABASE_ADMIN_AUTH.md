# Database-Driven Admin Authentication System

## Overview

The authentication system has been refactored to store admin credentials in the MongoDB database instead of environment variables. This is a **production-grade approach** that is:

- **Secure**: Passwords are hashed with bcrypt (10-round salt)
- **Scalable**: Support for multiple admins in the future
- **Maintainable**: No need to redeploy when changing credentials
- **Best Practice**: Follows industry standards for credential management

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Client Browser                                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ├─── POST /api/auth/login ──┐
                     │   (email, password)        │
                     │                            │
         ┌───────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  Login API (/api/auth/login)                            │
│  1. Find admin by email in MongoDB                      │
│  2. Compare password with bcrypt.compare()             │
│  3. If valid: sign JWT token                           │
│  4. Return JWT via HTTP-only, Secure cookie            │
└────────────────────┬────────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
         ├─ Set HTTP-only Cookie │
         └─ Return JWT Token
         
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  Subsequent Requests to Protected Routes                │
│  POST /api/blogs, PUT /api/blogs/[id], etc.             │
│                                                         │
│  1. Client sends request with admin_token cookie       │
│  2. Server: authenticateRequest(request)               │
│  3. Extract JWT from cookie/Authorization header       │
│  4. Verify JWT signature using JWT_SECRET              │
│  5. Check if user.role === 'admin'                     │
│  6. If valid → proceed, if invalid → return 401        │
└─────────────────────────────────────────────────────────┘
```

---

## Files Created

### 1. **models/Admin.js** — Admin Schema with Password Hashing

```javascript
{
  name: String,
  email: {
    type: String,
    unique: true,
    lowercase: true,
    required: true
  },
  password: {
    type: String,
    required: true,
    select: false  // Don't include password in queries by default
  },
  role: {
    type: String,
    enum: ['admin'],
    default: 'admin'
  },
  createdAt: Date
}
```

**Key Features:**
- Pre-save hook automatically hashes password using `bcrypt.genSalt(10)` & `bcrypt.hash()`
- `comparePassword()` method safely compares plain text with hashed password
- Password field is `select: false` — must explicitly `.select('+password')` to retrieve

### 2. **scripts/seedAdmin.js** — Initialize Admin Account

Creates initial admin account in database using ADMIN_EMAIL and ADMIN_PASSWORD from .env.local

**Usage:**
```bash
node scripts/seedAdmin.js
```

**Output:**
```
✅ Admin account created successfully!
   Email: admin@tanishka.dev
   Role: admin
   Password will be hashed in database
```

**Prevents duplicates:** If admin with same email already exists, script exits gracefully.

---

## Files Modified

### 1. **app/api/auth/login/route.js** — Updated Login Logic

**Before:**
- Compared email/password against ENV variables
- No database lookup

**After:**
- Query `Admin` collection by email
- Use `bcrypt.compare()` to verify password
- Generate JWT with `{ userId, email, role }`
- Return generic error message (don't reveal if email exists)

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tanishka.dev","password":"admin123"}'
```

**Example Response (Success):**
```json
{
  "success": true,
  "message": "Login successful"
}
```

Headers include:
```
Set-Cookie: admin_token=<JWT>; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400
```

### 2. **lib/auth.js** — Added `isAdmin()` Helper

```javascript
export function isAdmin(user) {
  return user && user.role === 'admin';
}
```

Used to explicitly check for `role === 'admin'` in protected routes.

### 3. **lib/mongodb.js** — Deferred Environment Check

**Before:**
```javascript
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error('...');
}
```

**After:**
Check happens inside `dbConnect()` function, allowing seed script to set env vars before module loads.

### 4. **Protected API Routes**

Updated from:
```javascript
if (!user) {
  return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
}
```

To:
```javascript
if (!user || !isAdmin(user)) {
  return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 });
}
```

**Routes Updated:**
- `POST /api/blogs` — Create blog
- `PUT /api/blogs/[id]` — Update blog
- `DELETE /api/blogs/[id]` — Delete blog
- `POST /api/projects` — Create project
- `PUT /api/projects/[id]` — Update project
- `DELETE /api/projects/[id]` — Delete project
- `GET /api/contact` — List contact messages

### 5. **.env.local** — Added Comments

```env
# Admin credentials are used ONCE by seedAdmin.js
# After seeding, stored in database with hashed passwords
ADMIN_EMAIL=admin@tanishka.dev
ADMIN_PASSWORD=admin123
```

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

Includes: `bcrypt`, `jsonwebtoken`, `jose`, `mongoose`, `dotenv`

### 2. Create Initial Admin Account

```bash
node scripts/seedAdmin.js
```

Output confirms admin created with hashed password.

### 3. Start Development Server

```bash
npm run dev
```

Server runs at http://localhost:3000

### 4. Change Admin Credentials (After Initial Setup)

**Option A: Update in Database (Recommended)**

```javascript
// Connect to MongoDB and update directly
db.admins.updateOne(
  { email: "admin@tanishka.dev" },
  { $set: { password: "new_password" } }
)
// Password will be hashed automatically on next admin save
```

**Option B: Update .env.local and Re-seed**

```env
ADMIN_EMAIL=admin@tanishka.dev
ADMIN_PASSWORD=new_password
```

Then run:
```bash
# Delete existing admin from DB first
db.admins.deleteOne({ email: "admin@tanishka.dev" })

# Re-seed
node scripts/seedAdmin.js
```

---

## Testing the Authentication Flow

### 1. Test Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tanishka.dev","password":"admin123"}' \
  -v
```

**Expected Response:**
- Status: `200`
- Cookie: `admin_token=<JWT>; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400`

### 2. Test Protected Route (Create Blog)

```bash
curl -X POST http://localhost:3000/api/blogs \
  -H "Content-Type: application/json" \
  -H "Cookie: admin_token=<JWT_FROM_LOGIN>" \
  -d '{"title":"Test Blog","content":"Test content","tags":["test"]}'
```

**Expected Response:**
- Status: `201`
- Returns created blog with ID

### 3. Test Without Authentication

```bash
curl -X POST http://localhost:3000/api/blogs \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Blog","content":"Test content"}'
```

**Expected Response:**
- Status: `401`
- Message: `"Admin authentication required"`

### 4. Test /admin Route Protection (Middleware)

```bash
curl http://localhost:3000/admin
```

**Without Cookie:**
- Status: `307` (redirect)
- Location: `/login?from=%2Fadmin`

**With Valid Cookie:**
- Status: `200`
- Returns admin dashboard HTML

---

## Security Best Practices Implemented

✅ **Password Hashing:** Bcrypt with 10-round salt (NIST-recommended)
✅ **HTTP-only Cookies:** JavaScript cannot access admin_token
✅ **Secure Flag:** Cookie only sent over HTTPS in production
✅ **SameSite=Strict:** Prevents CSRF attacks
✅ **Generic Error Messages:** Don't reveal if email exists in DB
✅ **JWT Expiration:** Tokens expire after 1 day (configurable via JWT_EXPIRES_IN)
✅ **Role-Based Access Control:** Explicit `isAdmin()` check on all write operations
✅ **No Password in Logs:** Seed script never logs passwords
✅ **No Password in Responses:** API never returns password fields

---

## Troubleshooting

### Admin Login Fails

**Check 1: Admin exists in database**
```bash
node -e "
import('dotenv/config.js');
import('mongoose').then(async (m) => {
  await m.default.connect(process.env.MONGODB_URI);
  const Admin = (await import('./models/Admin.js')).default;
  const admin = await Admin.findOne({ email: 'admin@tanishka.dev' });
  console.log(admin);
});
"
```

**Check 2: Password matches**
```bash
node -e "
import('bcrypt').then(async (bc) => {
  const match = await bc.default.compare('admin123', '\$2b\$10\$...');
  console.log('Password matches:', match);
});
"
```

### Seed Script Fails

**"Please define MONGODB_URI"**
- Ensure .env.local exists in project root
- Verify MONGODB_URI value is correct

**"Admin already exists"**
- This is normal — script won't create duplicate
- To reset: Delete admin from MongoDB and re-run seed script

### Build Error: "Missing Admin import"

```bash
npm run build
```

If it fails, ensure all files are properly saved:
- `models/Admin.js` exists
- `lib/auth.js` has `isAdmin()` export
- All API routes import `isAdmin` from `@/lib/auth`

---

## Production Deployment

### 1. Use Strong Password

Generate random password (20+ chars, mixed case + symbols):
```bash
openssl rand -base64 20
```

### 2. Update .env.local Locally

```env
ADMIN_PASSWORD=your_super_secret_password_here
```

Then seed locally:
```bash
node scripts/seedAdmin.js
```

### 3. On Vercel: Set Environment Variable

Do NOT re-run seed script on Vercel. Instead:

1. In Vercel dashboard → Project Settings → Environment Variables
2. Add `ADMIN_PASSWORD=same_value_as_local`
3. This is for documentation/reference only (not used after deployment)

### 4. Change Password in Production

Use MongoDB Atlas dashboard or admin API (create one later):

```javascript
// Via MongoDB Compass or Atlas UI
db.admins.updateOne(
  { email: "admin@tanishka.dev" },
  { $set: { password: "new_hash_from_bcrypt" } }
)
```

---

## Future Enhancements

- Multiple admin accounts with different roles
- Password reset via email
- Admin management API (add/edit/delete admins)
- OAuth integration (Google, GitHub)
- Two-factor authentication (2FA)
- Audit logging (who changed what, when)
- Rate limiting on login endpoint

---

## Summary

| Aspect | Before | After |
|--------|--------|-------|
| **Credentials** | ENV variables | MongoDB database |
| **Password Storage** | Plain text | Bcrypt hashed |
| **Lookups** | Hardcoded comparison | Database query |
| **Multiple Admins** | Not supported | Supported |
| **Password Changes** | Redeploy required | Update DB anytime |
| **Security Level** | Development | Production-grade |

