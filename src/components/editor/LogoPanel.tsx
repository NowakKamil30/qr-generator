import { useDesignStore } from '../../store/design-store';
import { ImageDropzone } from '../shared/ImageDropzone';
import { Slider } from '../shared/Slider';
import { useState } from 'react';

export function LogoPanel() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);
  const [error, setError] = useState<string | null>(null);

  const { logo, art } = present;
  const showHighArtWarning = !!(logo.image && art.backgroundImage);

  return (
    <div className="flex flex-col gap-4">
      {!logo.image ? (
        <ImageDropzone
          label="Logo image (PNG/SVG, max 1 MB)"
          accept="image/png,image/svg+xml"
          maxBytes={1024 * 1024}
          onImage={(uri) => {
            setError(null);
            updateDesign((d) => { d.logo.image = uri; });
            pushHistory();
          }}
          onError={setError}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <img
            src={logo.image}
            alt="Logo preview"
            className="w-20 h-20 object-contain rounded border border-gray-200 self-start"
          />
          <button
            type="button"
            className="text-sm text-red-600 hover:underline self-start"
            onClick={() => {
              updateDesign((d) => { d.logo.image = null; });
              pushHistory();
            }}
          >
            Remove logo
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}

      {showHighArtWarning && (
        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded p-2">
          High art overlay — validate scan before exporting
        </p>
      )}

      <Slider
        label="Logo size (%)"
        min={10}
        max={30}
        value={logo.sizePercent}
        onChange={(v) => updateDesign((d) => { d.logo.sizePercent = v; })}
      />

      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Shape mask</p>
        <div className="flex gap-2">
          {(['square', 'circle'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { updateDesign((d) => { d.logo.shape = s; }); pushHistory(); }}
              className={`px-3 py-1 rounded border text-sm capitalize transition-colors ${logo.shape === s ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <Slider
        label="Padding (px)"
        min={0}
        max={12}
        value={logo.paddingPx}
        onChange={(v) => updateDesign((d) => { d.logo.paddingPx = v; })}
      />
    </div>
  );
}
