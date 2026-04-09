import { useRef, useState, useEffect, useCallback } from 'react';
import { useDesignStore } from './store/design-store';
import { ContentPanel } from './components/editor/ContentPanel';
import { StylePanel } from './components/editor/StylePanel';
import { ArtPanel } from './components/editor/ArtPanel';
import { LogoPanel } from './components/editor/LogoPanel';
import { FramePanel } from './components/editor/FramePanel';
import { QRPreview } from './components/preview/QRPreview';
import { ExportModal } from './components/export/ExportModal';
import { TemplateGallery } from './components/templates/TemplateGallery';
import { saveDesign, loadDesign } from './lib/file-io';

type StyleTab = 'Style' | 'Art' | 'Logo' | 'Frame';
const STYLE_TABS: StyleTab[] = ['Style', 'Art', 'Logo', 'Frame'];

export default function App() {
  const { undo, redo, past, future, setDesign } = useDesignStore();
  const present = useDesignStore((s) => s.present);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [styleTab, setStyleTab] = useState<StyleTab>('Style');
  const [showExport, setShowExport] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'content' | 'style' | 'art'>('content');

  // Keyboard undo/redo
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if (meta && e.key === 'z' && e.shiftKey) { e.preventDefault(); redo(); }
      if (meta && e.key === 'y') { e.preventDefault(); redo(); }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  // QRPreview needs access to its canvas via the canvasRef
  // We wire this by passing a callback to QRPreview that registers the canvas ref
  const registerCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas;
  }, []);

  async function handleLoadFile(file: File) {
    const result = await loadDesign(file);
    if (result.ok) {
      setDesign(result.config);
      setLoadError(null);
    } else {
      setLoadError(result.error);
    }
  }

  // Drag & drop .qrd onto app
  function handleAppDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.qrd')) handleLoadFile(file);
  }

  return (
    <div
      className="min-h-screen bg-gray-50 flex flex-col"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleAppDrop}
    >
      {/* Toolbar */}
      <header className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-2 flex-wrap">
        <span className="font-bold text-gray-900 text-lg mr-2">QR Designer</span>

        <button
          type="button"
          disabled={past.length === 0}
          onClick={undo}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          title="Undo (Ctrl+Z)"
        >
          ↩ Undo
        </button>
        <button
          type="button"
          disabled={future.length === 0}
          onClick={redo}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          title="Redo (Ctrl+Shift+Z)"
        >
          ↪ Redo
        </button>

        <button
          type="button"
          onClick={() => setShowTemplates(true)}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
        >
          Templates
        </button>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
        >
          Open
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".qrd"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleLoadFile(f);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => saveDesign(present)}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
        >
          Save
        </button>

        <button
          type="button"
          onClick={() => setShowExport(true)}
          className="px-4 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 font-medium"
        >
          Export ▾
        </button>
      </header>

      {loadError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-sm text-red-700 flex justify-between">
          {loadError}
          <button type="button" onClick={() => setLoadError(null)} className="text-red-500">×</button>
        </div>
      )}

      {/* Desktop layout */}
      <main className="flex-1 hidden lg:flex">
        {/* Left: Content panel */}
        <aside className="w-72 bg-white border-r border-gray-200 flex flex-col overflow-y-auto p-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Content</h2>
          <ContentPanel />
        </aside>

        {/* Center: QR Preview */}
        <section className="flex-1 flex items-center justify-center p-8">
          <QRPreview canvasRegisterRef={registerCanvas} />
        </section>

        {/* Right: Style panels */}
        <aside className="w-80 bg-white border-l border-gray-200 flex flex-col overflow-y-auto">
          <div className="flex border-b border-gray-200">
            {STYLE_TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setStyleTab(t)}
                className={`flex-1 py-2 text-xs font-medium border-b-2 transition-colors ${styleTab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="p-4 overflow-y-auto flex-1">
            {styleTab === 'Style' && <StylePanel />}
            {styleTab === 'Art' && <ArtPanel />}
            {styleTab === 'Logo' && <LogoPanel />}
            {styleTab === 'Frame' && <FramePanel />}
          </div>
        </aside>
      </main>

      {/* Mobile layout */}
      <main className="flex-1 flex flex-col lg:hidden">
        <section className="p-4 flex justify-center">
          <QRPreview canvasRegisterRef={registerCanvas} />
        </section>

        <div className="flex border-b border-gray-200 bg-white">
          {(['content', 'style', 'art'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMobileTab(t)}
              className={`flex-1 py-2 text-sm font-medium border-b-2 capitalize transition-colors ${mobileTab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 bg-white p-4 overflow-y-auto">
          {mobileTab === 'content' && <ContentPanel />}
          {mobileTab === 'style' && (
            <>
              <div className="flex border-b border-gray-200 mb-4">
                {STYLE_TABS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setStyleTab(t)}
                    className={`flex-1 py-1.5 text-xs font-medium border-b-2 transition-colors ${styleTab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {styleTab === 'Style' && <StylePanel />}
              {styleTab === 'Art' && <ArtPanel />}
              {styleTab === 'Logo' && <LogoPanel />}
              {styleTab === 'Frame' && <FramePanel />}
            </>
          )}
          {mobileTab === 'art' && <ArtPanel />}
        </div>
      </main>

      {showExport && (
        <ExportModal canvasRef={canvasRef} onClose={() => setShowExport(false)} />
      )}
      {showTemplates && (
        <TemplateGallery onClose={() => setShowTemplates(false)} />
      )}
    </div>
  );
}
