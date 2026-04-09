import { useDesignStore } from '../../../store/design-store';
import type { DesignConfig } from '../../../types/design';

type SubType = 'email' | 'sms' | 'geo';

export function ContactLinkForm() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const type = present.content.type as SubType;
  const f = present.content.fields;

  function field(key: string) {
    return String(f[key] ?? '');
  }

  function setField(key: string, value: string) {
    updateDesign((d) => {
      d.content.fields = { ...d.content.fields, [key]: value };
    });
  }

  function setSubType(t: SubType) {
    updateDesign((d) => {
      d.content.type = t as DesignConfig['content']['type'];
      d.content.fields = {};
    });
    pushHistory();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {(['email', 'sms', 'geo'] as SubType[]).map((t) => (
          <button
            key={t}
            type="button"
            className={`px-3 py-1 rounded text-sm font-medium border transition-colors ${type === t ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setSubType(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {type === 'email' && (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Email address</span>
            <input type="email" className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={field('address')} onChange={(e) => setField('address', e.target.value)} onBlur={() => pushHistory()} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Subject</span>
            <input type="text" className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={field('subject')} onChange={(e) => setField('subject', e.target.value)} onBlur={() => pushHistory()} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Body</span>
            <textarea className="border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} value={field('body')} onChange={(e) => setField('body', e.target.value)} onBlur={() => pushHistory()} />
          </label>
        </>
      )}

      {type === 'sms' && (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Phone number (E.164 recommended)</span>
            <input type="tel" className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={field('phone')} onChange={(e) => setField('phone', e.target.value)} onBlur={() => pushHistory()} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Message</span>
            <textarea className="border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} value={field('message')} onChange={(e) => setField('message', e.target.value)} onBlur={() => pushHistory()} />
          </label>
        </>
      )}

      {type === 'geo' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-gray-700">Latitude</span>
              <input type="number" step="any" className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={field('lat')} onChange={(e) => setField('lat', e.target.value)} onBlur={() => pushHistory()} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-gray-700">Longitude</span>
              <input type="number" step="any" className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={field('lng')} onChange={(e) => setField('lng', e.target.value)} onBlur={() => pushHistory()} />
            </label>
          </div>
          <p className="text-xs text-amber-600">Note: geo QR support varies by scanner app.</p>
        </>
      )}
    </div>
  );
}
