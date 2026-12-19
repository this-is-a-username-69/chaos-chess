import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App (Phase 3 chess + AI UI)', () => {
  it('renders the chessboard, AI settings, controls, and turn status', () => {
    render(<App />);

    expect(screen.getByText('Chaos Chess')).toBeInTheDocument();
    expect(screen.getByText(/Phase 3/i)).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: /chessboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/play vs ai/i)).toBeChecked();
    expect(screen.getByLabelText(/difficulty/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/personality/i)).toBeInTheDocument();
  });

  it('plays a legal move in PvP mode and supports undo', () => {
    render(<App />);

    fireEvent.click(screen.getByLabelText(/play vs ai/i));

    const e2 = document.querySelector('[data-square="e2"]');
    const e4 = document.querySelector('[data-square="e4"]');
    if (e2) fireEvent.click(e2);
    if (e4) fireEvent.click(e4);

    expect(screen.getByText('e4')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /undo/i }));
    expect(screen.getByText('No moves yet.')).toBeInTheDocument();
  });

  it('triggers AI response after human move when vs AI is enabled', async () => {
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
