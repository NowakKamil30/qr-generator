import jsQR from 'jsqr';

export type ValidationResult =
  | { status: 'valid'; decoded: string }
  | { status: 'invalid'; reason: string };

export function validateCanvas(
  canvas: HTMLCanvasElement,
  expectedContent: string,
): ValidationResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { status: 'invalid', reason: 'No canvas context' };

  const { width, height } = canvas;
  const imageData = ctx.getImageData(0, 0, width, height);
  const result = jsQR(imageData.data, width, height);

  if (!result) {
    return { status: 'invalid', reason: 'jsQR returned null' };
  }

  // Compare decoded vs expected (URL-decoded comparison for tolerance)
  const decoded = result.data;
  const matches =
    decoded === expectedContent ||
    safeDecodeURIComponent(decoded) === safeDecodeURIComponent(expectedContent);

  if (matches) {
    return { status: 'valid', decoded };
  }

  return { status: 'invalid', reason: `Decoded "${decoded}" does not match expected` };
}

function safeDecodeURIComponent(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
