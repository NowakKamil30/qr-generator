import { describe, it, expect, beforeEach } from 'vitest';
import { useDesignStore } from '../design-store';

beforeEach(() => {
  // Reset store state between tests
  useDesignStore.setState({
    past: [],
    present: {
      version: 1,
      content: { type: 'url', fields: { url: 'https://example.com' } },
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square', eyeInner: 'square', moduleColor: '#000000', bgColor: '#ffffff', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
      logo: { image: null, sizePercent: 20, shape: 'square', paddingPx: 4 },
      frame: { enabled: false, style: 'none', color: '#000000', textTop: '', textBottom: 'Scan me!', fontFamily: 'system-ui', fontSize: 14 },
      outputSize: 512,
    },
    future: [],
    scannability: 'idle',
  });
});

describe('useDesignStore', () => {
  it('updateDesign mutates present', () => {
    useDesignStore.getState().updateDesign((d) => { d.style.moduleColor = '#ff0000'; });
    expect(useDesignStore.getState().present.style.moduleColor).toBe('#ff0000');
  });

  it('pushHistory adds to past', () => {
    useDesignStore.getState().updateDesign((d) => { d.style.moduleColor = '#ff0000'; });
    useDesignStore.getState().pushHistory();
    expect(useDesignStore.getState().past.length).toBe(1);
  });

  it('undo restores previous state', () => {
    const original = useDesignStore.getState().present.style.moduleColor;
    // Push history BEFORE updating, so original is saved
    useDesignStore.getState().pushHistory();
    useDesignStore.getState().updateDesign((d) => { d.style.moduleColor = '#ff0000'; });
    useDesignStore.getState().pushHistory();
    useDesignStore.getState().updateDesign((d) => { d.style.moduleColor = '#00ff00'; });
    useDesignStore.getState().undo();
    expect(useDesignStore.getState().present.style.moduleColor).toBe('#ff0000');
    useDesignStore.getState().undo();
    expect(useDesignStore.getState().present.style.moduleColor).toBe(original);
  });

  it('redo restores future state', () => {
    useDesignStore.getState().updateDesign((d) => { d.style.moduleColor = '#ff0000'; });
    useDesignStore.getState().pushHistory();
    useDesignStore.getState().updateDesign((d) => { d.style.moduleColor = '#00ff00'; });
    useDesignStore.getState().pushHistory();
    useDesignStore.getState().undo();
    useDesignStore.getState().redo();
    expect(useDesignStore.getState().present.style.moduleColor).toBe('#00ff00');
  });

  it('undo does nothing when past is empty', () => {
    const state = useDesignStore.getState();
    state.undo();
    expect(useDesignStore.getState().past.length).toBe(0);
  });

  it('redo does nothing when future is empty', () => {
    useDesignStore.getState().redo();
    expect(useDesignStore.getState().future.length).toBe(0);
  });

  it('setDesign pushes to history', () => {
    const newConfig = { ...useDesignStore.getState().present, outputSize: 1024 };
    useDesignStore.getState().setDesign(newConfig);
    expect(useDesignStore.getState().past.length).toBe(1);
    expect(useDesignStore.getState().present.outputSize).toBe(1024);
  });

  it('setScannability updates scannability', () => {
    useDesignStore.getState().setScannability('valid');
    expect(useDesignStore.getState().scannability).toBe('valid');
  });
});
