import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import KanbanBoard from './components/KanbanBoard';
import ListView from './components/ListView';
import TaskModal from './components/TaskModal';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import Footer from './components/Footer';

import { initialTasks } from '../server/seedData';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeView, setActiveView] = useState('kanban'); // 'kanban' | 'list' | 'analytics'
  const [tasks, setTasks] = useState(initialTasks);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('taskUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  const wsRef = useRef(null);

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Fetch initial tasks from backend
  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      if (res.ok && data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.warn('[TaskFlow] Express server not reached, using local fallback state:', err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // WebSockets Connection & Listener
  useEffect(() => {
    const connectWS = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.hostname}:5000/ws`;

      console.log('[WebSockets] Attempting connection to', wsUrl);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WebSockets] Stream connected successfully');
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          console.log('[WebSockets] Event received:', payload.type);

          if (payload.type === 'TASK_CREATED') {
            setTasks((prev) => [payload.data, ...prev.filter((t) => t.id !== payload.data.id)]);
          } else if (payload.type === 'TASK_UPDATED') {
            setTasks((prev) => prev.map((t) => (t.id === payload.data.id ? payload.data : t)));
          } else if (payload.type === 'TASK_DELETED') {
            setTasks((prev) => prev.filter((t) => t.id !== payload.data.id));
          }
        } catch (err) {
          console.error('[WebSockets] Error handling payload:', err);
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        // Reconnect retry
        setTimeout(connectWS, 4000);
      };

      ws.onerror = () => {
        setWsConnected(false);
      };
    };

    connectWS();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Task Actions
  const handleSaveTask = async (formData) => {
    if (taskToEdit) {
      // Optimistic update
      setTasks((prev) => prev.map((t) => (t.id === taskToEdit.id ? { ...t, ...formData } : t)));
      try {
        await fetch(`/api/tasks/${taskToEdit.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
      } catch (err) {
        console.error(err);
      }
    } else {
      const tempId = `task-${Date.now()}`;
      const newTask = { id: tempId, ...formData };
      setTasks((prev) => [newTask, ...prev]);

      try {
        await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleMoveStatus = async (taskId, newStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('taskUser');
    localStorage.removeItem('taskToken');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        theme={theme}
        toggleTheme={toggleTheme}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenCreateTask={() => {
          setTaskToEdit(null);
          setIsTaskModalOpen(true);
        }}
        wsConnected={wsConnected}
      />

      <main className="container" style={{ flexGrow: 1, padding: '2rem 1.5rem' }}>
        {/* Main Content View Switcher */}
        {activeView === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            onEditTask={(task) => {
              setTaskToEdit(task);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onMoveStatus={handleMoveStatus}
            onOpenCreateTask={() => {
              setTaskToEdit(null);
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeView === 'list' && (
          <ListView
            tasks={tasks}
            onEditTask={(task) => {
              setTaskToEdit(task);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onMoveStatus={handleMoveStatus}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsDashboard tasks={tasks} />
        )}
      </main>

      <Footer />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(userData) => setUser(userData)}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}
