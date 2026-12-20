import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App (Phase 6 Dynamic Board UI)', () => {
  it('renders the chessboard, board presets, chaos controls, and AI settings', () => {
    render(<App />);

    expect(screen.getByText('Chaos Chess')).toBeInTheDocument();
    expect(screen.getByText(/Phase 6/i)).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: /chessboard 8x8/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/layout/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/enable chaos/i)).toBeChecked();
  });

  it('switches to Mini 6x6 dynamic board and expands dimensions', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/layout/i), { target: { value: 'mini-6x6' } });
    expect(screen.getByRole('grid', { name: /chessboard 6x6/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Expand +1' }));
    expect(screen.getByRole('grid', { name: /chessboard 7x7/i })).toBeInTheDocument();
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
