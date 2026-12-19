import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App (Phase 1 shell)', () => {
  it('renders the application brand and Phase 1 status', () => {
    render(<App />);

    expect(screen.getByText('Chaos Chess')).toBeInTheDocument();
    expect(screen.getByText(/Phase 1/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /build the foundation correctly/i }),
    ).toBeInTheDocument();
  });

  it('lists the planned architectural layers', () => {
    render(<App />);

    expect(screen.getByText('Presentation')).toBeInTheDocument();
    expect(screen.getByText('Core Engine')).toBeInTheDocument();
    expect(screen.getByText('Chaos Engine')).toBeInTheDocument();
    expect(screen.getByText('AI Engine')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
  });
});
