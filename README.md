# Task Management Application

A full-stack task management application built with React, NestJS, MongoDB, and JWT authentication.

Users can register and log in securely, then create, update, search, filter, sort, paginate, and delete their own tasks.

## 🚀 Live Demo

Frontend:
https://vercel.com/mamilla-pavan/task-management-mern

Backend API:
https://task-management-mern-c1ge.onrender.com

GitHub:
https://github.com/Mamillapavan/task-management-mern

## ✨ Features

### Authentication

* User registration and login
* JWT-based authentication
* Protected task APIs
* User-specific task access
* Logout functionality

### Task Management

* Create, view, update, and delete tasks
* Task status: `todo`, `in-progress`, `completed`
* Task priority: `low`, `medium`, `high`
* Due date and task details
* User-specific task ownership

### Search, Filter & Sort

* Search by task title and description
* Filter by status and priority
* Sort by title, status, priority, and creation date
* Ascending and descending sorting

### Pagination & Statistics

* Server-side pagination
* Previous/Next page navigation
* Total task count
* To-do, in-progress, and completed task counts

### Email Notifications

* Task creation email notification
* Task completion email notification

### Validation & Error Handling

* Request validation using `class-validator`
* Authentication and authorization checks
* API error handling
* Loading and success states
* Delete confirmation

## 🛠️ Tech Stack

**Frontend**

* React
* Vite
* JavaScript
* React Router
* Fetch API
* CSS

**Backend**

* NestJS
* TypeScript
* REST API
* JWT
* Passport
* Mongoose
* class-validator
* Nodemailer

**Database**

* MongoDB
* MongoDB Atlas

**Tools**

* Git
* GitHub
* VS Code
* Postman

## 🏗️ Project Structure

text
task-management-mern/
│
├── frontend/          # React + Vite frontend
│
├── backend-nest/      # NestJS REST API
│   └── src/
│       ├── auth/
│       ├── tasks/
│       ├── email/
│       ├── app.module.ts
│       └── main.ts
│
├── .gitignore
└── README.md


## 🔌 API Endpoints

### Authentication

http
POST /auth/register
POST /auth/login


### Tasks

http
POST   /tasks
GET    /tasks
GET    /tasks/:id
PUT    /tasks/:id
DELETE /tasks/:id
GET    /tasks/statistics


Task APIs require:

http
Authorization: Bearer <JWT_TOKEN>


The tasks API also supports search, filtering, sorting, and pagination.

Example:

http
GET /tasks?status=todo&priority=high&page=1&limit=10


## ⚙️ Local Setup

### 1. Clone the repository

bash
git clone https://github.com/Mamillapavan/task-management-mern.git
cd task-management-mern


### 2. Start Backend

bash
cd backend-nest
npm install
npm run start:dev


Backend:

text
http://localhost:5001


### 3. Start Frontend

Open another terminal:

bash
cd frontend
npm install
npm run dev


Frontend:

text
http://localhost:5173


## 🔐 Environment Variables

Create a `.env` file inside `backend-nest`:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email
EMAIL_PASSWORD=your_email_app_password
```

Never commit `.env` or real credentials to GitHub.

## ☁️ Deployment

The application is deployed using separate frontend and backend services.

text
React + Vite
     │
     ▼
  Vercel
     │
     │ REST API
     ▼
 NestJS
     │
     ▼
Render
     │
     ▼
MongoDB Atlas
```

### Deployment

Frontend: Vercel
Backend: Render
Database: MongoDB Atlas

## 📊 Feature Status

| Feature                     | Status |
| --------------------------- | ------ |
| Registration                | ✅      |
| Login & JWT Authentication  | ✅      |
| Protected Routes            | ✅      |
| Create Task                 | ✅      |
| View Tasks                  | ✅      |
| Update Task                 | ✅      |
| Delete Task                 | ✅      |
| Search                      | ✅      |
| Filtering                   | ✅      |
| Sorting                     | ✅      |
| Pagination                  | ✅      |
| Task Statistics             | ✅      |
| Email Notifications         | ✅      |
| User-specific Tasks         | ✅      |
| Validation & Error Handling | ✅      |
| Frontend Deployment         | ✅      |
| Backend Deployment          | ✅      |

## 👨‍💻 Author

Pavan Mamilla

Full Stack Developer

Built with React, NestJS, TypeScript, MongoDB, JWT, and REST APIs.
