import { useDesignStore } from '../../store/design-store';
import { ColorPicker } from '../shared/ColorPicker';
import { Slider } from '../shared/Slider';
import type { DesignConfig } from '../../types/design';

type ModuleShape = DesignConfig['style']['moduleShape'];
type EyeOuter = DesignConfig['style']['eyeOuter'];
type EyeInner = DesignConfig['style']['eyeInner'];
type EC = DesignConfig['style']['errorCorrection'];

const MODULE_SHAPES: { id: ModuleShape; label: string; icon: string }[] = [
  { id: 'square', label: 'Square', icon: '■' },
  { id: 'rounded', label: 'Rounded', icon: '▣' },
  { id: 'circle', label: 'Circle', icon: '●' },
  { id: 'diamond', label: 'Diamond', icon: '◆' },
];

const EYE_OUTER_SHAPES: { id: EyeOuter; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
];

const EYE_INNER_SHAPES: { id: EyeInner; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'circle', label: 'Circle' },
];

const EC_LEVELS: { id: EC; label: string }[] = [
  { id: 'L', label: 'L (7%)' },
  { id: 'M', label: 'M (15%)' },
  { id: 'Q', label: 'Q (25%)' },
  { id: 'H', label: 'H (30%)' },
];

export function StylePanel() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const { style, art, logo } = present;
  const artActive = !!(art.backgroundImage || logo.image);

  function set<K extends keyof DesignConfig['style']>(key: K, val: DesignConfig['style'][K]) {
    updateDesign((d) => { (d.style as Record<string, unknown>)[key] = val; });
    pushHistory();
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Module shape</p>
        <div className="grid grid-cols-4 gap-2">
          {MODULE_SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => set('moduleShape', s.id)}
              className={`flex flex-col items-center p-2 rounded border transition-colors text-lg ${style.moduleShape === s.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}
              title={s.label}
            >
              {s.icon}
              <span className="text-xs mt-1">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Eye outer shape</p>
        <div className="flex gap-2">
          {EYE_OUTER_SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => set('eyeOuter', s.id)}
              className={`px-3 py-1 rounded border text-sm transition-colors ${style.eyeOuter === s.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Eye inner shape</p>
        <div className="flex gap-2">
          {EYE_INNER_SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => set('eyeInner', s.id)}
              className={`px-3 py-1 rounded border text-sm transition-colors ${style.eyeInner === s.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <ColorPicker label="Module color" value={style.moduleColor} onChange={(c) => set('moduleColor', c)} />
      </div>
      <div className="relative">
        <ColorPicker label="Background color" value={style.bgColor} onChange={(c) => set('bgColor', c)} />
      </div>

      <Slider
        label="Quiet zone (modules)"
        min={1}
        max={8}
        value={style.quietZone}
        onChange={(v) => set('quietZone', v)}
      />

      {!artActive && (
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Error correction</p>
          <div className="flex gap-2 flex-wrap">
            {EC_LEVELS.map((ec) => (
              <button
                key={ec.id}
                type="button"
                onClick={() => set('errorCorrection', ec.id)}
                className={`px-3 py-1 rounded border text-sm transition-colors ${style.errorCorrection === ec.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
              >
                {ec.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {artActive && (
        <p className="text-xs text-amber-600">Error correction is forced to H (30%) while art overlays are active.</p>
      )}
    </div>
  );
}
