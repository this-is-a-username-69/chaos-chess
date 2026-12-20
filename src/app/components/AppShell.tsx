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
        <span className="phase-badge">v1.0 &middot; Phases 1&ndash;10 Complete</span>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <span>
          Standard &amp; dynamic boards &middot; Chaos engine &amp; community packs &middot; AI
          &amp; multiplayer ready.
        </span>
      </footer>
    </div>
  );
}
