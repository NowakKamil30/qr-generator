import type { DesignConfig } from '../../types/design';

type StylePreset = Pick<DesignConfig, 'style' | 'art'>;

export interface Preset {
  id: string;
  name: string;
  category: 'Minimal' | 'Corporate' | 'Playful' | 'Dark/Neon';
  config: StylePreset;
}

export const PRESETS: Preset[] = [
  // Minimal (4)
  {
    id: 'minimal-classic',
    name: 'Classic',
    category: 'Minimal',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square', eyeInner: 'square', moduleColor: '#000000', bgColor: '#ffffff', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'minimal-dots',
    name: 'Dots',
    category: 'Minimal',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'circle', eyeOuter: 'circle', eyeInner: 'circle', moduleColor: '#222222', bgColor: '#f9f9f9', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'minimal-soft',
    name: 'Soft',
    category: 'Minimal',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'rounded', eyeOuter: 'rounded', eyeInner: 'square', moduleColor: '#374151', bgColor: '#f3f4f6', quietZone: 5 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'minimal-diamond',
    name: 'Diamond',
    category: 'Minimal',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'diamond', eyeOuter: 'square', eyeInner: 'square', moduleColor: '#1f2937', bgColor: '#ffffff', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  // Corporate (4)
  {
    id: 'corp-blue',
    name: 'Blue',
    category: 'Corporate',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square', eyeInner: 'square', moduleColor: '#1d4ed8', bgColor: '#eff6ff', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'corp-green',
    name: 'Green',
    category: 'Corporate',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'rounded', eyeOuter: 'rounded', eyeInner: 'square', moduleColor: '#15803d', bgColor: '#f0fdf4', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'corp-grey',
    name: 'Slate',
    category: 'Corporate',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square', eyeInner: 'circle', moduleColor: '#475569', bgColor: '#f8fafc', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'corp-red',
    name: 'Red',
    category: 'Corporate',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'rounded', eyeInner: 'square', moduleColor: '#b91c1c', bgColor: '#fff1f2', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  // Playful (4)
  {
    id: 'play-orange',
    name: 'Sunny',
    category: 'Playful',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'circle', eyeOuter: 'circle', eyeInner: 'circle', moduleColor: '#ea580c', bgColor: '#fff7ed', quietZone: 5 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'play-purple',
    name: 'Grape',
    category: 'Playful',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'rounded', eyeOuter: 'circle', eyeInner: 'circle', moduleColor: '#7c3aed', bgColor: '#f5f3ff', quietZone: 5 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'play-pink',
    name: 'Bubblegum',
    category: 'Playful',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'circle', eyeOuter: 'rounded', eyeInner: 'circle', moduleColor: '#db2777', bgColor: '#fdf2f8', quietZone: 5 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'play-teal',
    name: 'Teal',
    category: 'Playful',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'diamond', eyeOuter: 'circle', eyeInner: 'circle', moduleColor: '#0d9488', bgColor: '#f0fdfa', quietZone: 5 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  // Dark/Neon (4)
  {
    id: 'dark-neon-green',
    name: 'Matrix',
    category: 'Dark/Neon',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square', eyeInner: 'square', moduleColor: '#22c55e', bgColor: '#0a0a0a', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'dark-neon-blue',
    name: 'Cyber',
    category: 'Dark/Neon',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'square', eyeOuter: 'square', eyeInner: 'circle', moduleColor: '#38bdf8', bgColor: '#0c1a2e', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'dark-neon-purple',
    name: 'Neon',
    category: 'Dark/Neon',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'rounded', eyeOuter: 'rounded', eyeInner: 'circle', moduleColor: '#e879f9', bgColor: '#120820', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
  {
    id: 'dark-orange',
    name: 'Ember',
    category: 'Dark/Neon',
    config: {
      style: { errorCorrection: 'H', moduleShape: 'circle', eyeOuter: 'circle', eyeInner: 'circle', moduleColor: '#fb923c', bgColor: '#1a0a00', quietZone: 4 },
      art: { backgroundImage: null, backgroundOpacity: 0.5, blendMode: 'normal' },
    },
  },
];
