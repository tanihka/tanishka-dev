# Tanishka.dev — Portfolio

A full-stack portfolio website with a secure admin dashboard, built with **Next.js 16** (App Router), **MongoDB**, and **JWT authentication**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | JavaScript |
| Styling | CSS Modules (no Tailwind) |
| Database | MongoDB + Mongoose 9 |
| Auth | JWT (`jsonwebtoken` + `jose` for Edge) |
| Runtime | Node.js |
| Hosting | Vercel |

---

## Project Structure

```
portfolio/
├── middleware.js               # Edge middleware — protects /admin routes (JWT check)
├── .env.local                 # Environment variables (not committed)
│
├── app/
│   ├── layout.js              # Root layout (Navbar + Footer)
│   ├── page.js                # Home page
│   ├── globals.css            # CSS variables + global styles
│   │
│   ├── login/
│   │   ├── page.js            # Login page (email + password form)
│   │   └── login.module.css
│   │
│   ├── admin/
│   │   ├── page.js            # Admin dashboard (Projects, Blogs, Messages)
│   │   └── admin.module.css
│   │
│   ├── about/                 # Public: About page
│   ├── blog/                  # Public: Blog list + [slug] detail
│   ├── contact/               # Public: Contact form
│   ├── projects/              # Public: Projects list
│   │
│   └── api/
│       ├── auth/
│       │   ├── route.js       # GET /api/auth — check session status
│       │   ├── login/
│       │   │   └── route.js   # POST /api/auth/login — authenticate + set cookie
│       │   └── logout/
│       │       └── route.js   # POST /api/auth/logout — clear cookie
│       │
│       ├── blogs/
│       │   ├── route.js       # GET (public), POST (auth required)
│       │   └── [id]/
│       │       └── route.js   # GET (public), PUT/DELETE (auth required)
│       │
│       ├── projects/
│       │   ├── route.js       # GET (public), POST (auth required)
│       │   └── [id]/
│       │       └── route.js   # GET (public), PUT/DELETE (auth required)
│       │
│       └── contact/
│           └── route.js       # POST (public — form submission), GET (auth required)
│
├── components/
│   ├── BlogFormModal/         # Modal for creating/editing blog posts
│   ├── ProjectFormModal/      # Modal for creating/editing projects
│   ├── Toast/                 # Toast notification component
│   ├── Navbar/                # Site navigation
│   ├── Footer/                # Site footer
│   └── Container/             # Layout wrapper
│
├── lib/
│   ├── auth.js                # JWT helpers (sign, verify, cookie builders)
│   └── mongodb.js             # Mongoose connection singleton
│
├── models/
│   ├── Blog.js                # Blog schema (title, content, slug, mediumUrl, tags)
│   ├── Project.js             # Project schema (title, problem, solution, techStack)
│   └── Contact.js             # Contact schema (name, email, message)
│
└── scripts/                   # DB seed scripts
```

---

## Authentication Flow

### Login

```
Client (browser)                           Server
       │                                      │
       ├─── POST /api/auth/login ────────────►│
       │    { email, password }                │
       │                                       │ ── Validate against ENV
       │                                       │ ── Sign JWT { email, role }
       │◄── 200 + Set-Cookie: admin_token ────│
       │    (HttpOnly, Secure, SameSite)       │
       │                                       │
       ├─── GET /admin ──────────────────────►│
       │                                       │ ── middleware.js intercepts
       │                                       │ ── Reads cookie → verifies JWT (jose)
       │                                       │ ── Valid → NextResponse.next()
       │◄── Admin dashboard HTML ─────────────│
```

### API Access (Write Operations)

```
Client (admin page)                         Server
       │                                      │
       ├─── POST /api/blogs ─────────────────►│
       │    Cookie: admin_token=<jwt>          │
       │    { title, content, tags }           │
       │                                       │ ── authenticateRequest(req)
       │                                       │ ── Extract token from cookie
       │                                       │ ── jwt.verify() with JWT_SECRET
       │                                       │ ── Valid → process request
       │◄── 201 { blog } ────────────────────│
```

### Logout

```
Client                                      Server
       │                                      │
       ├─── POST /api/auth/logout ───────────►│
       │                                       │ ── Set-Cookie: admin_token=; Max-Age=0
       │◄── 200 ─────────────────────────────│
       │                                       │
       ├─── Redirect to /login                 │
```

---

## API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| `POST` | `/api/auth/login` | No | Authenticate with email + password, returns JWT cookie |
| `POST` | `/api/auth/logout` | No | Clears the auth cookie |
| `GET` | `/api/auth` | No | Check authentication status |
| `GET` | `/api/blogs` | No | List all blog posts |
| `GET` | `/api/blogs/:id` | No | Get single blog post |
| `POST` | `/api/blogs` | **Yes** | Create blog post |
| `PUT` | `/api/blogs/:id` | **Yes** | Update blog post |
| `DELETE` | `/api/blogs/:id` | **Yes** | Delete blog post |
| `GET` | `/api/projects` | No | List all projects |
| `GET` | `/api/projects/:id` | No | Get single project |
| `POST` | `/api/projects` | **Yes** | Create project |
| `PUT` | `/api/projects/:id` | **Yes** | Update project |
| `DELETE` | `/api/projects/:id` | **Yes** | Delete project |
| `POST` | `/api/contact` | No | Submit contact form |
| `GET` | `/api/contact` | **Yes** | List all contact messages |

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/portfolio
ADMIN_EMAIL=admin@tanishka.dev
ADMIN_PASSWORD=your_secure_password
JWT_SECRET=your_random_secret_key_min_32_chars
JWT_EXPIRES_IN=1d
```

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `ADMIN_EMAIL` | Yes | Admin login email |
| `ADMIN_PASSWORD` | Yes | Admin login password |
| `JWT_SECRET` | Yes | Secret key for signing JWTs (use a long random string) |
| `JWT_EXPIRES_IN` | No | Token expiry duration (default: `1d`). Supports `1h`, `30m`, `7d` |

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start MongoDB (if not already running)
mongod

# 3. Create .env.local with required variables (see above)

# 4. (Optional) Seed the database
node scripts/seed-projects.mjs
node scripts/seed-blog.js
node scripts/seed-medium-blogs.js

# 5. Start development server
npm run dev

# 6. Open http://localhost:3000
#    Admin: http://localhost:3000/admin (redirects to /login if not authenticated)
```

---

## Security Decisions

### Why HTTP-only Cookies over localStorage?

| Concern | localStorage | HTTP-only Cookie |
|---------|-------------|-----------------|
| XSS vulnerability | **Exposed** — any script can read it | **Protected** — JavaScript cannot access it |
| CSRF protection | N/A | Mitigated via `SameSite=Strict` |
| Automatic transmission | Manual — must add header to every request | Automatic — browser sends cookie with all same-origin requests |
| Server-side validation | Not possible (client-only) | Middleware can verify before page renders |

### Additional Security Measures

- **Server-side route protection**: Next.js Edge Middleware intercepts `/admin` routes and verifies the JWT *before* the page renders. This is not a client-side check — unauthenticated users never receive the admin page HTML.
- **Dual token extraction**: API routes accept tokens from both cookies (browser) and `Authorization: Bearer` headers (programmatic access / API testing).
- **`Secure` flag in production**: The cookie is only sent over HTTPS in production environments.
- **Consistent error messages**: Authentication failures return generic "Invalid email or password" without revealing which field was wrong.
- **No password exposure**: Admin credentials are stored only in environment variables, never in the database or client bundle.

---

## Future Improvements

- **Refresh token rotation**: Implement a refresh token strategy with short-lived access tokens (15min) and long-lived refresh tokens (7d) stored in a separate HTTP-only cookie. This limits the damage window if a token is compromised.
- **Role-based access control (RBAC)**: Extend the JWT payload with granular roles (`admin`, `editor`, `viewer`) and create a permission matrix for each API route.
- **Rate limiting**: Add rate limiting to `/api/auth/login` to prevent brute-force attacks.
- **Password hashing**: Store admin credentials in the database with bcrypt hashing instead of environment variables, enabling multiple admin accounts.
- **Audit logging**: Log all write operations (create, update, delete) with timestamps and user identity for accountability.
- **CSRF tokens**: For additional protection beyond `SameSite=Strict`, implement CSRF token validation on state-changing requests.

---

## Deployment to Vercel

### Prerequisites
- ✅ GitHub account (repo already pushed)
- MongoDB Atlas account (free tier available)
- Vercel account

### Step-by-Step Deployment

#### 1. Create MongoDB Atlas Cluster

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up or log in
3. Create a new cluster:
   - **Tier**: M0 Free (perfect for portfolio)
   - **Region**: Choose closest to you
4. Wait for cluster to deploy (~5 minutes)
5. Click "Connect" → "Drivers"
6. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
   ```
7. Add database name before `?`:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/portfolio?retryWrites=true&w=majority
   ```

#### 2. Create Vercel Account & Import Project

1. Go to https://vercel.com → Sign up with GitHub
2. Authorize Vercel to access your repositories
3. Click "Add New..." → "Project"
4. Search for and select `tanishka-dev` repository
5. Keep defaults:
   - **Framework**: Next.js (auto-detected)
   - **Root Directory**: `./`
   - **Build Command**: `next build`
   - **Start Command**: `next start`

#### 3. Configure Environment Variables in Vercel

Before deploying, add environment variables:

1. In Vercel project setup, go to **Environment Variables**
2. Add each variable:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/portfolio?retryWrites=true&w=majority
ADMIN_EMAIL=admin@tanishka.dev
ADMIN_PASSWORD=your_secure_password_here
JWT_SECRET=generate_random_string_minimum_32_characters
JWT_EXPIRES_IN=1d
NODE_ENV=production
```

> **⚠️ Security**: Never use weak passwords like `admin123` in production. Generate a strong password (20+ chars with uppercase, lowercase, numbers, symbols). Use: `openssl rand -base64 32` for JWT_SECRET.

#### 4. Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for build and deployment
3. Once complete, Vercel provides a URL: `https://tanishka-dev.vercel.app`

#### 5. Verify Deployment

Test key endpoints:

```bash
# List public blogs (no auth required)
curl https://tanishka-dev.vercel.app/api/blogs

# Test login
curl -X POST https://tanishka-dev.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tanishka.dev","password":"your_password"}'

# Test protected route (should return 401 without token)
curl https://tanishka-dev.vercel.app/api/contact
```

### Production Environment Differences

| Item | Local | Production |
|------|-------|-----------|
| Database | `mongodb://localhost:27017/portfolio` | MongoDB Atlas URI |
| Admin Password | `admin123` | Secure random password (20+ chars) |
| JWT Secret | Test key | Long random string via `openssl rand -base64 32` |
| Secure Cookie | `false` (dev) | `true` (HTTPS enforced) |
| Node Environment | `development` | `production` |
| Middleware | Local functions | Vercel Edge Functions |

### Connect Custom Domain (Optional)

1. In Vercel dashboard → **Project Settings** → **Domains**
2. Add your domain (e.g., `tanishka.dev`)
3. Follow DNS configuration instructions (varies by registrar)
4. SSL certificate auto-provisioned within 24 hours

### Automatic Redeployment

Every push to `main` branch triggers automatic deployment:

```bash
# Make changes locally
git add .
git commit -m "Update blog routing to slug-based"
git push origin main

# Vercel automatically redeploys
# Monitor at: https://vercel.com/dashboard
```

### Seeding Production Database

After first deploy, seed the production MongoDB:

```bash
# Locally, update .env.local temporarily:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/portfolio?retryWrites=true&w=majority

npm run node scripts/seed-projects.mjs
npm run node scripts/seed-blog.js
npm run node scripts/seed-medium-blogs.js

# Revert to local MongoDB for local development
```

---

## License

Private project — not for redistribution.
