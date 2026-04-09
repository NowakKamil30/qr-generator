import QRCode from 'qrcode';
import type { DesignConfig } from '../types/design';

type Matrix = boolean[][];

/** Generate QR module matrix using qrcode lib */
export async function generateMatrix(
  content: string,
  errorCorrection: DesignConfig['style']['errorCorrection'],
): Promise<Matrix> {
  const data = await QRCode.create(content, { errorCorrectionLevel: errorCorrection });
  const size = data.modules.size;
  const matrix: Matrix = [];
  for (let r = 0; r < size; r++) {
    matrix[r] = [];
    for (let c = 0; c < size; c++) {
      matrix[r][c] = data.modules.get(r, c) !== 0;
    }
  }
  return matrix;
}

/** Finder pattern positions (top-left corner of 7×7 finder) */
function isFinderPattern(row: number, col: number, size: number): boolean {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= size - 7) ||
    (row >= size - 7 && col < 7)
  );
}

function drawModuleShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  shape: DesignConfig['style']['moduleShape'],
): void {
  const r = w / 2;
  switch (shape) {
    case 'square':
      ctx.fillRect(x, y, w, w);
      break;
    case 'rounded': {
      const radius = w * 0.3;
      ctx.beginPath();
      ctx.roundRect(x, y, w, w, radius);
      ctx.fill();
      break;
    }
    case 'circle':
      ctx.beginPath();
      ctx.arc(x + r, y + r, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'diamond': {
      const cx = x + r;
      const cy = y + r;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w, cy);
      ctx.lineTo(cx, y + w);
      ctx.lineTo(x, cy);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
}

function drawEyeOuter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  moduleSize: number,
  shape: DesignConfig['style']['eyeOuter'],
  color: string,
): void {
  const s = moduleSize * 7;
  ctx.fillStyle = color;
  if (shape === 'square') {
    ctx.fillRect(x, y, s, s);
    ctx.clearRect(x + moduleSize, y + moduleSize, s - 2 * moduleSize, s - 2 * moduleSize);
  } else if (shape === 'rounded') {
    const r = moduleSize;
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, r);
    ctx.fill();
    ctx.clearRect(x + moduleSize, y + moduleSize, s - 2 * moduleSize, s - 2 * moduleSize);
  } else if (shape === 'circle') {
    const cx = x + s / 2;
    const cy = y + s / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
    ctx.fill();
    const innerR = (s / 2) - moduleSize;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
}

function drawEyeInner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  moduleSize: number,
  shape: DesignConfig['style']['eyeInner'],
  color: string,
): void {
  const s = moduleSize * 3;
  const ox = x + moduleSize * 2;
  const oy = y + moduleSize * 2;
  ctx.fillStyle = color;
  if (shape === 'square') {
    ctx.fillRect(ox, oy, s, s);
  } else {
    ctx.beginPath();
    ctx.arc(ox + s / 2, oy + s / 2, s / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEyes(
  ctx: CanvasRenderingContext2D,
  matrix: Matrix,
  moduleSize: number,
  quietZone: number,
  config: DesignConfig,
): void {
  const size = matrix.length;
  const offset = quietZone * moduleSize;
  const eyePositions = [
    { row: 0, col: 0 },
    { row: 0, col: size - 7 },
    { row: size - 7, col: 0 },
  ];

  for (const { row, col } of eyePositions) {
    const x = offset + col * moduleSize;
    const y = offset + row * moduleSize;
    drawEyeOuter(ctx, x, y, moduleSize, config.style.eyeOuter, config.style.moduleColor);
    drawEyeInner(ctx, x, y, moduleSize, config.style.eyeInner, config.style.moduleColor);
  }
}

export async function renderQR(
  canvas: HTMLCanvasElement,
  content: string,
  config: DesignConfig,
): Promise<void> {
  const { style, art, logo, frame, outputSize } = config;

  // Force H when art overlays active
  const ec = (art.backgroundImage || logo.image) ? 'H' : style.errorCorrection;

  const matrix = await generateMatrix(content, ec);
  const matrixSize = matrix.length;
  const quietZone = style.quietZone;

  const canvasSize = frame.enabled ? outputSize + 60 : outputSize;
  canvas.width = canvasSize;
  canvas.height = canvasSize;

  const qrArea = outputSize;
  const moduleSize = qrArea / (matrixSize + 2 * quietZone);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clear
  ctx.clearRect(0, 0, canvasSize, canvasSize);

  // Draw background
  ctx.fillStyle = style.bgColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  if (art.backgroundImage) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.save();
        ctx.globalAlpha = art.backgroundOpacity;
        ctx.globalCompositeOperation = art.blendMode as GlobalCompositeOperation;
        ctx.drawImage(img, 0, 0, qrArea, qrArea);
        ctx.restore();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = art.backgroundImage!; // non-null: checked above
    });
  }

  // Draw modules (skip finder patterns)
  ctx.fillStyle = style.moduleColor;
  const offset = quietZone * moduleSize;
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (!matrix[r][c]) continue;
      if (isFinderPattern(r, c, matrixSize)) continue;
      const x = offset + c * moduleSize;
      const y = offset + r * moduleSize;
      ctx.fillStyle = style.moduleColor;
      drawModuleShape(ctx, x, y, moduleSize, style.moduleShape);
    }
  }

  // Draw eye patterns
  drawEyes(ctx, matrix, moduleSize, quietZone, config);

  // Draw logo
  if (logo.image) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const logoSize = qrArea * (logo.sizePercent / 100);
        const lx = (qrArea - logoSize) / 2;
        const ly = (qrArea - logoSize) / 2;
        const pad = logo.paddingPx;

        // White halo
        ctx.fillStyle = style.bgColor;
        ctx.fillRect(lx - pad, ly - pad, logoSize + 2 * pad, logoSize + 2 * pad);

        ctx.save();
        ctx.beginPath();
        if (logo.shape === 'circle') {
          ctx.arc(lx + logoSize / 2, ly + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
        } else {
          ctx.rect(lx, ly, logoSize, logoSize);
        }
        ctx.clip();
        ctx.drawImage(img, lx, ly, logoSize, logoSize);
        ctx.restore();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = logo.image!; // non-null: checked above
    });
  }

  // Draw frame
  if (frame.enabled) {
    const frameY = qrArea;
    ctx.fillStyle = frame.color;
    ctx.font = `${frame.fontSize}px ${frame.fontFamily}`;
    ctx.textAlign = 'center';

    if (frame.textTop) {
      ctx.fillText(frame.textTop, canvasSize / 2, frame.fontSize + 4);
    }
    if (frame.textBottom) {
      ctx.fillText(frame.textBottom, canvasSize / 2, frameY + frame.fontSize + 8);
    }

    if (frame.style !== 'none') {
      ctx.strokeStyle = frame.color;
      ctx.lineWidth = 3;
      if (frame.style === 'rounded') {
        ctx.beginPath();
        ctx.roundRect(2, 2, qrArea - 4, qrArea - 4, 12);
        ctx.stroke();
      } else if (frame.style === 'simple') {
        ctx.strokeRect(2, 2, qrArea - 4, qrArea - 4);
      } else if (frame.style === 'bubble') {
        ctx.beginPath();
        ctx.roundRect(2, 2, canvasSize - 4, canvasSize - 4, 20);
        ctx.stroke();
      }
    }
  }
}

/** Build module matrix for SVG export */
export { generateMatrix as buildMatrix };
