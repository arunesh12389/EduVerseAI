# EduVerse - Smart Learning Platform

## Project Overview
EduVerse is a comprehensive learning management platform that combines traditional course management with AI-powered PDF Q&A capabilities. Students can enroll in courses, upload study materials, ask AI questions about their notes, and participate in course discussions.

## Architecture

### Frontend (React + Vite)
- **Tech Stack**: React, TailwindCSS, Shadcn UI, Wouter (routing)
- **Features**:
  - Landing page with hero section
  - User authentication (login/signup) with role-based access
  - Student dashboard with progress tracking
  - Instructor dashboard with course management
  - Course browsing and enrollment
  - PDF upload and AI-powered Q&A interface
  - Discussion forums

### Backend (Node.js + Express)
- **Tech Stack**: Node.js, Express, JWT authentication
- **Storage**: In-memory storage (MemStorage) for MVP
- **Features**:
  - RESTful API endpoints
  - JWT-based authentication
  - Role-based access control (student/instructor)
  - File upload handling
  - AI microservice integration

### AI Microservice (FastAPI - Python)
- **Tech Stack**: FastAPI, PyMuPDF, LangChain, FAISS, Groq API
- **Features**:
  - PDF text extraction
  - Document chunking and embedding
  - Vector storage with FAISS
  - AI-powered Q&A using Groq LLM

## Data Model

### Users
- id, username, email, password (hashed)
- fullName, role (student/instructor)
- bio, avatar, createdAt

### Courses
- id, title, description, category
- instructorId, thumbnail, createdAt

### Enrollments
- id, studentId, courseId
- progress (percentage), enrolledAt

### Notes (PDFs)
- id, courseId, uploadedBy
- title, fileName, fileUrl, fileSize
- uploadedAt

### Discussions
- id, courseId, authorId
- title, content, likes, createdAt

### Replies
- id, discussionId, authorId
- content, createdAt

### AI Chats
- id, noteId, userId
- question, answer, responseTime
- createdAt

## Key Features

1. **User Management**
   - Student and Instructor roles
   - JWT-based authentication
   - Profile management

2. **Course Management**
   - Browse and search courses
   - Course enrollment
   - Progress tracking
   - Instructor course creation

3. **PDF Notes & AI Q&A**
   - Upload PDF study materials
   - AI-powered question answering
   - Chat history per PDF
   - Response time tracking

4. **Discussion Forums**
   - Course-specific discussions
   - Threaded replies
   - Like system

5. **Dashboards**
   - Student: Enrolled courses, progress, recent AI Q&A
   - Instructor: Course management, student analytics

## Design System

### Colors
- Primary: Deep blue (trust, learning) - hsl(220 90% 56%)
- Success/AI: Green - hsl(142 76% 45%)
- Instructor: Purple - hsl(271 76% 53%)

### Typography
- Font Family: Inter (headings & body), JetBrains Mono (code)
- Type Scale: Responsive with clear hierarchy

### Components
- Custom elevation system (hover-elevate, active-elevate-2)
- Consistent spacing and borders
- Dark mode support
- Accessible color contrasts

## API Endpoints

### Authentication
- POST /api/auth/signup
- POST /api/auth/login

### Courses
- GET /api/courses
- GET /api/courses/:id
- POST /api/courses (instructor only)
- GET /api/instructor/courses

### Enrollments
- GET /api/enrollments
- POST /api/enrollments
- GET /api/enrollments/:courseId

### Notes
- GET /api/courses/:id/notes
- POST /api/courses/:id/notes
- GET /api/notes/:id
- GET /api/notes/:id/chats
- POST /api/notes/:id/ask (AI Q&A)

### Discussions
- GET /api/courses/:id/discussions
- POST /api/courses/:id/discussions
- GET /api/discussions/:id
- POST /api/discussions/:id/replies

### AI Microservice
- POST /python-api/extract (PDF text extraction)
- POST /python-api/ask (AI question answering)

## Development Status

### Completed (Phase 1)
- ✅ Complete data schema definition
- ✅ Design system configuration
- ✅ All frontend components built
- ✅ Authentication pages (login/signup)
- ✅ Landing page with hero
- ✅ Student dashboard
- ✅ Instructor dashboard
- ✅ Courses browsing page
- ✅ Course detail page with tabs
- ✅ PDF viewer with AI chat interface
- ✅ Theme provider (dark mode)
- ✅ Auth context and navigation

### Pending (Phase 2)
- Backend API implementation
- In-memory storage setup
- JWT authentication
- File upload handling
- Python FastAPI microservice integration

### Pending (Phase 3)
- Frontend-backend integration
- Data fetching and mutations
- Error handling and loading states
- Testing and polish

## User Preferences
- Use JavaScript (.jsx) only - no TypeScript
- In-memory storage for MVP
- Follow design guidelines strictly
- Beautiful, polished UI is top priority
