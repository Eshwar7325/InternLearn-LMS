# 🎓 InternLearn - Learning Management System

<div align="center">

![InternLearn](https://img.shields.io/badge/InternLearn-LMS-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)

**A comprehensive Learning Management System for managing internship courses, student progress, and certifications.**

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [User Roles](#user-roles)
- [AI Tools Used](#ai-tools-used)
- [How AI Was Used](#how-ai-was-used)
- [AI Productivity Reflection](#ai-productivity-reflection)

---

## 🌟 Overview

**InternLearn** is a full-stack Learning Management System (LMS) designed to facilitate online learning for internship programs. It provides a platform where mentors can create and manage courses, students can enroll and track their progress, and administrators can oversee the entire system.

---

## 📸 Screenshots

### Login Page
<div align="center">
<img src="screenshots/login.png" alt="Login Page" width="800"/>
<p><em>Clean and modern login interface with email and password authentication</em></p>
</div>

### Student Dashboard
<div align="center">
<img src="screenshots/student-dashboard.png" alt="Student Dashboard" width="800"/>
<p><em>Student dashboard showing enrolled courses, progress statistics, and course completion status</em></p>
</div>

---

## ✨ Features

### 👨‍🎓 Student Features
- View assigned courses and track progress
- Access course chapters with video/image content
- Sequential chapter completion (unlock chapters progressively)
- Receive certificates upon course completion
- Dashboard with progress statistics

### 👨‍🏫 Mentor Features
- Create and manage courses
- Add/edit/delete chapters with multimedia content
- Assign students to courses
- Track student progress
- View course analytics

### 👨‍💼 Admin Features
- User management (approve/delete users)
- View all users by role (students, mentors, admins)
- System-wide oversight
- User role management

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 19.2** | UI Library |
| **TypeScript 5.9** | Type Safety |
| **Vite 7.2** | Build Tool & Dev Server |
| **React Router 7.11** | Client-side Routing |
| **Tailwind CSS 4.1** | Styling |
| **Axios** | HTTP Client |
| **Lucide React** | Icons |
| **React Hot Toast** | Notifications |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime Environment |
| **Express 4.18** | Web Framework |
| **TypeScript** | Type Safety |
| **Supabase** | PostgreSQL Database |
| **JWT** | Authentication |
| **bcryptjs** | Password Hashing |
| **PDFKit** | Certificate Generation |
| **CORS** | Cross-Origin Requests |

---

## 📁 Project Structure

```
InternLearn - Project/
├── README.md
├── InternLearn/                    # Frontend Application
│   ├── src/
│   │   ├── components/             # Reusable UI Components
│   │   │   ├── Layout.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx     # Authentication Context
│   │   ├── pages/
│   │   │   ├── admin/              # Admin Pages
│   │   │   ├── auth/               # Login/Register Pages
│   │   │   ├── mentor/             # Mentor Pages
│   │   │   └── student/            # Student Pages
│   │   ├── services/               # API Service Functions
│   │   ├── types/                  # TypeScript Types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
└── server/                         # Backend Application
    ├── src/
    │   ├── config/
    │   │   └── database.ts         # Supabase Configuration
    │   ├── middleware/
    │   │   └── auth.ts             # JWT Authentication
    │   ├── routes/                 # API Routes
    │   │   ├── auth.routes.ts
    │   │   ├── certificate.routes.ts
    │   │   ├── chapter.routes.ts
    │   │   ├── course.routes.ts
    │   │   ├── progress.routes.ts
    │   │   └── user.routes.ts
    │   ├── types/
    │   └── index.ts                # Entry Point
    ├── database/
    │   └── schema.sql              # Database Schema
    └── package.json
```

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** or **yarn**
- **Git**
- **Supabase Account** (for database)

---

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "InternLearn - Project"
```

### 2. Install Frontend Dependencies

```bash
cd InternLearn
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

---

## ⚙️ Environment Variables

### Backend (.env file in `/server`)

Create a `.env` file in the `server` directory:

```env
# Server Configuration
PORT=5000

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# JWT Secret (generate a secure random string)
JWT_SECRET=your_super_secret_jwt_key_here

# Frontend URL (for CORS)
FRONTEND_URI=http://localhost:5173
```

### Frontend

The frontend connects to `http://localhost:5000` by default. If you need to change this, update the API base URL in `InternLearn/src/services/api.ts`.

---

## 🗄️ Database Setup

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and create a new project
2. Note your project URL and anon key

### 2. Run the Database Schema

1. Open your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `server/database/schema.sql`
4. Paste and run the SQL to create all tables

### 3. Default Admin Account

The schema creates a default admin account:
- **Email:** `admin@internlearn.com`
- **Password:** `admin@123`

---

## ▶️ Running the Application

### Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`

### Start the Frontend Development Server

```bash
cd InternLearn
npm run dev
```

The frontend will start on `http://localhost:5173`

### Production Build

```bash
# Frontend
cd InternLearn
npm run build

# Backend
cd server
npm run build
npm start
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users (Admin) |
| PUT | `/api/users/:id/approve` | Approve user (Admin) |
| DELETE | `/api/users/:id` | Delete user (Admin) |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | Get courses |
| POST | `/api/courses` | Create course (Mentor) |
| GET | `/api/courses/:id` | Get course details |
| PUT | `/api/courses/:id` | Update course (Mentor) |
| DELETE | `/api/courses/:id` | Delete course (Mentor) |

### Progress & Certificates
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/progress/complete` | Mark chapter complete |
| GET | `/api/progress/course/:id` | Get course progress |
| GET | `/api/certificates/:courseId` | Generate certificate |

---

## 👥 User Roles

| Role | Description | Permissions |
|------|-------------|-------------|
| **Student** | Learner enrolled in courses | View courses, track progress, earn certificates |
| **Mentor** | Course instructor | Create/manage courses, assign students |
| **Admin** | System administrator | Manage all users, full system access |

---

## 🤖 AI Tools Used

The following AI tools were utilized during the development of InternLearn:

| AI Tool | Purpose |
|---------|---------|
| **GitHub Copilot** | Code generation, autocompletion, and inline suggestions |
| **GitHub Copilot Chat** | Debugging assistance, and architectural decisions |
| **Claude (Anthropic)** | Complex problem-solving, code review, and documentation generation |

---

## 💡 How AI Was Used

> **Transparency Note:** AI tools were used as assistants throughout this project. All AI-generated code and suggestions were reviewed, tested, and modified by the developer to ensure correctness and fit the project requirements.

### 1. **Code Assistance & Suggestions**
- AI provided code suggestions for React components which were reviewed and adapted
- Assisted in generating TypeScript interfaces based on my database schema design
- Offered boilerplate templates for API service functions that I customized

### 2. **Debugging Support**
- Used AI to help identify potential causes for authentication issues I encountered
- Asked AI for guidance on CORS configuration best practices
- Consulted AI when troubleshooting Supabase query errors

### 3. **Learning & Research**
- Asked AI to explain concepts like JWT authentication and React context patterns
- Used AI to understand best practices for role-based access control
- Researched architectural patterns through AI-assisted explanations

### 4. **Code Review Assistance**
- Requested AI feedback on my code implementations
- Used AI suggestions to improve type safety in TypeScript
- Asked for recommendations on performance optimizations

### 5. **Documentation Help**
- AI assisted in structuring and formatting this README documentation
- Used AI to help write clear API endpoint descriptions
- Generated initial drafts of documentation sections which I then edited

---

## 📈 AI Productivity Reflection

### How AI Improved Productivity

1. **Faster Development Speed**
   - Reduced time spent on boilerplate code by ~60%
   - Quick generation of CRUD operations and API endpoints
   - Instant suggestions for common patterns saved significant time

2. **Reduced Debugging Time**
   - AI helped identify issues faster by analyzing error patterns
   - Provided immediate solutions for common problems
   - Suggested best practices to prevent bugs

3. **Better Code Quality**
   - Consistent code style across the project
   - Proper TypeScript type annotations
   - Implementation of industry-standard patterns

4. **Learning Acceleration**
   - Learned new React 19 features through AI explanations
   - Understood Supabase integration patterns quickly
   - Discovered better ways to structure a full-stack application

### How AI Enhanced Learning

1. **Conceptual Understanding**
   - AI explanations helped understand complex concepts like JWT authentication
   - Gained deeper knowledge of React context and state management
   - Learned best practices for REST API design

2. **Practical Application**
   - Immediate feedback on code implementations
   - Real-time suggestions for improvements
   - Hands-on learning with working examples

3. **Problem-Solving Skills**
   - Learned to break down complex problems into smaller tasks
   - Understood multiple approaches to solving the same problem
   - Improved debugging and troubleshooting skills

### Key Takeaways

> 🎯 AI tools are incredibly powerful when used as **collaborators**, not replacements. They accelerate development while still requiring human oversight for architectural decisions and business logic.

> 💡 The combination of **GitHub Copilot** for inline suggestions and **Copilot Chat/Claude** for complex discussions created an optimal development workflow.

> 📚 AI-assisted development is most effective when the developer **understands the fundamentals** and uses AI to enhance rather than replace their knowledge.

---

## 📄 License

This project is developed for educational purposes as part of an internship program.

---

## 🙏 Acknowledgments

- [React Documentation](https://react.dev)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Express.js](https://expressjs.com)

