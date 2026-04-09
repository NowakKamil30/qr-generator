import { useDesignStore } from '../../../store/design-store';

const PHONE_TYPES = ['CELL', 'WORK', 'HOME'] as const;

export function VCardForm() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const f = present.content.fields;

  function field(key: string) {
    return String(f[key] ?? '');
  }

  function setField(key: string, value: string) {
    updateDesign((d) => {
      d.content.type = 'vcard';
      d.content.fields = { ...d.content.fields, [key]: value };
    });
  }

  const phones = Array.isArray(f['phones']) ? f['phones'] as string[] : [];
  const emails = Array.isArray(f['emails']) ? f['emails'] as string[] : [];

  function setPhones(phones: string[]) {
    updateDesign((d) => {
      d.content.type = 'vcard';
      d.content.fields = { ...d.content.fields, phones };
    });
  }

  function setEmails(emails: string[]) {
    updateDesign((d) => {
      d.content.type = 'vcard';
      d.content.fields = { ...d.content.fields, emails };
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-700">First name</span>
          <input
            type="text"
            className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={field('firstName')}
            onChange={(e) => setField('firstName', e.target.value)}
            onBlur={() => pushHistory()}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-700">Last name</span>
          <input
            type="text"
            className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={field('lastName')}
            onChange={(e) => setField('lastName', e.target.value)}
            onBlur={() => pushHistory()}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Organization</span>
        <input
          type="text"
          className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={field('org')}
          onChange={(e) => setField('org', e.target.value)}
          onBlur={() => pushHistory()}
        />
      </label>

      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Phone numbers</span>
        {phones.map((p, i) => {
          const [type, number] = p.includes('|') ? p.split('|', 2) : ['CELL', p];
          return (
            <div key={i} className="flex gap-2">
              <select
                className="border border-gray-300 rounded-md p-1 text-sm"
                value={type}
                onChange={(e) => {
                  const updated = [...phones];
                  updated[i] = `${e.target.value}|${number}`;
                  setPhones(updated);
                  pushHistory();
                }}
              >
                {PHONE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input
                type="tel"
                className="flex-1 border border-gray-300 rounded-md p-1 text-sm"
                value={number}
                onChange={(e) => {
                  const updated = [...phones];
                  updated[i] = `${type}|${e.target.value}`;
                  setPhones(updated);
                }}
                onBlur={() => pushHistory()}
              />
              <button
                type="button"
                className="text-red-500 px-1"
                onClick={() => { setPhones(phones.filter((_, j) => j !== i)); pushHistory(); }}
              >✕</button>
            </div>
          );
        })}
        <button
          type="button"
          className="text-sm text-indigo-600 hover:underline self-start"
          onClick={() => { setPhones([...phones, 'CELL|']); }}
        >+ Add phone</button>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Email addresses</span>
        {emails.map((e, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="email"
              className="flex-1 border border-gray-300 rounded-md p-1 text-sm"
              value={e}
              onChange={(ev) => {
                const updated = [...emails];
                updated[i] = ev.target.value;
                setEmails(updated);
              }}
              onBlur={() => pushHistory()}
            />
            <button
              type="button"
              className="text-red-500 px-1"
              onClick={() => { setEmails(emails.filter((_, j) => j !== i)); pushHistory(); }}
            >✕</button>
          </div>
        ))}
        <button
          type="button"
          className="text-sm text-indigo-600 hover:underline self-start"
          onClick={() => setEmails([...emails, ''])}
        >+ Add email</button>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Website URL</span>
        <input
          type="url"
          className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={field('url')}
          onChange={(e) => setField('url', e.target.value)}
          onBlur={() => pushHistory()}
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        {(['street', 'city', 'state', 'zip', 'country'] as const).map((k) => (
          <label key={k} className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700 capitalize">{k}</span>
            <input
              type="text"
              className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={field(k)}
              onChange={(e) => setField(k, e.target.value)}
              onBlur={() => pushHistory()}
            />
          </label>
        ))}
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">Note</span>
        <textarea
          className="border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={2}
          value={field('note')}
          onChange={(e) => setField('note', e.target.value)}
          onBlur={() => pushHistory()}
        />
      </label>
    </div>
  );
}
