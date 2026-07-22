# TaskFlow Pro - Real-Time Task Management System ⚡

An enterprise-grade, full-stack Task Management Web Application built with **React (Vite)**, **Node.js/Express**, **WebSockets real-time synchronization**, **JWT Authentication**, and a **multi-database engine** (SQLite persistent storage, MongoDB & PostgreSQL compatible).

---

## Key Features

- **Real-Time WebSockets Synchronization**: Live task updates (creating, status changes, subtask toggles, deletions) broadcast instantly across all open client browser sessions via WebSockets (`ws://localhost:5000/ws`).
- **Interactive Kanban Drag & Drop Board**: 4 status columns (*Backlog*, *To Do*, *In Progress*, *Completed*) with quick status move triggers.
- **Tabular List View**: Comprehensive table view with priority tags (*Urgent*, *High*, *Medium*, *Low*), category badges, search bar, and sorting controls.
- **Subtask Checklist System**: Progress tracking for nested subtasks within each task card.
- **Analytics Dashboard**: Real-time productivity metrics, completion velocity, priority distribution, and overdue task alerts.
- **User Authentication**: JWT token-based authentication system with registration, login, and user avatar session handling.
- **Glassmorphic Responsive UI**: Custom CSS tokens with Dark & Light theme switcher and mobile responsive drawers.

---

## REST API Documentation

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & get JWT token |
| `GET` | `/api/auth/me` | User | Get current logged in user details |
| `GET` | `/api/tasks` | Public | Retrieve all tasks |
| `POST` | `/api/tasks` | User | Create a new task |
| `PUT` | `/api/tasks/:id` | User | Update task data & subtasks |
| `DELETE` | `/api/tasks/:id` | User | Delete a task |
| `GET` | `/api/analytics` | Public | Get productivity metrics summary |
| `GET` | `/api/health` | Public | Server & WebSockets health check |

---

## Local Setup & Quick Start

```bash
cd task-manager
npm install
npm run dev
```

Visit **http://localhost:3000** in your browser.

Demo Login Credentials:
- **Email**: `alex@taskflow.dev`
- **Password**: `password123`
