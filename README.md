# Task Management Application

A full-stack task management application built with **React, NestJS, MongoDB, and JWT authentication**.

The application allows authenticated users to create, manage, search, filter, sort, update, and delete their personal tasks. It also includes pagination, task statistics, validation, and email notifications.

---

## 🚀 Features

### 🔐 Authentication

* User registration
* User login
* JWT-based authentication
* Protected task APIs
* User-specific task access
* Automatic redirect to login when JWT is missing or invalid
* Logout functionality

### 📝 Task Management

* Create tasks
* View tasks
* View a single task
* Edit/update tasks
* Delete tasks
* User-specific task ownership
* Task title validation
* Task description support

### 📊 Task Status

Tasks support three statuses:

* `todo`
* `in-progress`
* `completed`

The dashboard displays status badges for each task.

### 🎯 Task Priority

Tasks support three priority levels:

* `low`
* `medium`
* `high`

Priority is displayed using badges in the dashboard.

### 🔎 Search

Users can search tasks by:

* Task title
* Task description

Search is handled by the backend using MongoDB queries.

### 🔽 Filtering

Tasks can be filtered by:

* Status
* Priority

### ↕️ Sorting

Tasks can be sorted by:

* Created date
* Title
* Priority
* Status

Both ascending and descending sorting are supported.

### 📄 Pagination

The backend supports server-side pagination.

Default configuration:

```text
Page size: 10 tasks
```

The frontend provides:

* Previous button
* Next button
* Current page
* Total pages

### 📈 Task Statistics

The dashboard provides global statistics for the authenticated user:

* Total Tasks
* To Do
* In Progress
* Completed

Statistics are calculated from the backend using MongoDB count queries.

### 📧 Email Notifications

Email notification support is implemented through the NestJS email module.

Current notifications include:

* Task created confirmation
* Task completed notification

Completion notification is sent when a task changes from another status to `completed`.

### 🛡️ Authorization & Data Isolation

Every task operation is associated with the authenticated user.

Users can only:

* View their own tasks
* Update their own tasks
* Delete their own tasks

Task queries use the authenticated user's ID to prevent access to other users' tasks.

### ⚠️ Error Handling

The application handles:

* Invalid authentication
* Missing tasks
* Validation errors
* Failed API requests
* Failed task creation
* Failed task updates
* Failed task deletion
* Server connection errors

### ⏳ Loading & Success States

The frontend provides:

* Loading indicator
* Saving state
* Deleting state
* Success messages
* Error messages
* Confirmation before deleting a task

### 🎨 Dashboard UI

The dashboard includes:

* Task statistics
* Create/Edit task form
* Search and filtering
* Sorting controls
* Task list
* Edit button
* Delete button
* Pagination
* Logout button
* Responsive grid-based layout

---

# 🏗️ Architecture

```text
                    ┌─────────────────────┐
                    │      React UI       │
                    │   Vite Frontend     │
                    └──────────┬──────────┘
                               │
                               │ HTTP / REST API
                               │ JWT Bearer Token
                               ▼
                    ┌─────────────────────┐
                    │     NestJS API      │
                    │      Backend        │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
                ▼              ▼              ▼
          Auth Module    Tasks Module    Email Module
                │              │              │
                │              ▼              │
                │         Mongoose             │
                │              │              │
                └──────────────┼──────────────┘
                               ▼
                         MongoDB Database
```

---

# 🛠️ Technology Stack

## Frontend

* React
* Vite
* JavaScript
* React Router
* Fetch API
* HTML5
* CSS / Inline React styles

## Backend

* NestJS
* TypeScript
* REST APIs
* JWT
* Passport
* class-validator
* Mongoose
* MongoDB
* Email service

## Database

* MongoDB
* MongoDB Atlas or local MongoDB

## Development Tools

* Git
* GitHub
* VS Code
* Postman
* npm

---

# 📁 Project Structure

```text
task-management-mern/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── tasks/
│   │   ├── auth/
│   │   └── ...
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
│
├── backend-nest/
│   ├── src/
│   │   ├── auth/
│   │   │   ├── guards/
│   │   │   ├── dto/
│   │   │   └── ...
│   │   │
│   │   ├── tasks/
│   │   │   ├── dto/
│   │   │   │   ├── create-task.dto.ts
│   │   │   │   └── update-task.dto.ts
│   │   │   ├── schemas/
│   │   │   │   └── task.schema.ts
│   │   │   ├── tasks.controller.ts
│   │   │   ├── tasks.service.ts
│   │   │   └── tasks.module.ts
│   │   │
│   │   ├── email/
│   │   ├── app.module.ts
│   │   └── main.ts
│   │
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

---

# 🔌 API Endpoints

## Authentication

### Register

```http
POST /auth/register
```

### Login

```http
POST /auth/login
```

---

# Tasks API

All task endpoints require:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Create Task

```http
POST /tasks
```

Example:

```json
{
  "title": "Complete project",
  "description": "Finish the task management project",
  "status": "todo",
  "priority": "high"
}
```

### Get Tasks

```http
GET /tasks
```

### Search

```http
GET /tasks?search=project
```

### Filter by Status

```http
GET /tasks?status=completed
```

### Filter by Priority

```http
GET /tasks?priority=high
```

### Pagination

```http
GET /tasks?page=1&limit=10
```

### Sorting

```http
GET /tasks?sortBy=createdAt&sortOrder=desc
```

### Combined Query

```http
GET /tasks?status=todo&priority=high&search=project&page=1&limit=10&sortBy=createdAt&sortOrder=desc
```

### Get Single Task

```http
GET /tasks/:id
```

### Update Task

```http
PUT /tasks/:id
```

Example:

```json
{
  "status": "completed",
  "priority": "high"
}
```

### Delete Task

```http
DELETE /tasks/:id
```

### Statistics

```http
GET /tasks/statistics
```

Example response:

```json
{
  "total": 10,
  "todo": 4,
  "inProgress": 3,
  "completed": 3
}
```

---

# ⚙️ Environment Variables

Create a `.env` file inside the backend:

```env
PORT=5001

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

EMAIL_HOST=your_email_host
EMAIL_PORT=587
EMAIL_USER=your_email_username
EMAIL_PASSWORD=your_email_password
EMAIL_FROM=your_email_address

FRONTEND_URL=http://localhost:5173
```

## `.env.example`

Create:

```text
backend-nest/.env.example
```

with:

```env
PORT=5001

MONGODB_URI=

JWT_SECRET=

EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASSWORD=
EMAIL_FROM=

FRONTEND_URL=http://localhost:5173

# Optional external integrations
FILE_API_KEY=
WEATHER_API_KEY=
```

> Never commit the real `.env` file or API keys to GitHub.

---

# 🧪 Local Setup

## 1. Clone Repository

```bash
git clone https://github.com/Mamillapavan/task-management-mern.git
```

```bash
cd task-management-mern
```

---

# 2. Backend Setup

```bash
cd backend-nest
```

Install dependencies:

```bash
npm install
```

Create your environment file:

```text
.env
```

Add the required environment variables.

Start the backend:

```bash
npm run start:dev
```

Backend will run on:

```text
http://localhost:5001
```

---

# 3. Frontend Setup

Open another terminal:

```bash
cd task-management-mern/frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend will run on:

```text
http://localhost:5173
```

---

# 🧪 Testing

The API can be tested using Postman.

Recommended testing flow:

```text
1. Register user
       ↓
2. Login
       ↓
3. Copy JWT token
       ↓
4. Send Bearer token
       ↓
5. Create task
       ↓
6. Get tasks
       ↓
7. Search / filter / sort
       ↓
8. Update task
       ↓
9. Mark task completed
       ↓
10. Delete task
```

---

# 🔐 Security

The application uses JWT authentication for protected endpoints.

Important security practices:

* JWT authentication
* Password authentication through the auth module
* Protected task routes
* User-specific task queries
* DTO validation
* Environment variables for secrets
* `.env` excluded from Git

---

# 🚀 Deployment

## Frontend

The frontend is designed to be deployed on:

```text
Vercel
```

Before deployment, update the frontend API URL from:

```javascript
const API_URL = "http://localhost:5001";
```

to the deployed backend URL.

For production, it is recommended to use an environment variable such as:

```env
VITE_API_URL=https://your-backend-url
```

---

## Backend

The NestJS backend can be deployed using:

* Render
* Railway
* Fly.io

The deployed backend must be publicly reachable by the Vercel frontend.

Example:

```text
Frontend
https://your-project.vercel.app

        ↓

Backend
https://your-backend.onrender.com

        ↓

MongoDB Atlas
```

---

# ☁️ Database

MongoDB is used for persistent task and user data.

The application uses Mongoose schemas.

Task model includes:

```text
title
description
status
priority
dueDate
location
attachments
user
createdAt
updatedAt
```

---

# 📧 Email Architecture

The backend contains a dedicated email module.

Task creation:

```text
Create Task
     ↓
Save Task
     ↓
Find User
     ↓
Send Task Created Email
```

Task completion:

```text
Update Task
     ↓
Check old status
     ↓
Status changed to completed?
     ↓
Yes
     ↓
Send completion email
```

---

# 📌 Current Task Status Values

The application uses:

```text
todo
in-progress
completed
```

Priority values:

```text
low
medium
high
```

---

# 📊 Current Feature Summary

| Feature                 | Status |
| ----------------------- | ------ |
| User Registration       | ✅      |
| User Login              | ✅      |
| JWT Authentication      | ✅      |
| Protected Routes        | ✅      |
| Create Task             | ✅      |
| View Tasks              | ✅      |
| View Single Task        | ✅      |
| Edit Task               | ✅      |
| Delete Task             | ✅      |
| Task Status             | ✅      |
| Task Priority           | ✅      |
| Search                  | ✅      |
| Status Filter           | ✅      |
| Priority Filter         | ✅      |
| Sorting                 | ✅      |
| Pagination              | ✅      |
| Global Statistics       | ✅      |
| Email Notifications     | ✅      |
| User-specific Tasks     | ✅      |
| DTO Validation          | ✅      |
| Loading States          | ✅      |
| Error Handling          | ✅      |
| Success Messages        | ✅      |
| Delete Confirmation     | ✅      |
| Logout                  | ✅      |
| Frontend Deployment     | ⏳      |
| Backend Deployment      | ⏳      |
| `.env.example`          | ⏳      |
| File API Integration    | ⏳      |
| Weather API Integration | ⏳      |

---

# 🧠 Architecture Notes

The application follows a modular full-stack architecture.

### Frontend

React is responsible for:

* UI rendering
* Form management
* Authentication state
* Task display
* Search and filter controls
* Pagination controls
* API communication

### Backend

NestJS is responsible for:

* Authentication
* Authorization
* DTO validation
* Business logic
* REST API endpoints
* Database operations
* Email notifications

### Database

MongoDB stores:

* Users
* Tasks

### Authentication

JWT tokens are used to authenticate requests.

The frontend sends:

```http
Authorization: Bearer <token>
```

The backend validates the token before allowing access to protected task routes.

---

# ⚖️ Trade-offs

A few implementation trade-offs were made to keep the project simple and maintainable.

### Frontend API URL

The current development version uses a local backend URL.

For production, this should be moved to a Vite environment variable.

### Task Statistics

Statistics are calculated using a dedicated backend statistics endpoint so that counts are not limited to the currently displayed pagination page.

### Email Notifications

Email sending is integrated into the task service. For a larger production system, email delivery could be moved to a background queue so task creation/update requests do not wait for email delivery.

### Pagination

Pagination is handled on the backend rather than loading every task into the browser. This improves scalability for larger task collections.

---

# 🔮 What I Would Improve With More Time

With additional development time, I would add:

* Production-ready environment configuration
* Automated CI/CD pipeline
* Unit and integration test coverage
* Docker support
* Background job queue for email notifications
* File upload and attachment storage
* Weather API integration if required by the product
* Better frontend component separation
* Centralized API client
* Refresh token authentication
* Rate limiting
* API documentation with Swagger
* Advanced task analytics
* Due-date reminders
* Calendar view
* Drag-and-drop task management
* Production monitoring and logging

---

# 🐳 Future Docker Architecture

A production Docker setup could contain:

```text
                 ┌──────────────┐
                 │   Frontend   │
                 │    React     │
                 └──────┬───────┘
                        │
                        ▼
                 ┌──────────────┐
                 │   Backend    │
                 │   NestJS     │
                 └──────┬───────┘
                        │
             ┌──────────┴──────────┐
             ▼                     ▼
       ┌───────────┐        ┌────────────┐
       │  MongoDB  │        │ Email/API  │
       └───────────┘        └────────────┘
```

---

# 📷 Application Flow

```text
Register
   ↓
Login
   ↓
JWT Token
   ↓
Dashboard
   ↓
Create Task
   ↓
Manage Tasks
   ├── Search
   ├── Filter
   ├── Sort
   ├── Pagination
   ├── Edit
   └── Delete
```

---

# 📈 Future Improvements

The project can be extended into a more complete productivity platform with:

* Team task management
* Task assignment
* Roles and permissions
* Admin dashboard
* Real-time notifications
* File attachments
* Calendar integration
* Task reminders
* Activity history
* Audit logs
* Analytics dashboard

---

# 👨‍💻 Author

**Pavan Mamilla**

Full Stack Developer

Technologies:

```text
React
NestJS
Node.js
TypeScript
JavaScript
MongoDB
Mongoose
JWT
REST API
Git
GitHub
```

---

# 🔗 Project Links

### GitHub

Add your repository URL here:

```text
https://github.com/Mamillapavan/task-management-mern
```

### Live Frontend

Add your Vercel URL after deployment:

```text
https://your-project.vercel.app
```

### Live Backend

Add your deployed backend URL after deployment:

```text
https://your-backend-url
```

---

# 📄 License

This project is created for learning, development, and demonstration purposes.
