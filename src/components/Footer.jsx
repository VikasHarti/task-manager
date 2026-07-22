import React from 'react';
import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', padding: '2rem 0', marginTop: '4rem' }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          <Zap size={16} color="var(--accent-emerald)" />
          <span>TaskFlow Pro Real-Time Task Management System</span>
        </div>
        <div>
          © {new Date().getFullYear()} Built with React, Express, WebSockets, & SQLite.
        </div>
      </div>
    </footer>
  );
}
