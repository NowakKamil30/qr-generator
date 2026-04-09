import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScanIndicator } from '../preview/ScanIndicator';
import { useDesignStore } from '../../store/design-store';

beforeEach(() => {
  useDesignStore.setState({ scannability: 'idle' });
});

describe('ScanIndicator', () => {
  it('renders nothing when idle', () => {
    const { container } = render(<ScanIndicator />);
    expect(container.firstChild).toBeNull();
  });

  it('shows checking state', () => {
    useDesignStore.setState({ scannability: 'checking' });
    render(<ScanIndicator />);
    expect(screen.getByText('Checking…')).toBeTruthy();
  });

  it('shows valid state', () => {
    useDesignStore.setState({ scannability: 'valid' });
    render(<ScanIndicator />);
    expect(screen.getByText('Scannable ✓')).toBeTruthy();
  });

  it('shows invalid state', () => {
    useDesignStore.setState({ scannability: 'invalid' });
    render(<ScanIndicator />);
    expect(screen.getByText('Cannot scan ✗')).toBeTruthy();
  });
});
