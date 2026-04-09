import type { DesignConfig } from '../types/design';

const MAX_IMAGE_BASE64_BYTES = 2 * 1024 * 1024; // 2 MB

export function saveDesign(config: DesignConfig): void {
  const json = JSON.stringify(config, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  a.href = url;
  a.download = `design-${ts}.qrd`;
  a.click();
  URL.revokeObjectURL(url);
}

export type LoadResult =
  | { ok: true; config: DesignConfig }
  | { ok: false; error: string };

export async function loadDesign(file: File): Promise<LoadResult> {
  const text = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Invalid JSON in .qrd file' };
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return { ok: false, error: 'Invalid design file format' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj['version'] !== 1) {
    return { ok: false, error: `Unknown design version: ${String(obj['version'])}` };
  }

  // Validate image sizes
  const artBg = (obj['art'] as Record<string, unknown> | undefined)?.['backgroundImage'];
  if (typeof artBg === 'string' && artBg.length > MAX_IMAGE_BASE64_BYTES) {
    return { ok: false, error: 'Design file contains images that are too large. Re-upload images manually.' };
  }
  const logoImg = (obj['logo'] as Record<string, unknown> | undefined)?.['image'];
  if (typeof logoImg === 'string' && logoImg.length > MAX_IMAGE_BASE64_BYTES) {
    return { ok: false, error: 'Design file contains images that are too large. Re-upload images manually.' };
  }

  return { ok: true, config: parsed as DesignConfig };
}
