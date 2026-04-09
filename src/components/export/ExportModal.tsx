import { useState } from 'react';
import { useDesignStore } from '../../store/design-store';
import { exportPng } from '../../lib/export/png';
import { exportSvg } from '../../lib/export/svg';
import { exportPdf } from '../../lib/export/pdf';
import { copyToClipboard } from '../../lib/export/clipboard';
import { formatContent } from '../../lib/content-formatters';

interface Props {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onClose: () => void;
}

type Resolution = 256 | 512 | 1024 | 2048;
type PrintSize = '2cm' | '5cm' | '10cm';

export function ExportModal({ canvasRef, onClose }: Props) {
  const present = useDesignStore((s) => s.present);
  const updateDesign = useDesignStore((s) => s.updateDesign);
  const pushHistory = useDesignStore((s) => s.pushHistory);
  const scannability = useDesignStore((s) => s.scannability);

  const [resolution, setResolution] = useState<Resolution>(present.outputSize as Resolution);
  const [printSize, setPrintSize] = useState<PrintSize>('5cm');
  const [svgWarning, setSvgWarning] = useState(false);
  const [clipboardMsg, setClipboardMsg] = useState<string | null>(null);

  const exportBlocked = scannability === 'invalid';

  function getCanvas(): HTMLCanvasElement | null {
    return canvasRef.current;
  }

  async function handlePng() {
    const canvas = getCanvas();
    if (!canvas) return;
    updateDesign((d) => { d.outputSize = resolution; });
    pushHistory();
    exportPng(canvas);
  }

  async function handleSvg() {
    const hasBg = !!(present.art.backgroundImage || present.logo.image);
    if (hasBg) setSvgWarning(true);
    const content = formatContent(present.content);
    await exportSvg(present, content);
  }

  async function handlePdf() {
    const canvas = getCanvas();
    if (!canvas) return;
    await exportPdf(canvas, printSize);
  }

  async function handleClipboard() {
    const canvas = getCanvas();
    if (!canvas) return;
    try {
      await copyToClipboard(canvas);
      setClipboardMsg('Copied to clipboard!');
    } catch {
      setClipboardMsg('Could not copy. Downloading instead.');
    }
    setTimeout(() => setClipboardMsg(null), 3000);
  }

  const disabledClass = exportBlocked ? 'opacity-50 cursor-not-allowed' : '';
  const title = exportBlocked ? 'Fix your design — current QR cannot be scanned' : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Export</h2>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-900 text-xl">×</button>
        </div>

        {exportBlocked && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">
            Fix your design — current QR cannot be scanned. Export is disabled.
          </p>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">PNG resolution</label>
          <select
            className="border border-gray-300 rounded-md p-2 text-sm w-full"
            value={resolution}
            onChange={(e) => setResolution(Number(e.target.value) as Resolution)}
          >
            {([256, 512, 1024, 2048] as Resolution[]).map((r) => (
              <option key={r} value={r}>{r}×{r} px</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">PDF print size</label>
          <select
            className="border border-gray-300 rounded-md p-2 text-sm w-full"
            value={printSize}
            onChange={(e) => setPrintSize(e.target.value as PrintSize)}
          >
            <option value="2cm">2 cm</option>
            <option value="5cm">5 cm</option>
            <option value="10cm">10 cm</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={exportBlocked}
            title={title}
            onClick={handlePng}
            className={`px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors ${disabledClass}`}
          >
            PNG
          </button>
          <button
            type="button"
            disabled={exportBlocked}
            title={title}
            onClick={handleSvg}
            className={`px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors ${disabledClass}`}
          >
            SVG
          </button>
          <button
            type="button"
            disabled={exportBlocked}
            title={title}
            onClick={handlePdf}
            className={`px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors ${disabledClass}`}
          >
            PDF
          </button>
          <button
            type="button"
            disabled={exportBlocked}
            title={title}
            onClick={handleClipboard}
            className={`px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors ${disabledClass}`}
          >
            Copy
          </button>
        </div>

        {svgWarning && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
            SVG blend modes may not render correctly in all viewers. PNG recommended for reliable output.
          </p>
        )}

        {clipboardMsg && (
          <p className="text-xs text-green-700">{clipboardMsg}</p>
        )}
      </div>
    </div>
  );
}
