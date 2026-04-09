import { PRESETS } from './presets';
import { useDesignStore } from '../../store/design-store';
import type { Preset } from './presets';

interface Props {
  onClose: () => void;
}

const CATEGORIES = ['Minimal', 'Corporate', 'Playful', 'Dark/Neon'] as const;

function PresetTile({ preset, onApply }: { preset: Preset; onApply: () => void }) {
  const { style } = preset.config;
  return (
    <button
      type="button"
      onClick={onApply}
      className="flex flex-col items-center gap-1 p-2 rounded-lg border border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
    >
      <div
        className="w-16 h-16 rounded border border-gray-300 flex items-center justify-center"
        style={{ backgroundColor: style.bgColor }}
      >
        <div
          className="w-10 h-10 rounded"
          style={{ backgroundColor: style.moduleColor }}
        />
      </div>
      <span className="text-xs font-medium text-gray-700">{preset.name}</span>
    </button>
  );
}

export function TemplateGallery({ onClose }: Props) {
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  function applyPreset(preset: Preset) {
    updateDesign((d) => {
      d.style = { ...preset.config.style };
      d.art = { ...preset.config.art };
    });
    pushHistory();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Template Gallery</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900 text-xl leading-none"
            aria-label="Close gallery"
          >
            ×
          </button>
        </div>
        <div className="overflow-y-auto p-4 flex flex-col gap-6">
          {CATEGORIES.map((cat) => (
            <div key={cat}>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">{cat}</h3>
              <div className="grid grid-cols-4 gap-3">
                {PRESETS.filter((p) => p.category === cat).map((preset) => (
                  <PresetTile key={preset.id} preset={preset} onApply={() => applyPreset(preset)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
