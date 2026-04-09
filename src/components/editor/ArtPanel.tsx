import { useDesignStore } from '../../store/design-store';
import { ImageDropzone } from '../shared/ImageDropzone';
import { Slider } from '../shared/Slider';
import type { DesignConfig } from '../../types/design';
import { useState } from 'react';

type BlendMode = DesignConfig['art']['blendMode'];

const BLEND_MODES: BlendMode[] = ['normal', 'multiply', 'overlay', 'screen'];

export function ArtPanel() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);
  const [error, setError] = useState<string | null>(null);

  const { art } = present;

  return (
    <div className="flex flex-col gap-4">
      {!art.backgroundImage ? (
        <ImageDropzone
          label="Background image (PNG/JPG/WebP, max 5 MB)"
          onImage={(uri) => {
            setError(null);
            updateDesign((d) => { d.art.backgroundImage = uri; });
            pushHistory();
          }}
          onError={setError}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <img
            src={art.backgroundImage}
            alt="Background preview"
            className="w-full h-24 object-cover rounded border border-gray-200"
          />
          <button
            type="button"
            className="text-sm text-red-600 hover:underline self-start"
            onClick={() => {
              updateDesign((d) => { d.art.backgroundImage = null; });
              pushHistory();
            }}
          >
            Remove image
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}

      <Slider
        label="Opacity"
        min={0}
        max={100}
        value={Math.round(art.backgroundOpacity * 100)}
        onChange={(v) => {
          updateDesign((d) => { d.art.backgroundOpacity = v / 100; });
        }}
      />

      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Blend mode</p>
        <div className="flex gap-2 flex-wrap">
          {BLEND_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { updateDesign((d) => { d.art.blendMode = m; }); pushHistory(); }}
              className={`px-3 py-1 rounded border text-sm capitalize transition-colors ${art.blendMode === m ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
