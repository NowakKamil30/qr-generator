export interface DesignConfig {
  version: 1;

  content: {
    type: 'url' | 'wifi' | 'vcard' | 'email' | 'sms' | 'geo';
    fields: Record<string, string | string[]>;
  };

  style: {
    errorCorrection: 'L' | 'M' | 'Q' | 'H';
    moduleShape: 'square' | 'rounded' | 'circle' | 'diamond';
    eyeOuter: 'square' | 'rounded' | 'circle';
    eyeInner: 'square' | 'circle';
    moduleColor: string;
    bgColor: string;
    quietZone: number;
  };

  art: {
    backgroundImage: string | null;
    backgroundOpacity: number;
    blendMode: 'normal' | 'multiply' | 'overlay' | 'screen';
  };

  logo: {
    image: string | null;
    sizePercent: number;
    shape: 'square' | 'circle';
    paddingPx: number;
  };

  frame: {
    enabled: boolean;
    style: 'none' | 'simple' | 'rounded' | 'bubble';
    color: string;
    textTop: string;
    textBottom: string;
    fontFamily: string;
    fontSize: number;
  };

  outputSize: number;
}

export const DEFAULT_DESIGN: DesignConfig = {
  version: 1,
  content: {
    type: 'url',
    fields: { url: 'https://example.com' },
  },
  style: {
    errorCorrection: 'H',
    moduleShape: 'square',
    eyeOuter: 'square',
    eyeInner: 'square',
    moduleColor: '#000000',
    bgColor: '#ffffff',
    quietZone: 4,
  },
  art: {
    backgroundImage: null,
    backgroundOpacity: 0.5,
    blendMode: 'normal',
  },
  logo: {
    image: null,
    sizePercent: 20,
    shape: 'square',
    paddingPx: 4,
  },
  frame: {
    enabled: false,
    style: 'none',
    color: '#000000',
    textTop: '',
    textBottom: 'Scan me!',
    fontFamily: 'system-ui',
    fontSize: 14,
  },
  outputSize: 512,
};

export type ScannabilityState = 'idle' | 'checking' | 'valid' | 'invalid';
