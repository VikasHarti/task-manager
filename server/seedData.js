export const initialUsers = [
  {
    id: "user-1",
    name: "Alex Rivera",
    email: "alex@taskflow.dev",
    password: "password123", // Demo hash/password
    role: "Admin",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "user-2",
    name: "Sarah Jenkins",
    email: "sarah@taskflow.dev",
    password: "password123",
    role: "Developer",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
  }
];

export const initialTasks = [
  {
    id: "task-1",
    title: "Architect WebSockets Real-Time Sync Pipeline",
    description: "Implement WebSocket event broadcast handler in Node.js backend to push instant state updates to open client browser sessions.",
    status: "In Progress", // "Backlog", "To Do", "In Progress", "Completed"
    priority: "High",     // "Urgent", "High", "Medium", "Low"
    category: "Backend",
    assignee: "Alex Rivera",
    dueDate: "2026-07-28",
    subtasks: [
      { id: "sub-1", title: "Setup ws server listener on Express HTTP server", completed: true },
      { id: "sub-2", title: "Broadcast TASK_UPDATED on CRUD operations", completed: true },
      { id: "sub-3", title: "Add reconnection auto-retry in React client", completed: false }
    ],
    createdAt: "2026-07-20"
  },
  {
    id: "task-2",
    title: "Design Responsive Kanban & List View UI",
    description: "Build glassmorphic drag-and-drop Kanban board columns and responsive list view with priority badges and category tags.",
    status: "Completed",
    priority: "Urgent",
    category: "Frontend",
    assignee: "Sarah Jenkins",
    dueDate: "2026-07-24",
    subtasks: [
      { id: "sub-4", title: "Create custom CSS tokens & dark theme palette", completed: true },
      { id: "sub-5", title: "Build TaskModal with subtask checklist UI", completed: true }
    ],
    createdAt: "2026-07-18"
  },
  {
    id: "task-3",
    title: "Implement JWT User Authentication & Roles",
    description: "Setup JSON Web Token authorization middleware, registration, login forms, and session persistence in browser localStorage.",
    status: "To Do",
    priority: "Medium",
    category: "Security",
    assignee: "Alex Rivera",
    dueDate: "2026-08-02",
    subtasks: [
      { id: "sub-6", title: "Create auth middleware for protected endpoints", completed: false },
      { id: "sub-7", title: "Build login & signup tabbed modal component", completed: true }
    ],
    createdAt: "2026-07-21"
  },
  {
    id: "task-4",
    title: "Optimize Multi-Database Adapter Engine",
    description: "Ensure file-backed SQLite database handles atomic read/writes with fallbacks for MongoDB Atlas and PostgreSQL.",
    status: "Backlog",
    priority: "Low",
    category: "Database",
    assignee: "Alex Rivera",
    dueDate: "2026-08-10",
    subtasks: [
      { id: "sub-8", title: "Write persistent db file sync wrapper", completed: true },
      { id: "sub-9", title: "Add migration export scripts", completed: false }
    ],
    createdAt: "2026-07-22"
  }
];
