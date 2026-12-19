import type { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <span className="app-brand-mark" aria-hidden="true">
            &#9818;
          </span>
          <span className="app-brand-name">Chaos Chess</span>
        </div>
        <span className="phase-badge">Phase 1 &middot; Foundation</span>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <span>Modular architecture ready for Phase 2 (Standard Chess Engine).</span>
      </footer>
    </div>
  );
}
