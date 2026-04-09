import { useDesignStore } from '../../store/design-store';
import { ColorPicker } from '../shared/ColorPicker';
import { Slider } from '../shared/Slider';
import type { DesignConfig } from '../../types/design';

type FrameStyle = DesignConfig['frame']['style'];

const FRAME_STYLES: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'simple', label: 'Simple' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'bubble', label: 'Bubble' },
];

const FONT_FAMILIES = [
  'system-ui',
  'serif',
  'monospace',
  "'Roboto', sans-serif",
  "'Playfair Display', serif",
  "'Space Mono', monospace",
];

export function FramePanel() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const { frame } = present;

  function setFrame<K extends keyof DesignConfig['frame']>(key: K, val: DesignConfig['frame'][K]) {
    updateDesign((d) => { (d.frame as Record<string, unknown>)[key] = val; });
    pushHistory();
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={frame.enabled}
          onChange={(e) => setFrame('enabled', e.target.checked)}
          className="rounded"
        />
        <span className="text-sm font-medium text-gray-700">Enable frame</span>
      </label>

      {frame.enabled && (
        <>
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Frame style</p>
            <div className="flex gap-2 flex-wrap">
              {FRAME_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFrame('style', s.id)}
                  className={`px-3 py-1 rounded border text-sm transition-colors ${frame.style === s.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <ColorPicker label="Frame color" value={frame.color} onChange={(c) => setFrame('color', c)} />
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Top text</span>
            <input
              type="text"
              className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={frame.textTop}
              onChange={(e) => updateDesign((d) => { d.frame.textTop = e.target.value; })}
              onBlur={() => pushHistory()}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Bottom text</span>
            <input
              type="text"
              className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Scan me!"
              value={frame.textBottom}
              onChange={(e) => updateDesign((d) => { d.frame.textBottom = e.target.value; })}
              onBlur={() => pushHistory()}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Font family</span>
            <select
              className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={frame.fontFamily}
              onChange={(e) => setFrame('fontFamily', e.target.value)}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>{f.replace(/'/g, '')}</option>
              ))}
            </select>
          </label>

          <Slider
            label="Font size (px)"
            min={8}
            max={32}
            value={frame.fontSize}
            onChange={(v) => setFrame('fontSize', v)}
          />
        </>
      )}
    </div>
  );
}
