import { create } from 'zustand';
import { produce } from 'immer';
import { DEFAULT_DESIGN } from '../types/design';
import type { DesignConfig, ScannabilityState } from '../types/design';

const MAX_HISTORY = 50;

interface DesignStore {
  past: DesignConfig[];
  present: DesignConfig;
  future: DesignConfig[];

  scannability: ScannabilityState;

  // Actions
  updateDesign: (updater: (draft: DesignConfig) => void) => void;
  setDesign: (config: DesignConfig) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
  setScannability: (state: ScannabilityState) => void;
}

export const useDesignStore = create<DesignStore>((set) => ({
  past: [],
  present: DEFAULT_DESIGN,
  future: [],
  scannability: 'idle',

  updateDesign: (updater) =>
    set((state) => ({
      present: produce(state.present, updater),
      // Don't push history automatically for each keystroke — use pushHistory
    })),

  setDesign: (config) =>
    set((state) => ({
      past: [...state.past.slice(-MAX_HISTORY + 1), state.present],
      present: config,
      future: [],
    })),

  pushHistory: () =>
    set((state) => ({
      past: [...state.past.slice(-MAX_HISTORY + 1), state.present],
      future: [],
    })),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.present],
        present: next,
        future: state.future.slice(1),
      };
    }),

  setScannability: (s) => set({ scannability: s }),
}));
