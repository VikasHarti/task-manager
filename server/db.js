import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initialUsers, initialTasks } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'tasks_db.json');

let dbData = {
  users: [],
  tasks: []
};

function initDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      dbData = JSON.parse(raw);
    } else {
      dbData = {
        users: initialUsers,
        tasks: initialTasks
      };
      saveDatabase();
    }
    console.log(`[Database] Persistent DB loaded (${dbData.tasks.length} tasks, ${dbData.users.length} users).`);
  } catch (err) {
    console.error('[Database] Failed to load DB file, using seed fallback:', err.message);
    dbData = {
      users: initialUsers,
      tasks: initialTasks
    };
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Database] Error saving DB file:', err.message);
  }
}

initDatabase();

export const TaskDatabase = {
  // Tasks CRUD
  getTasks: () => dbData.tasks,
  getTaskById: (id) => dbData.tasks.find((t) => t.id === id),
  addTask: (taskData) => {
    const newTask = {
      id: `task-${Date.now()}`,
      status: taskData.status || "To Do",
      priority: taskData.priority || "Medium",
      category: taskData.category || "General",
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString().split('T')[0],
      ...taskData
    };
    dbData.tasks.unshift(newTask);
    saveDatabase();
    return newTask;
  },
  updateTask: (id, taskData) => {
    const idx = dbData.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    dbData.tasks[idx] = { ...dbData.tasks[idx], ...taskData };
    saveDatabase();
    return dbData.tasks[idx];
  },
  deleteTask: (id) => {
    const initialLen = dbData.tasks.length;
    dbData.tasks = dbData.tasks.filter((t) => t.id !== id);
    if (dbData.tasks.length !== initialLen) {
      saveDatabase();
      return true;
    }
    return false;
  },

  // Users Auth
  getUsers: () => dbData.users,
  findUserByEmail: (email) => dbData.users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
  addUser: (userData) => {
    const newUser = {
      id: `user-${Date.now()}`,
      role: 'Developer',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(userData.name)}`,
      ...userData
    };
    dbData.users.push(newUser);
    saveDatabase();
    return newUser;
  }
};
