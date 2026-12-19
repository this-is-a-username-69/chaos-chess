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
        <span className="phase-badge">Phase 3 &middot; AI Foundation</span>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <span>Standard chess + Web Worker AI active. Chaos framework scheduled for Phase 4.</span>
      </footer>
    </div>
  );
}
