import express from 'express';
import cors from 'cors';
import { TaskDatabase } from '../server/db.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/tasks', (req, res) => {
  const tasks = TaskDatabase.getTasks();
  res.json({ success: true, count: tasks.length, data: tasks });
});

app.post('/api/tasks', (req, res) => {
  const task = TaskDatabase.addTask(req.body);
  res.status(201).json({ success: true, data: task });
});

app.put('/api/tasks/:id', (req, res) => {
  const updated = TaskDatabase.updateTask(req.params.id, req.body);
  res.json({ success: true, data: updated });
});

app.delete('/api/tasks/:id', (req, res) => {
  TaskDatabase.deleteTask(req.params.id);
  res.json({ success: true });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', serverless: true });
});

export default app;
