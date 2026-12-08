# SkillNest Backend

The SkillNest backend is an Express API backed by MongoDB and implemented with
ES modules.

## Requirements

- Node.js
- MongoDB connection string

## Setup

From the `backend` directory, install dependencies:

```bash
npm install
```

Create a `.env` file in the `backend` directory:

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=
MONGO_URI=
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=
```

Start the API:

```bash
node src/server.js
```

The server connects to MongoDB before it starts listening. The default API
origin is `http://localhost:5000`; set `PORT` to use another port. The frontend
development origin defaults to `http://localhost:5173` and can be changed with
`CLIENT_URL`.

To create or update an administrator account, provide `ADMIN_EMAIL` and
`ADMIN_PASSWORD` (at least 12 characters), optionally set `ADMIN_NAME`, then
run:

```bash
node src/seedAdmin.js
```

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

- CORS allows the configured `CLIENT_URL` and credentials.
- API requests are limited to 100 per 15-minute window.
- Security headers are set with Helmet.
- Request bodies are limited to 10 MB.
- Morgan request logging is enabled when `NODE_ENV=development`.
