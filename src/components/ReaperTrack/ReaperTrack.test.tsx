import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ReaperTrack from './ReaperTrack';

describe('ReaperTrack', () => {
  it('describes the distance in text for screen readers', () => {
    render(<ReaperTrack distance={2} />);
    expect(screen.getByRole('img', { name: 'The reaper is 2 steps away (out of 4).' })).toBeInTheDocument();
    expect(screen.getByText('The reaper is approaching.')).toBeInTheDocument();
  });

  it('uses the singular for one step and the door message at zero', () => {
    const { rerender } = render(<ReaperTrack distance={1} />);
    expect(screen.getByRole('img', { name: /1 step away/ })).toBeInTheDocument();
    rerender(<ReaperTrack distance={0} />);
    expect(screen.getByText('The reaper is at your door!')).toBeInTheDocument();
  });

  it('clamps out-of-range distances', () => {
    render(<ReaperTrack distance={9} />);
    expect(screen.getByRole('img', { name: /4 steps away/ })).toBeInTheDocument();
  });
});
