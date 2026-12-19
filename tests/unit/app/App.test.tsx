import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App (Phase 5 Chaos Chess UI)', () => {
  it('renders the chessboard, chaos controls, AI settings, and turn status', () => {
    render(<App />);

    expect(screen.getByText('Chaos Chess')).toBeInTheDocument();
    expect(screen.getByText(/Phase 5/i)).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: /chessboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/enable chaos/i)).toBeChecked();
    expect(screen.getByLabelText(/environment/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Frost Ward' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ember Scroll' })).toBeInTheDocument();
  });

  it('activates a chaos ability and switches environment theme', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/environment/i), { target: { value: 'ice' } });
    expect(document.documentElement.getAttribute('data-environment')).toBe('ice');

    fireEvent.click(screen.getByRole('button', { name: 'Frost Ward' }));
    expect(screen.getByText('shield_ward')).toBeInTheDocument();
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
