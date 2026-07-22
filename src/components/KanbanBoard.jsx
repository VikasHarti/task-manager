import React from 'react';
import { Plus, CheckSquare, Calendar, User, MoreVertical, Edit2, Trash2, ChevronRight, AlertCircle } from 'lucide-react';

export default function KanbanBoard({ tasks = [], onEditTask, onDeleteTask, onMoveStatus, onOpenCreateTask }) {
  const columns = [
    { id: 'Backlog', title: 'Backlog', color: 'var(--text-muted)' },
    { id: 'To Do', title: 'To Do', color: 'var(--accent-cyan)' },
    { id: 'In Progress', title: 'In Progress', color: 'var(--accent-indigo)' },
    { id: 'Completed', title: 'Completed', color: 'var(--accent-emerald)' }
  ];

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'Urgent': return 'badge-urgent';
      case 'High': return 'badge-high';
      case 'Medium': return 'badge-medium';
      case 'Low': return 'badge-low';
      default: return 'badge-medium';
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        return (
          <div
            key={col.id}
            className="glass-card"
            style={{
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              minHeight: '600px',
              background: 'rgba(17, 24, 39, 0.6)'
            }}
          >
            {/* Column Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: col.color, display: 'inline-block' }}></span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{col.title}</h3>
                <span style={{ fontSize: '0.8rem', background: 'var(--bg-primary)', padding: '0.15rem 0.6rem', borderRadius: 'var(--radius-full)', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {colTasks.length}
                </span>
              </div>

              <button
                onClick={onOpenCreateTask}
                title="Add task to column"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <Plus size={18} />
              </button>
            </div>

            {/* Task Cards Column Body */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1 }}>
              {colTasks.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                  No tasks in {col.title}
                </div>
              ) : (
                colTasks.map((task) => {
                  const completedSubtasks = (task.subtasks || []).filter(s => s.completed).length;
                  const totalSubtasks = (task.subtasks || []).length;

                  return (
                    <div
                      key={task.id}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '1.1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                        position: 'relative',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                        transition: 'transform 0.2s ease, border-color 0.2s ease'
                      }}
                    >
                      {/* Priority & Category */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className={`badge ${getPriorityClass(task.priority)}`}>
                          {task.priority}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {task.category}
                        </span>
                      </div>

                      {/* Title */}
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                        {task.title}
                      </h4>

                      {/* Subtasks Progress */}
                      {totalSubtasks > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          <CheckSquare size={14} color="var(--accent-emerald)" />
                          <span>{completedSubtasks}/{totalSubtasks} Subtasks Completed</span>
                        </div>
                      )}

                      {/* Footer Info */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.6rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Calendar size={13} />
                          <span>{task.dueDate}</span>
                        </div>

                        {/* Move Status Button & Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          {col.id !== 'Completed' && (
                            <button
                              onClick={() => {
                                const statusOrder = ['Backlog', 'To Do', 'In Progress', 'Completed'];
                                const nextIdx = statusOrder.indexOf(col.id) + 1;
                                if (nextIdx < statusOrder.length) {
                                  onMoveStatus(task.id, statusOrder[nextIdx]);
                                }
                              }}
                              title="Advance to next stage"
                              style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', color: 'var(--accent-emerald)', borderRadius: 'var(--radius-sm)', padding: '0.2rem 0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                            >
                              <span>Next</span>
                              <ChevronRight size={12} />
                            </button>
                          )}

                          <button onClick={() => onEditTask(task)} title="Edit task" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => onDeleteTask(task.id)} title="Delete task" style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
