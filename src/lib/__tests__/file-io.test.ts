import { describe, it, expect } from 'vitest';
import { loadDesign } from '../file-io';
import type { DesignConfig } from '../../types/design';

const validConfig: DesignConfig = {
  version: 1,
  content: { type: 'url', fields: { url: 'https://example.com' } },
  style: {
    errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square',
    eyeInner: 'square', moduleColor: '#000000', bgColor: '#ffffff', quietZone: 4,
  },
  art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
  logo: { image: null, sizePercent: 20, shape: 'square', paddingPx: 4 },
  frame: { enabled: false, style: 'none', color: '#000000', textTop: '', textBottom: 'Scan me!', fontFamily: 'system-ui', fontSize: 14 },
  outputSize: 512,
};

function makeFile(content: string, name = 'design.qrd'): File {
  return new File([content], name, { type: 'application/json' });
}

describe('loadDesign', () => {
  it('loads a valid .qrd file', async () => {
    const file = makeFile(JSON.stringify(validConfig));
    const result = await loadDesign(file);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.config.version).toBe(1);
      expect(result.config.content.type).toBe('url');
    }
  });

  it('rejects invalid JSON', async () => {
    const file = makeFile('not json at all');
    const result = await loadDesign(file);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('JSON');
  });

  it('rejects unknown version', async () => {
    const file = makeFile(JSON.stringify({ ...validConfig, version: 2 }));
    const result = await loadDesign(file);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('version');
  });

  it('rejects oversized background image', async () => {
    const bigImg = 'A'.repeat(3 * 1024 * 1024);
    const config = { ...validConfig, art: { ...validConfig.art, backgroundImage: bigImg } };
    const file = makeFile(JSON.stringify(config));
    const result = await loadDesign(file);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('too large');
  });
});
