import { describe, it, expect } from 'vitest';
import { formatContent } from '../content-formatters';

describe('formatContent – URL', () => {
  it('returns URL as-is if scheme present', () => {
    expect(formatContent({ type: 'url', fields: { url: 'https://example.com' } })).toBe('https://example.com');
  });

  it('prepends https:// when no scheme', () => {
    expect(formatContent({ type: 'url', fields: { url: 'example.com' } })).toBe('https://example.com');
  });

  it('returns empty string for empty url', () => {
    expect(formatContent({ type: 'url', fields: { url: '' } })).toBe('');
  });

  it('preserves http:// scheme', () => {
    expect(formatContent({ type: 'url', fields: { url: 'http://foo.com' } })).toBe('http://foo.com');
  });
});

describe('formatContent – WiFi', () => {
  it('encodes basic WiFi', () => {
    const result = formatContent({
      type: 'wifi',
      fields: { ssid: 'MyNetwork', password: 'secret', security: 'WPA', hidden: 'false' },
    });
    expect(result).toBe('WIFI:T:WPA;S:MyNetwork;P:secret;H:false;;');
  });

  it('escapes special chars in SSID', () => {
    const result = formatContent({
      type: 'wifi',
      fields: { ssid: 'My;Net', password: 'p"ass', security: 'WPA2', hidden: 'false' },
    });
    expect(result).toBe('WIFI:T:WPA2;S:My\\;Net;P:p\\"ass;H:false;;');
  });

  it('encodes nopass security', () => {
    const result = formatContent({
      type: 'wifi',
      fields: { ssid: 'OpenNet', password: '', security: 'nopass', hidden: 'false' },
    });
    expect(result).toBe('WIFI:T:nopass;S:OpenNet;P:;H:false;;');
  });

  it('handles hidden network', () => {
    const result = formatContent({
      type: 'wifi',
      fields: { ssid: 'HiddenNet', password: 'pw', security: 'WPA', hidden: 'true' },
    });
    expect(result).toBe('WIFI:T:WPA;S:HiddenNet;P:pw;H:true;;');
  });
});

describe('formatContent – vCard', () => {
  it('generates basic vCard', () => {
    const result = formatContent({
      type: 'vcard',
      fields: { firstName: 'John', lastName: 'Doe', org: 'Acme', phones: [], emails: [] },
    });
    expect(result).toContain('BEGIN:VCARD');
    expect(result).toContain('VERSION:3.0');
    expect(result).toContain('N:Doe;John;;;');
    expect(result).toContain('FN:John Doe');
    expect(result).toContain('ORG:Acme');
    expect(result).toContain('END:VCARD');
  });

  it('includes phones and emails', () => {
    const result = formatContent({
      type: 'vcard',
      fields: { firstName: 'Jane', lastName: 'Smith', phones: ['CELL|+1234567890'], emails: ['jane@example.com'], phones_arr: [] },
    });
    expect(result).toContain('TEL;TYPE=CELL:+1234567890');
    expect(result).toContain('EMAIL:jane@example.com');
  });

  it('includes address fields', () => {
    const result = formatContent({
      type: 'vcard',
      fields: { firstName: 'A', lastName: 'B', street: '123 Main', city: 'NYC', state: 'NY', zip: '10001', country: 'US', phones: [], emails: [] },
    });
    expect(result).toContain('ADR;TYPE=HOME:;;123 Main;NYC;NY;10001;US');
  });
});

describe('formatContent – email', () => {
  it('encodes email', () => {
    const result = formatContent({
      type: 'email',
      fields: { address: 'test@example.com', subject: 'Hello World', body: 'Hi there' },
    });
    expect(result).toBe('mailto:test@example.com?subject=Hello%20World&body=Hi%20there');
  });

  it('handles no subject/body', () => {
    const result = formatContent({ type: 'email', fields: { address: 'a@b.com' } });
    expect(result).toBe('mailto:a@b.com');
  });
});

describe('formatContent – SMS', () => {
  it('encodes SMS', () => {
    const result = formatContent({
      type: 'sms',
      fields: { phone: '+1234567890', message: 'Hello World' },
    });
    expect(result).toBe('smsto:+1234567890:Hello%20World');
  });
});

describe('formatContent – Geo', () => {
  it('encodes geo', () => {
    const result = formatContent({
      type: 'geo',
      fields: { lat: '51.5074', lng: '-0.1278' },
    });
    expect(result).toBe('geo:51.5074,-0.1278');
  });
});
