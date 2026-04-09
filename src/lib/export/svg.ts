import { generateMatrix } from '../qr-renderer';
import type { DesignConfig } from '../../types/design';

function moduleShapeSvg(
  x: number,
  y: number,
  size: number,
  shape: DesignConfig['style']['moduleShape'],
  color: string,
): string {
  switch (shape) {
    case 'square':
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${color}"/>`;
    case 'rounded': {
      const r = size * 0.3;
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r}" ry="${r}" fill="${color}"/>`;
    }
    case 'circle': {
      const cx = x + size / 2;
      const cy = y + size / 2;
      return `<circle cx="${cx}" cy="${cy}" r="${size * 0.42}" fill="${color}"/>`;
    }
    case 'diamond': {
      const cx = x + size / 2;
      const cy = y + size / 2;
      return `<polygon points="${cx},${y} ${x + size},${cy} ${cx},${y + size} ${x},${cy}" fill="${color}"/>`;
    }
  }
}

function isFinderPattern(row: number, col: number, size: number): boolean {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= size - 7) ||
    (row >= size - 7 && col < 7)
  );
}

export async function exportSvg(
  config: DesignConfig,
  content: string,
  filename = 'qr-code.svg',
): Promise<void> {
  const { style, art, logo, outputSize } = config;
  const ec = (art.backgroundImage || logo.image) ? 'H' : style.errorCorrection;
  const matrix = await generateMatrix(content, ec);
  const matrixSize = matrix.length;
  const quietZone = style.quietZone;
  const moduleSize = outputSize / (matrixSize + 2 * quietZone);
  const offset = quietZone * moduleSize;

  const elements: string[] = [];

  // Background
  elements.push(`<rect width="${outputSize}" height="${outputSize}" fill="${style.bgColor}"/>`);

  // Background image
  if (art.backgroundImage) {
    elements.push(
      `<!-- Note: SVG blend modes may not render correctly in all viewers. PNG recommended for reliable output -->`,
    );
    elements.push(
      `<image href="${art.backgroundImage}" x="0" y="0" width="${outputSize}" height="${outputSize}" opacity="${art.backgroundOpacity}" style="mix-blend-mode:${art.blendMode}"/>`,
    );
  }

  // Modules
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (!matrix[r][c]) continue;
      if (isFinderPattern(r, c, matrixSize)) continue;
      const x = offset + c * moduleSize;
      const y = offset + r * moduleSize;
      elements.push(moduleShapeSvg(x, y, moduleSize, style.moduleShape, style.moduleColor));
    }
  }

  // Eyes (simple square fallback for SVG)
  const eyePositions = [
    { row: 0, col: 0 },
    { row: 0, col: matrixSize - 7 },
    { row: matrixSize - 7, col: 0 },
  ];
  for (const { row, col } of eyePositions) {
    const x = offset + col * moduleSize;
    const y = offset + row * moduleSize;
    const s = moduleSize * 7;
    const border = moduleSize;
    elements.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${style.moduleColor}"/>`);
    elements.push(`<rect x="${x + border}" y="${y + border}" width="${s - 2 * border}" height="${s - 2 * border}" fill="${style.bgColor}"/>`);
    const inner = moduleSize * 3;
    const ix = x + moduleSize * 2;
    const iy = y + moduleSize * 2;
    elements.push(`<rect x="${ix}" y="${iy}" width="${inner}" height="${inner}" fill="${style.moduleColor}"/>`);
  }

  // Logo
  if (logo.image) {
    const logoSize = outputSize * (logo.sizePercent / 100);
    const lx = (outputSize - logoSize) / 2;
    const ly = (outputSize - logoSize) / 2;
    const pad = logo.paddingPx;
    elements.push(`<rect x="${lx - pad}" y="${ly - pad}" width="${logoSize + 2 * pad}" height="${logoSize + 2 * pad}" fill="${style.bgColor}"/>`);
    if (logo.shape === 'circle') {
      elements.push(`<clipPath id="logoClip"><circle cx="${lx + logoSize / 2}" cy="${ly + logoSize / 2}" r="${logoSize / 2}"/></clipPath>`);
      elements.push(`<image href="${logo.image}" x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" clip-path="url(#logoClip)"/>`);
    } else {
      elements.push(`<image href="${logo.image}" x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}"/>`);
    }
  }

  const svgStr = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${outputSize}" height="${outputSize}" viewBox="0 0 ${outputSize} ${outputSize}">
${elements.join('\n')}
</svg>`;

  const blob = new Blob([svgStr], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
