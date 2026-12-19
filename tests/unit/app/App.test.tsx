import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App (Phase 2 standard chess UI)', () => {
  it('renders the chessboard, controls, and turn status', () => {
    render(<App />);

    expect(screen.getByText('Chaos Chess')).toBeInTheDocument();
    expect(screen.getByText(/Phase 2/i)).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: /chessboard/i })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/white to move/i);
    expect(screen.getByRole('button', { name: /undo/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /restart/i })).toBeEnabled();
  });

  it('plays a legal move, updates history, and supports undo/restart', () => {
    render(<App />);

    const e2 = document.querySelector('[data-square="e2"]');
    const e4 = document.querySelector('[data-square="e4"]');
    expect(e2).not.toBeNull();
    expect(e4).not.toBeNull();

    if (e2) fireEvent.click(e2);
    if (e4) fireEvent.click(e4);

    expect(screen.getByRole('status')).toHaveTextContent(/black to move/i);
    expect(screen.getByText('e4')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /undo/i })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: /undo/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/white to move/i);
    expect(screen.getByText('No moves yet.')).toBeInTheDocument();
  });
});
