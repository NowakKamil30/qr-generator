import { useDesignStore } from '../../store/design-store';
import { UrlForm } from './forms/UrlForm';
import { WifiForm } from './forms/WifiForm';
import { VCardForm } from './forms/VCardForm';
import { ContactLinkForm } from './forms/ContactLinkForm';

type Tab = 'url' | 'wifi' | 'vcard' | 'contact';

const TABS: { id: Tab; label: string }[] = [
  { id: 'url', label: 'URL/Text' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'vcard', label: 'Contact' },
  { id: 'contact', label: 'Email/SMS/Geo' },
];

function getTabForType(type: string): Tab {
  if (type === 'wifi') return 'wifi';
  if (type === 'vcard') return 'vcard';
  if (type === 'email' || type === 'sms' || type === 'geo') return 'contact';
  return 'url';
}

export function ContentPanel() {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);

  const activeTab = getTabForType(present.content.type);

  function switchTab(tab: Tab) {
    updateDesign((d) => {
      if (tab === 'url') { d.content.type = 'url'; d.content.fields = { url: '' }; }
      else if (tab === 'wifi') { d.content.type = 'wifi'; d.content.fields = { ssid: '', password: '', security: 'WPA', hidden: 'false' }; }
      else if (tab === 'vcard') { d.content.type = 'vcard'; d.content.fields = { firstName: '', lastName: '', phones: [], emails: [] }; }
      else { d.content.type = 'email'; d.content.fields = {}; }
    });
    pushHistory();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === t.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
            onClick={() => switchTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="overflow-y-auto">
        {activeTab === 'url' && <UrlForm />}
        {activeTab === 'wifi' && <WifiForm />}
        {activeTab === 'vcard' && <VCardForm />}
        {activeTab === 'contact' && <ContactLinkForm />}
      </div>
    </div>
  );
}
