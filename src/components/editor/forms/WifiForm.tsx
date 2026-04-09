import { useDesignStore } from '../../../store/design-store';

const SECURITY_TYPES = ['WPA', 'WPA2', 'WEP', 'nopass'] as const;

export function WifiForm() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const f = present.content.fields;

  function field(key: string) {
    return String(f[key] ?? '');
  }

  function setField(key: string, value: string) {
    updateDesign((d) => {
      d.content.type = 'wifi';
      d.content.fields = { ...d.content.fields, [key]: value };
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">SSID (network name) *</span>
        <input
          type="text"
          className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={field('ssid')}
          onChange={(e) => setField('ssid', e.target.value)}
          onBlur={() => pushHistory()}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Password</span>
        <input
          type="text"
          className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={field('password')}
          onChange={(e) => setField('password', e.target.value)}
          onBlur={() => pushHistory()}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Security type</span>
        <select
          className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={field('security') || 'WPA'}
          onChange={(e) => { setField('security', e.target.value); pushHistory(); }}
        >
          {SECURITY_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={field('hidden') === 'true'}
          onChange={(e) => { setField('hidden', e.target.checked ? 'true' : 'false'); pushHistory(); }}
          className="rounded"
        />
        Hidden network
      </label>
    </div>
  );
}
