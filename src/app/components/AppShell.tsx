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
        <span className="phase-badge">Phase 6 &middot; Dynamic Board</span>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <span>Standard + dynamic boards active. Chaos-aware AI scheduled for Phase 7.</span>
      </footer>
    </div>
  );
}
