import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App (Chaos Chess v1.0 — Phases 1-10)', () => {
  it('renders board, presets, chaos, AI, accessibility, community pack, and multiplayer lobby', () => {
    render(<App />);

    expect(screen.getByText('Chaos Chess')).toBeInTheDocument();
    expect(screen.getByText(/v1\.0/i)).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: /chessboard 8x8/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/layout/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sound:/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /high contrast:/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load Sample' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Room' })).toBeInTheDocument();
  });

  it('imports a valid community mechanic pack and creates a multiplayer room', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Load Sample' }));
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(
      screen.getAllByText(/Imported 1 event\(s\), 1 ability\(ies\)\./i).length,
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Create Room' }));
    expect(screen.getAllByText(/CC-1001/i).length).toBeGreaterThan(0);
  });

  it('triggers AI response after human move on standard 8x8', async () => {
    render(<App />);

    const e2 = document.querySelector('[data-square="e2"]');
    const e4 = document.querySelector('[data-square="e4"]');
    if (e2) fireEvent.click(e2);
    if (e4) fireEvent.click(e4);

    await waitFor(() => {
      const status = screen.getAllByRole('status')[0];
      expect(status).toHaveTextContent(/white to move/i);
    });
    expect(screen.getByText('e4')).toBeInTheDocument();
  });
});
