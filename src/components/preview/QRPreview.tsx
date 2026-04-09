import { useRef, useEffect, useCallback } from 'react';
import { useDesignStore } from '../../store/design-store';
import { renderQR } from '../../lib/qr-renderer';
import { validateCanvas } from '../../lib/qr-validator';
import { formatContent } from '../../lib/content-formatters';
import { ScanIndicator } from './ScanIndicator';

interface QRPreviewProps {
  canvasRegisterRef?: (canvas: HTMLCanvasElement | null) => void;
}

export function QRPreview({ canvasRegisterRef }: QRPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const validateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const present = useDesignStore((s) => s.present);
  const setScannability = useDesignStore((s) => s.setScannability);

  // Register canvas with parent
  useEffect(() => {
    canvasRegisterRef?.(canvasRef.current);
    return () => canvasRegisterRef?.(null);
  }, [canvasRegisterRef]);

  const scheduleValidation = useCallback(
    (canvas: HTMLCanvasElement, content: string) => {
      if (validateTimerRef.current) clearTimeout(validateTimerRef.current);
      setScannability('checking');
      validateTimerRef.current = setTimeout(() => {
        const result = validateCanvas(canvas, content);
        setScannability(result.status);
      }, 500);
    },
    [setScannability],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (renderTimerRef.current) clearTimeout(renderTimerRef.current);

    renderTimerRef.current = setTimeout(async () => {
      const content = formatContent(present.content);
      if (!content) return;
      try {
        await renderQR(canvas, content, present);
        scheduleValidation(canvas, content);
      } catch (err) {
        console.error('QR render error:', err);
        setScannability('invalid');
      }
    }, 150);

    return () => {
      if (renderTimerRef.current) clearTimeout(renderTimerRef.current);
    };
  }, [present, scheduleValidation, setScannability]);

  useEffect(() => {
    return () => {
      if (validateTimerRef.current) clearTimeout(validateTimerRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative border-2 border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <canvas
          ref={canvasRef}
          style={{ maxWidth: '100%', display: 'block' }}
        />
      </div>
      <ScanIndicator />
    </div>
  );
}
