# SkillNest Frontend

The SkillNest frontend is a React single-page application built with Vite. It
provides public course discovery, student learning, and administrator course
management.

## Requirements

- Node.js and npm
- The SkillNest backend running locally or a reachable API URL

## Setup

From the `frontend/Skillnestsfront` directory, install dependencies and start
the Vite development server:

```bash
npm install
npm run dev
```

By default, Vite serves the app at `http://localhost:5173`.

The API base URL is configured with `VITE_API_URL`. The included local
configuration points to:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

To use a different backend, update `VITE_API_URL` in `.env`, or create a
`.env.local` file with the desired value. Restart Vite after changing
environment variables. Vite exposes `VITE_*` values to browser code, so do not
put secrets in them.

For backend setup and API endpoint details, see the
[backend README](../../backend/README.md).

## Available scripts

Run these commands from `frontend/Skillnestsfront`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Application routes

| Route | Access | Page |
| --- | --- | --- |
| `/` | Public | Home page with featured courses |
| `/catalog` | Public | Search and filter the course catalog |
| `/course/:id` | Public | Course details and enrollment |
| `/login` | Public | Sign in |
| `/register` | Public | Create a student account |
| `/student/dashboard` | Student | Learning progress and enrolled courses |
| `/dashboard` | Redirect | Redirects to `/student/dashboard` |
| `/learn/:enrollmentId` | Student | Course lessons and progress |
| `/admin/dashboard` | Admin | Course overview and administration |
| `/admin/courses` | Admin | Create, edit, publish, and delete courses |

Student and administrator routes require authentication and the matching role.

## Frontend behavior

- Axios requests use `VITE_API_URL`; the API client adds the saved JWT as a
  Bearer token when present.
- Authentication state is managed by `AuthContext`. Registration and login
  store the token in browser `localStorage`.
- Course catalog wishlists are also stored in `localStorage`.
- Course catalog, course details, enrollment, student learning, and
  administrator pages load data from the backend API.
- The home page uses bundled images from `src/assets/`.

## Project structure

```text
src/
  components/
    common/       Shared brand and route components
    courses/      Course UI components
    layout/       Navigation and footer
  context/        Authentication state
  pages/
    admin/        Admin dashboard and course management
    auth/         Login and registration
    public/       Home, catalog, and course details
    student/      Student dashboard and learning player
  services/       Axios API client
  assets/         Images and other bundled assets
```
