# SkillNest Backend

The SkillNest backend is an Express API backed by MongoDB and implemented with
ES modules.

## Requirements

- Node.js
- MongoDB connection string

## Setup

From the `backend` directory, install dependencies:

```bash
npm ci
```

Copy `.env.example` to `.env` in the `backend` directory and set the values:

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/skillnest
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
JWT_EXPIRES_IN=7d
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

Start the API with:

```bash
npm start
```

The server reads `backend/.env` first and also loads any values not already set
from the legacy `backend/src/.env` location. Environment variables already
provided by the hosting platform take precedence over both files. Keep secrets
out of source control; only edit your local `.env`, not `.env.example`.

The server connects to MongoDB before it starts listening and binds to the
platform-provided `PORT` (or `5000` locally). `CLIENT_URL` is the frontend
origin allowed by CORS. Multiple exact origins can be comma-separated, for
example `https://skillnest.example,https://preview.skillnest.example`.

To create or update an administrator account, provide `ADMIN_EMAIL` and
`ADMIN_PASSWORD` (at least 12 characters), optionally set `ADMIN_NAME`, then
run:

```bash
node src/seedAdmin.js
```

The admin variables are needed only when running the seeder and are not
required by the API server.

## Base URLs

| Purpose | URL |
| --- | --- |
| API origin | `http://localhost:5000` |
| API prefix | `http://localhost:5000/api` |
| Health check | `http://localhost:5000/api/health` |

JSON request bodies should use `Content-Type: application/json`. Authenticated
endpoints require the token returned by registration or login:

```http
Authorization: Bearer <token>
```

## Endpoints

### General and authentication

| Method | URL | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API welcome response |
| `GET` | `/api/health` | Public | API health status |
| `POST` | `/api/auth/register` | Public | Register a student |
| `POST` | `/api/auth/login` | Public | Log in |
| `GET` | `/api/auth/me` | Authenticated | Get the current user |

Registration body:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "minimum-8-characters"
}
```

Login body:

```json
{
  "email": "student@example.com",
  "password": "your-password"
}
```

Registration creates a student account. To create an administrator, use the
seed command above.

### Courses

| Method | URL | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/courses` | Public | List published courses |
| `GET` | `/api/courses/featured` | Public | List featured published courses |
| `GET` | `/api/courses/:id` | Public | Get a published course |

`GET /api/courses` supports these optional query parameters:

| Parameter | Description |
| --- | --- |
| `search` | Text search |
| `category` | Filter by category |
| `level` | Filter by course level |
| `format` | Filter by course format |
| `minPrice`, `maxPrice` | Filter by price range |
| `sort` | `popular`, `price-low`, `price-high`, or `rating` |
| `page` | Page number; defaults to `1` |
| `limit` | Results per page; defaults to `9`, maximum `50` |

### Administrator course management

All administrator course-management endpoints require an administrator token.

| Method | URL | Description |
| --- | --- | --- |
| `GET` | `/api/admin/courses` | List all courses |
| `POST` | `/api/admin/courses` | Create a course |
| `PUT` | `/api/admin/courses/:id` | Update a course |
| `DELETE` | `/api/admin/courses/:id` | Delete a course |

The administrator course list accepts optional `status`, `search`, `page`, and
`limit` query parameters. `page` defaults to `1`; `limit` defaults to `10` and
is capped at `50`.

### Student dashboard

| Method | URL | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard` | Authenticated student | Get dashboard statistics, recent activity, and continue-learning course |

### Enrollments and learning progress

All enrollment endpoints require authentication. Enrollment and progress
operations are restricted to the signed-in student's own records.

| Method | URL | Description |
| --- | --- | --- |
| `POST` | `/api/enrollments/:courseId` | Enroll in a published free course |
| `GET` | `/api/enrollments/my` | List the current student's enrollments |
| `GET` | `/api/enrollments/:id` | Get one of the current student's enrollments |
| `PATCH` | `/api/enrollments/:id/progress` | Update completed lessons |

Progress update body:

```json
{
  "completedLessons": 2
}
```

The progress endpoint calculates the percentage from the course curriculum.

## Runtime behavior

- CORS allows the exact origin or comma-separated origins in `CLIENT_URL` and
  credentials. Production requires valid HTTPS origins and a `JWT_SECRET` of
  at least 32 characters.
- API requests are limited to 100 per 15-minute window.
- Security headers are set with Helmet.
- Request bodies are limited to 10 MB.
- Morgan request logging is enabled when `NODE_ENV=development`.

## Deploy to Render

The repository-root `render.yaml` defines the backend as a Render web service.
In Render, create a Blueprint from this repository and provide these values
when prompted:

| Variable | Value |
| --- | --- |
| `MONGO_URI` | Production MongoDB connection string |

The Blueprint sets `CLIENT_URL` to the deployed SkillNest Vercel origin,
generates `JWT_SECRET`, sets `NODE_ENV=production`, and configures the health
check at `/api/health` plus the `npm ci` / `npm start` commands. If the Vercel
domain changes, update `CLIENT_URL` in `render.yaml` and Render's environment
settings to the exact HTTPS origin (without a path or trailing slash). Set
`JWT_EXPIRES_IN` only if you need a value other than the Blueprint's `7d`.

Before deploying, create a MongoDB database and allow connections from Render
in the database provider's network-access settings. Keep the database URI and
all secrets in Render's environment settings, never in the repository. Verify
the service health check at `https://<your-render-service>.onrender.com/api/health`.

Set Vercel's `VITE_API_URL` to the actual Render service URL with `/api`
appended, for example `https://<your-render-service>.onrender.com/api`. Set
Render's `CLIENT_URL` to the actual Vercel origin. If either URL changes,
update the corresponding environment variable and redeploy/restart the
affected service. Preview deployments require adding their exact HTTPS origins
to `CLIENT_URL`.
