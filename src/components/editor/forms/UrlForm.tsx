import { useDesignStore } from '../../../store/design-store';

export function UrlForm() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const url = String(present.content.fields['url'] ?? '');

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">URL or text</span>
        <textarea
          className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={3}
          value={url}
          placeholder="https://example.com"
          onChange={(e) =>
            updateDesign((d) => {
              d.content.type = 'url';
              d.content.fields = { url: e.target.value };
            })
          }
          onBlur={() => pushHistory()}
        />
      </label>
    </div>
  );
}
