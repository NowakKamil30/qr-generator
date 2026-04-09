import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StylePanel } from '../editor/StylePanel';
import { useDesignStore } from '../../store/design-store';
import { DEFAULT_DESIGN } from '../../types/design';

beforeEach(() => {
  useDesignStore.setState({ past: [], present: DEFAULT_DESIGN, future: [], scannability: 'idle' });
});

describe('StylePanel', () => {
  it('renders module shape buttons', () => {
    render(<StylePanel />);
    expect(screen.getByTitle('Square')).toBeTruthy();
    expect(screen.getByTitle('Rounded')).toBeTruthy();
    expect(screen.getByTitle('Circle')).toBeTruthy();
    expect(screen.getByTitle('Diamond')).toBeTruthy();
  });

  it('updates module shape on click', () => {
    render(<StylePanel />);
    fireEvent.click(screen.getByTitle('Circle'));
    expect(useDesignStore.getState().present.style.moduleShape).toBe('circle');
  });

  it('shows error correction selector when no art active', () => {
    render(<StylePanel />);
    expect(screen.getByText('L (7%)')).toBeTruthy();
  });

  it('hides error correction when art is active', () => {
    useDesignStore.setState({
      present: { ...DEFAULT_DESIGN, art: { ...DEFAULT_DESIGN.art, backgroundImage: 'data:image/png;base64,abc' } },
    });
    render(<StylePanel />);
    expect(screen.queryByText('L (7%)')).toBeNull();
    expect(screen.getByText(/forced to H/)).toBeTruthy();
  });
});
