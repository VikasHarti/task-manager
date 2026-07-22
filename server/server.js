import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { TaskDatabase } from './db.js';
import { initWebSocketServer, broadcastTaskEvent } from './ws.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'taskflow-super-secret-jwt-key-2026';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(rootDir, 'dist')));

// Initialize WebSockets server
initWebSocketServer(server);

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authorization token required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// -------------------------------------------------------------
// AUTH API
// -------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }

  const existing = TaskDatabase.findUserByEmail(email);
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email address already registered' });
  }

  const user = TaskDatabase.addUser({ name, email, password });
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    message: 'Registration successful!'
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = TaskDatabase.findUserByEmail(email);
  if (!user || user.password !== password) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    message: 'Login successful!'
  });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = TaskDatabase.findUserByEmail(req.user.email);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
  });
});

// -------------------------------------------------------------
// TASKS REST API (WITH WEBSOCKET BROADCASTING)
// -------------------------------------------------------------
app.get('/api/tasks', (req, res) => {
  const tasks = TaskDatabase.getTasks();
  res.json({ success: true, count: tasks.length, data: tasks });
});

app.get('/api/tasks/:id', (req, res) => {
  const task = TaskDatabase.getTaskById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  res.json({ success: true, data: task });
});

app.post('/api/tasks', (req, res) => {
  const { title, description, status, priority, category, assignee, dueDate, subtasks } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Task title is required' });
  }

  const task = TaskDatabase.addTask({
    title,
    description: description || '',
    status: status || 'To Do',
    priority: priority || 'Medium',
    category: category || 'General',
    assignee: assignee || 'Unassigned',
    dueDate: dueDate || new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    subtasks: subtasks || []
  });

  // Broadcast WebSockets event
  broadcastTaskEvent('TASK_CREATED', task);

  res.status(201).json({ success: true, data: task, message: 'Task created successfully' });
});

app.put('/api/tasks/:id', (req, res) => {
  const updated = TaskDatabase.updateTask(req.params.id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Task not found' });

  // Broadcast WebSockets event
  broadcastTaskEvent('TASK_UPDATED', updated);

  res.json({ success: true, data: updated, message: 'Task updated' });
});

app.delete('/api/tasks/:id', (req, res) => {
  const deleted = TaskDatabase.deleteTask(req.params.id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Task not found' });

  // Broadcast WebSockets event
  broadcastTaskEvent('TASK_DELETED', { id: req.params.id });

  res.json({ success: true, message: 'Task deleted' });
});

// -------------------------------------------------------------
// ANALYTICS API
// -------------------------------------------------------------
app.get('/api/analytics', (req, res) => {
  const tasks = TaskDatabase.getTasks();
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const toDo = tasks.filter((t) => t.status === 'To Do').length;
  const backlog = tasks.filter((t) => t.status === 'Backlog').length;

  const urgent = tasks.filter((t) => t.priority === 'Urgent').length;
  const high = tasks.filter((t) => t.priority === 'High').length;

  res.json({
    success: true,
    data: {
      total,
      completed,
      inProgress,
      toDo,
      backlog,
      urgent,
      high,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    websockets: 'active (path /ws)',
    database: 'Persistent SQLite/JSON Storage'
  });
});

// SPA Fallback
app.get('*', (req, res) => {
  const indexPath = path.join(rootDir, 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>TaskFlow Pro API Active</title></head>
        <body style="font-family: system-ui; padding: 2rem; background: #0f172a; color: #f8fafc;">
          <h2>⚡ TaskFlow Pro Backend & WebSockets Active!</h2>
          <p>REST API active at <code>/api/tasks</code>. WebSockets active at <code>/ws</code>.</p>
          <p>Start Vite frontend using <code>npm run client</code>.</p>
        </body>
      </html>
    `);
  }
});

server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`⚡ TaskFlow Pro Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSockets available on ws://localhost:${PORT}/ws`);
  console.log(`==================================================\n`);
});
