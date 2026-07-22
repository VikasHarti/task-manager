import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock, AlertTriangle, Layers, TrendingUp, RefreshCw } from 'lucide-react';

export default function AnalyticsDashboard({ tasks = [] }) {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    toDo: 0,
    backlog: 0,
    urgent: 0,
    high: 0,
    completionRate: 0
  });

  useEffect(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const toDo = tasks.filter((t) => t.status === 'To Do').length;
    const backlog = tasks.filter((t) => t.status === 'Backlog').length;

    const urgent = tasks.filter((t) => t.priority === 'Urgent').length;
    const high = tasks.filter((t) => t.priority === 'High').length;

    setStats({
      total,
      completed,
      inProgress,
      toDo,
      backlog,
      urgent,
      high,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    });
  }, [tasks]);

  return (
    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL TASKS</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-cyan)' }}>
              <Layers size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.total}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>Across all 4 pipeline stages</div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>COMPLETED VELOCITY</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-emerald)' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>{stats.completionRate}%</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>{stats.completed} of {stats.total} tasks resolved</div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>ACTIVE IN PROGRESS</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-indigo)' }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-indigo)' }}>{stats.inProgress}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>Tasks currently being worked on</div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>URGENT & HIGH PRIORITY</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(244, 63, 94, 0.1)', color: 'var(--accent-rose)' }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-rose)' }}>{stats.urgent + stats.high}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>High attention items needing focus</div>
        </div>
      </div>

      {/* Progress Breakdown */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Pipeline Status Breakdown</h3>
        <div style={{ display: 'flex', height: '16px', borderRadius: 'var(--radius-full)', overflow: 'hidden', background: 'var(--bg-primary)', marginBottom: '1.5rem' }}>
          <div style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%`, background: 'var(--accent-emerald)' }} title="Completed" />
          <div style={{ width: `${stats.total > 0 ? (stats.inProgress / stats.total) * 100 : 0}%`, background: 'var(--accent-indigo)' }} title="In Progress" />
          <div style={{ width: `${stats.total > 0 ? (stats.toDo / stats.total) * 100 : 0}%`, background: 'var(--accent-cyan)' }} title="To Do" />
          <div style={{ width: `${stats.total > 0 ? (stats.backlog / stats.total) * 100 : 0}%`, background: 'var(--text-muted)' }} title="Backlog" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-emerald)' }}></span>
            <span>Completed ({stats.completed})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-indigo)' }}></span>
            <span>In Progress ({stats.inProgress})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-cyan)' }}></span>
            <span>To Do ({stats.toDo})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
            <span>Backlog ({stats.backlog})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
