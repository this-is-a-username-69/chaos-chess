const ARCHITECTURE_LAYERS = [
  {
    name: 'Presentation',
    path: 'src/app & src/rendering',
    status: 'Shell initialized',
  },
  {
    name: 'Core Engine',
    path: 'src/core/{chess,rules,board,state}',
    status: 'Scheduled for Phase 2',
  },
  {
    name: 'Chaos Engine',
    path: 'src/core/chaos',
    status: 'Scheduled for Phase 4',
  },
  {
    name: 'AI Engine',
    path: 'src/ai',
    status: 'Scheduled for Phase 3',
  },
  {
    name: 'Services',
    path: 'src/services/{replay,persistence}',
    status: 'Directory ready',
  },
] as const;

export function HomePage() {
  return (
    <section className="home-container" aria-labelledby="home-title">
      <div className="hero">
        <h1 id="home-title" className="hero-title">
          Build the foundation correctly. Let the chaos grow from there.
        </h1>
        <p className="hero-subtitle">
          Experimental chess platform initialized with React, TypeScript (strict), Vite, ESLint,
          Prettier, and Vitest. Gameplay engines will be implemented incrementally by milestone.
        </p>
      </div>

      <div className="status-card" aria-label="Architecture initialization status">
        <h2 className="section-heading">Architecture Layers</h2>
        <ul className="layer-list">
          {ARCHITECTURE_LAYERS.map((layer) => (
            <li key={layer.name} className="layer-item">
              <div className="layer-meta">
                <span className="layer-name">{layer.name}</span>
                <code className="layer-path">{layer.path}</code>
              </div>
              <span className="layer-status">{layer.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
