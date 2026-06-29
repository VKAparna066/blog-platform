# Marginalia — A Blog Platform with Comments

A full-stack blogging platform where users can register, log in, write posts,
and comment on each other's work. Built to learn full-stack development:
RESTful APIs, authentication, a real database, and a React frontend wired
together end to end.

```
┌─────────────────────┐         ┌──────────────────────┐         ┌──────────────┐
│   React Frontend     │  HTTP   │   Express REST API   │  SQL    │   SQLite     │
│   (Vite + React 19)  │ ──────► │   (Node.js + JWT)     │ ──────► │   Database   │
└─────────────────────┘         └──────────────────────┘         └──────────────┘
```

## Features

- **Authentication** — register, log in, JWT-based sessions, password hashing with bcrypt
- **Posts** — create, edit, delete; full list with search and pagination; author attribution
- **Comments** — add, edit, delete comments on any post; only the author can edit/delete their own
- **Profiles** — editable bio on your own profile; public profile pages showing a user's posts
- **Authorization** — ownership checks on every write (you can only edit/delete your own content)
- **Validation** — server-side validation on every input with clear error messages

## Tech stack

| Layer    | Choice                                                                 |
|----------|-------------------------------------------------------------------------|
| Frontend | React 19, React Router, Vite                                          |
| Backend  | Node.js, Express                                                       |
| Database | SQLite via Node's built-in `node:sqlite` module (no native deps, no separate DB server) |
| Auth     | JSON Web Tokens (JWT) + bcrypt password hashing                        |

The database uses Node's built-in `node:sqlite` module (stable since Node 22.5,
used here as an experimental API) instead of a third-party driver. That means
**zero native compilation** — `npm install` never needs a C++ build toolchain,
so this runs the same way on every machine. **Requires Node.js 22.5 or later.**

## Project structure

```
blog-platform/
├── backend/
│   ├── src/
│   │   ├── config/db.js        # SQLite connection + schema
│   │   ├── models/              # User, Post, Comment data access
│   │   ├── routes/              # auth, posts, comments, users endpoints
│   │   ├── middleware/          # JWT auth, error handling
│   │   ├── server.js            # Express app entry point
│   │   └── seed.js              # Demo data seeder
│   ├── data/                    # SQLite database file lives here (gitignored)
│   ├── public/                  # Built frontend is copied here for production
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js        # Fetch wrapper for the REST API
│   │   ├── context/AuthContext  # Global auth state
│   │   ├── components/          # Navbar, PostCard, CommentThread, etc.
│   │   ├── pages/                # Home, Login, Register, PostDetail, etc.
│   │   └── App.jsx               # Routes
│   └── package.json
├── setup.sh                      # One-command install + build + seed
└── README.md
```

## Quick start

**Requirement:** Node.js **22.5+** (for built-in SQLite support). Check with `node --version`.

### Option A — one command

```bash
./setup.sh
cd backend
npm start
```

Then open **http://localhost:5000**.

### Option B — manual steps

```bash
# 1. Install and build the frontend
cd frontend
npm install
npm run build     # outputs into ../backend/public

# 2. Install backend deps and seed demo data
cd ../backend
npm install
npm run seed

# 3. Start the server (serves both the API and the built frontend)
npm start
```

Open **http://localhost:5000** — the Express server serves the React app and
the API from the same port.

### Demo accounts

The seed script creates two users with a few sample posts and comments:

| Email                | Password      |
|-----------------------|---------------|
| alice@example.com     | password123   |
| bob@example.com       | password123   |

### Development mode (hot reload)

Run the backend and frontend separately, with Vite proxying API calls:

```bash
# Terminal 1
cd backend
npm install
npm run dev          # nodemon, http://localhost:5000

# Terminal 2
cd frontend
npm install
npm run dev          # vite dev server, http://localhost:5173
```

Visit **http://localhost:5173** during development — it proxies `/api/*`
requests to the backend automatically (see `frontend/vite.config.js`).

## Environment variables

The backend reads from `backend/.env`:

```
PORT=5000
JWT_SECRET=change_this_to_a_long_random_secret_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**Change `JWT_SECRET` before deploying anywhere real.**

## API reference

All endpoints are prefixed with `/api`.

### Auth
| Method | Endpoint        | Auth | Description              |
|--------|-----------------|------|---------------------------|
| POST   | `/auth/register`| No   | Create an account         |
| POST   | `/auth/login`   | No   | Log in, get a JWT         |
| GET    | `/auth/me`      | Yes  | Get current user          |
| PUT    | `/auth/me`      | Yes  | Update your bio           |

### Posts
| Method | Endpoint              | Auth     | Description                  |
|--------|------------------------|----------|-------------------------------|
| GET    | `/posts`               | No       | List posts (search, pagination) |
| GET    | `/posts/mine`          | Yes      | List your own posts          |
| GET    | `/posts/:id`           | No       | Get one post with its comments |
| POST   | `/posts`               | Yes      | Create a post                |
| PUT    | `/posts/:id`           | Yes (owner) | Edit a post                |
| DELETE | `/posts/:id`           | Yes (owner) | Delete a post               |

### Comments
| Method | Endpoint                    | Auth        | Description           |
|--------|-------------------------------|-------------|------------------------|
| POST   | `/posts/:id/comments`        | Yes         | Add a comment to a post |
| PUT    | `/comments/:id`              | Yes (owner) | Edit your comment      |
| DELETE | `/comments/:id`              | Yes (owner) | Delete your comment    |

### Users
| Method | Endpoint              | Auth | Description                       |
|--------|------------------------|------|------------------------------------|
| GET    | `/users/:username`    | No   | Public profile + that user's posts |

All authenticated requests need an `Authorization: Bearer <token>` header.
The token is returned from `/auth/register` and `/auth/login`.

## Design notes

The frontend uses an editorial, "marginalia" visual identity — serif display
type for headlines, monospace for metadata (dates, usernames), and a color
accent stripe per post (assigned randomly at creation, like a magazine's
section color-coding). Comments render with a left-rule indent, intentionally
evoking handwritten notes in a margin.

## What to explore next

This is a solid foundation; natural next steps if you want to keep building:
- Rich text or Markdown support for post content
- Likes/reactions on posts or comments
- Tags/categories and filtering
- Image uploads for post cover images
- Pagination for comments on very active posts
- Email verification on registration
- Rate limiting on auth endpoints
