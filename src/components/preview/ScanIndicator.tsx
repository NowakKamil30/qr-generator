import { useDesignStore } from '../../store/design-store';

export function ScanIndicator() {
  const scannability = useDesignStore((s) => s.scannability);

  if (scannability === 'idle') return null;

  const config = {
    checking: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300', label: 'Checking…' },
    valid: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300', label: 'Scannable ✓' },
    invalid: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300', label: 'Cannot scan ✗' },
  }[scannability];

  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold ${config.bg} ${config.text} ${config.border}`}>
      {scannability === 'checking' && (
        <span className="mr-1 animate-spin inline-block w-3 h-3 border-2 border-yellow-600 border-t-transparent rounded-full" />
      )}
      {config.label}
    </div>
  );
}
