# SkillNest – Online Learning Management Platform

SkillNest is a MERN-stack-based online learning platform designed to provide students with an organized and interactive learning experience. It allows students to explore courses, enroll in courses, access learning materials, track their learning progress, and manage their educational activities.

The platform also provides an administrative dashboard through which administrators can create, manage, publish, and monitor courses and curriculum.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Application Routes](#application-routes)
- [API Endpoints](#api-endpoints)
- [Database Models](#database-models)
- [Authentication and Security](#authentication-and-security)
- [Course Enrollment and Progress Tracking](#course-enrollment-and-progress-tracking)
- [Deployment](#deployment)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

SkillNest provides a centralized platform where students can discover and access educational courses.

The platform consists of two major interfaces:

**1. Student Interface**

Students can:
- Register and log in securely.
- Explore available courses.
- Search and filter courses.
- View detailed course information.
- Enroll in free courses.
- Access enrolled course content.
- Watch video lessons.
- Track course completion progress.
- Continue learning from their dashboard.

**2. Admin Interface**

Administrators can:
- Access a dedicated admin dashboard.
- View platform statistics.
- Create and manage courses.
- Edit and delete existing courses.
- Organize courses into modules and lessons.
- Add video URLs and learning materials.
- Configure course pricing and details.
- Save courses as drafts.
- Publish courses.
- Manage course visibility and featured status.

---

## Objectives

The primary objectives of SkillNest are:

1. Provide a user-friendly online learning environment.
2. Simplify course discovery and enrollment.
3. Allow administrators to manage educational content.
4. Organize learning content into modules and lessons.
5. Track student learning progress automatically.
6. Provide role-based access control.
7. Build a scalable and maintainable MERN-stack application.

---

## Key Features

### 1. Homepage

- Modern and responsive user interface.
- Featured courses.
- Course categories.
- Course search.
- Platform information.
- Testimonials and call-to-action sections.

### 2. User Authentication

- Student registration.
- User login and logout.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- Role-based authorization.

### 3. Course Catalog

- Display available published courses.
- Search courses.
- Filter by category and level.
- Sort course listings.
- Pagination.
- Course detail navigation.
- Wishlist functionality using browser local storage.

### 4. Course Details

- Course description.
- Instructor information.
- Course category and level.
- Course duration.
- Course pricing.
- Skills and learning outcomes.
- Prerequisites.
- Course curriculum.
- Enrollment functionality.

### 5. Student Dashboard

- Student learning statistics.
- Enrolled courses.
- Learning progress.
- Recent activity.
- Continue Learning functionality.
- Access to enrolled courses.

### 6. Student Learning Interface

- Display course modules.
- Display individual lessons.
- Video lesson support.
- Lesson descriptions and content.
- Free lesson preview support.
- Module expansion and navigation.
- Lesson completion tracking.
- Automatic progress calculation.
- Resume learning through enrolled course access.

### 7. Admin Dashboard

- Overview of platform activity.
- Course statistics.
- Enrollment information.
- Course management navigation.
- Administrative interface.

### 8. Course Creation and Curriculum Management

Administrators can create and manage complete courses.

Course information includes:

- Course title.
- Description.
- Instructor name.
- Instructor biography.
- Category.
- Difficulty level.
- Course format.
- Duration.
- Price.
- Original price.
- Thumbnail.
- Skills.
- Learning outcomes.
- Prerequisites.
- Featured course status.

Curriculum management includes:

- Create modules.
- Add lessons to modules.
- Set lesson duration.
- Add lesson descriptions.
- Add lesson content.
- Add video URLs.
- Configure free lesson previews.

### 9. Enrollment Management

- Student course enrollment.
- Prevent duplicate enrollments.
- Enrollment status management.
- Student-specific enrollment listing.
- Course progress tracking.

**Note:** Free course enrollment is currently supported. Paid course enrollment is blocked until payment gateway integration is implemented.

---

## User Roles

SkillNest currently supports two user roles.

| Feature | Student | Admin |
|---|---|---|
| Register | Yes | Admin account setup |
| Login | Yes | Yes |
| Browse Courses | Yes | Yes |
| View Course Details | Yes | Yes |
| Enroll in Free Courses | Yes | No |
| Access Learning Dashboard | Yes | No |
| Track Learning Progress | Yes | No |
| Create Courses | No | Yes |
| Edit Courses | No | Yes |
| Delete Courses | No | Yes |
| Manage Curriculum | No | Yes |
| Access Admin Dashboard | No | Yes |

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | User interface development |
| Vite | Frontend development and build tool |
| JavaScript | Application logic |
| React Router DOM | Client-side navigation |
| Axios | API communication |
| Lucide React | Icons |
| CSS | Styling and responsive layouts |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JSON Web Token | Authentication |
| bcrypt | Password hashing |
| Helmet | HTTP security headers |
| CORS | Cross-origin request handling |
| Express Rate Limit | Request rate limiting |
| Morgan | HTTP request logging |

### Development and Deployment

| Tool | Purpose |
|---|---|
| Git | Version control |
| GitHub | Source code hosting |
| MongoDB Atlas | Cloud database hosting |
| Render | Backend deployment |
| Vercel | Frontend deployment |

---

## Project Architecture

SkillNest follows a client-server architecture.

```text
                    STUDENT / ADMIN
                           |
                           |
                           v
                  REACT FRONTEND
                    (Vite + React)
                           |
                           |
                     Axios Requests
                           |
                           v
                  EXPRESS BACKEND
                     (Node.js)
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
          Auth API      Course API    Enrollment API
             |             |             |
             +-------------+-------------+
                           |
                           v
                    MONGODB DATABASE
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
           Users         Courses      Enrollments
```

### Application Workflow

1. A user opens the SkillNest frontend.
2. The user registers or logs in.
3. The backend validates credentials.
4. JWT authentication is used to authorize protected requests.
5. Students browse and enroll in available courses.
6. Administrators create and manage courses.
7. Course and enrollment information is stored in MongoDB.
8. Students access lessons and update their learning progress.

---

## Project Structure

```text
SkillNest/
│
├── backend/
│   │
│   ├── config/
│   │
│   ├── controllers/
│   │
│   ├── middleware/
│   │
│   ├── models/
│   │
│   ├── routes/
│   │
│   ├── utils/
│   │
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   │
│   └── Skillnestsfront/
│       │
│       ├── public/
│       │
│       ├── src/
│       │   │
│       │   ├── assets/
│       │   │
│       │   ├── components/
│       │   │
│       │   ├── context/
│       │   │
│       │   ├── pages/
│       │   │   ├── admin/
│       │   │   ├── auth/
│       │   │   ├── public/
│       │   │   └── student/
│       │   │
│       │   ├── services/
│       │   │
│       │   ├── App.jsx
│       │   └── main.jsx
│       │
│       ├── index.html
│       ├── package.json
│       ├── vite.config.js
│       └── .env
│
├── .gitignore
└── README.md
```

*Note: This is the logical project structure. Some folders may differ depending on your actual implementation.*

---

## Installation and Setup

Follow these steps to run SkillNest locally.

### Prerequisites

Install the following:

- Node.js and npm.
- MongoDB Atlas account or local MongoDB.
- Git.
- Code editor such as Visual Studio Code.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project:

```bash
cd SkillNest
```

### Step 2: Setup Backend

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory.

Configure the required environment variables as described below.

Start the backend:

```bash
npm start
```

If your project uses a development script:

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5000
```

### Step 3: Setup Frontend

Open another terminal.

Navigate to:

```bash
cd frontend/Skillnestsfront
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory.

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend should be available at:

```text
http://localhost:5173
```

### Step 4: Access the Application

Open your browser:

```text
http://localhost:5173
```

The backend and frontend should both be running.

---

## Environment Variables

### Backend Environment Variables

Create:

`backend/.env`

Example:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

NODE_ENV=development

CLIENT_URL=http://localhost:5173
```

**Important:** Use the exact MongoDB environment variable name referenced in your backend configuration. If your code uses `MONGO_URI` instead of `MONGODB_URI`, configure that name instead.

### Frontend Environment Variables

Create:

`frontend/Skillnestsfront/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

Never expose backend secrets or database credentials in frontend environment variables.

---

## Application Routes

### Public Routes

| Route | Description |
|---|---|
| `/` | Homepage |
| `/explore` | Course catalog |
| `/course/:id` | Course details |
| `/login` | Login |
| `/register` | Student registration |

### Student Routes

| Route | Description |
|---|---|
| `/dashboard` | Student dashboard |
| `/learn/:enrollmentId` | Student learning interface |

### Admin Routes

| Route | Description |
|---|---|
| `/admin` | Admin dashboard |
| `/admin/courses` | Course creation and management |

Routes are protected using authentication and role-based authorization.

---

## API Endpoints

Base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a student |
| POST | `/auth/login` | Authenticate user |
| GET | `/auth/me` | Get current user |

### Course APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/courses` | Get available courses |
| GET | `/courses/:id` | Get course details |
| GET | `/courses/featured` | Get featured courses |

### Admin Course Management APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/courses` | Get admin courses |
| POST | `/admin/courses` | Create a course |
| PUT | `/admin/courses/:id` | Update a course |
| DELETE | `/admin/courses/:id` | Delete a course |

These endpoints require admin authorization.

### Enrollment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/enrollments/:courseId` | Enroll in a course |
| GET | `/enrollments/my` | Get current user's enrollments |
| GET | `/enrollments/:id` | Get enrollment details |
| PATCH | `/enrollments/:id/progress` | Update course progress |

### Dashboard API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Get student dashboard data |

---

## Database Models

SkillNest uses MongoDB with Mongoose.

### 1. User Model

Stores user information.

Typical fields:

- Name.
- Email.
- Password (hashed).
- Role.
- Account timestamps.

### 2. Course Model

Stores course information.

Typical fields:

- Title.
- Description.
- Instructor.
- Category.
- Level.
- Duration.
- Price.
- Original price.
- Thumbnail.
- Format.
- Skills.
- Learning outcomes.
- Prerequisites.
- Featured status.
- Course status.
- Curriculum.

### 3. Curriculum Structure

Each course contains modules, and each module contains lessons.

```text
Course
  |
  +-- Module 1
  |     |
  |     +-- Lesson 1
  |     +-- Lesson 2
  |     +-- Lesson 3
  |
  +-- Module 2
        |
        +-- Lesson 1
        +-- Lesson 2
```

Lesson information can include:

- Title.
- Duration.
- Description.
- Content.
- Video URL.
- Preview status.

### 4. Enrollment Model

Stores student enrollment information.

Typical fields:

- Student reference.
- Course reference.
- Enrollment date.
- Status.
- Progress.
- Completed lessons.
- Last accessed date.

The enrollment model uses a unique compound index to prevent duplicate enrollment records for the same student and course.

---

## Authentication and Security

SkillNest implements several security mechanisms.

### Password Security

Passwords are hashed using bcrypt before being stored in MongoDB.

### JWT Authentication

JSON Web Tokens are used to authenticate users and authorize protected API requests.

### Role-Based Access Control

The application supports:

- Student authorization.
- Admin authorization.
- Protected frontend routes.
- Backend authorization middleware.

### Additional Security

- Helmet for HTTP security headers.
- CORS configuration.
- Express rate limiting.
- Server-side input validation.
- Environment variables for sensitive configuration.

---

## Course Enrollment and Progress Tracking

Students can enroll in published free courses.

The enrollment process:

1. Student selects a course.
2. Frontend sends an enrollment request.
3. Backend checks course availability.
4. Backend prevents duplicate enrollment.
5. Enrollment information is saved in MongoDB.
6. Student can access the learning interface.

### Progress Calculation

Course progress is calculated using the number of completed lessons.

```text
Progress (%) =
(Completed Lessons / Total Lessons) × 100
```

For example:

```text
Total Lessons: 20
Completed Lessons: 10

Progress = (10 / 20) × 100

Progress = 50%
```

When all lessons are completed, the enrollment status changes to completed.

---

## Deployment

The recommended deployment architecture is:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

### Deployment Steps

1. Push the project to GitHub.
2. Configure MongoDB Atlas network access.
3. Deploy the backend using Render.
4. Configure backend environment variables.
5. Configure backend CORS with the deployed frontend URL.
6. Deploy the frontend using Vercel.
7. Configure `VITE_API_URL` with the deployed backend API URL.
8. Configure React Router rewrites in Vercel.
9. Test authentication, course management, enrollment, and progress tracking.

### Production Environment Variables

Backend:

```env
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
NODE_ENV=production
CLIENT_URL=your_deployed_frontend_url
```

Frontend:

```env
VITE_API_URL=your_deployed_backend_api_url/api
```

Use the actual environment variable names required by your application.

---

## Future Enhancements

The following features can be added in future versions:

- Online payment gateway integration.
- Paid course enrollment.
- Course completion certificates.
- PDF and downloadable learning resources.
- Course reviews and ratings.
- Student discussion forums.
- Notifications and announcements.
- Instructor-specific dashboards.
- Live classes and scheduling.
- Advanced analytics.
- Email verification and password reset.
- Cloud-based video storage.
- Course recommendation system.
- Advanced admin reporting.

---

## Contributing

Contributions and suggestions are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Test your changes.
5. Commit your changes.
6. Submit a pull request.

---

## License

This project is developed for educational and learning purposes.

A formal open-source license can be added when the project distribution terms are decided.

---

## Project Information

**Project Name:** SkillNest  
**Project Type:** Online Learning Management Platform  
**Architecture:** MERN Stack  
**Frontend:** React.js + Vite  
**Backend:** Node.js + Express.js  
**Database:** MongoDB  

**Developed with the MERN Stack.**
