import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ContentPanel } from '../editor/ContentPanel';

describe('ContentPanel', () => {
  it('renders URL tab by default', () => {
    render(<ContentPanel />);
    expect(screen.getByText('URL/Text')).toBeTruthy();
    expect(screen.getByPlaceholderText('https://example.com')).toBeTruthy();
  });

  it('switches to WiFi tab', () => {
    render(<ContentPanel />);
    fireEvent.click(screen.getByText('WiFi'));
    expect(screen.getByText('SSID (network name) *')).toBeTruthy();
  });

  it('switches to Contact tab', () => {
    render(<ContentPanel />);
    fireEvent.click(screen.getByText('Contact'));
    expect(screen.getByText('First name')).toBeTruthy();
  });

  it('switches to Email/SMS/Geo tab', () => {
    render(<ContentPanel />);
    fireEvent.click(screen.getByText('Email/SMS/Geo'));
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByText('Sms')).toBeTruthy();
    expect(screen.getByText('Geo')).toBeTruthy();
  });
});
