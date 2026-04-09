import { PDFDocument } from 'pdf-lib';

type PrintSize = '2cm' | '5cm' | '10cm';

const SIZE_MM: Record<PrintSize, number> = { '2cm': 20, '5cm': 50, '10cm': 100 };
const MM_PER_INCH = 25.4;
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const PT_PER_INCH = 72;

function mmToPt(mm: number): number {
  return (mm / MM_PER_INCH) * PT_PER_INCH;
}

export async function exportPdf(
  canvas: HTMLCanvasElement,
  printSize: PrintSize = '5cm',
  filename = 'qr-code.pdf',
): Promise<void> {
  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('blob failed'))), 'image/png');
  });
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

  const sizeMm = SIZE_MM[printSize];
  const sizePt = mmToPt(sizeMm);

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
  const pngImage = await pdf.embedPng(pngBytes);

  const x = (A4_WIDTH_PT - sizePt) / 2;
  const y = (A4_HEIGHT_PT - sizePt) / 2;

  page.drawImage(pngImage, { x, y, width: sizePt, height: sizePt });

  const bytes = await pdf.save();
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
