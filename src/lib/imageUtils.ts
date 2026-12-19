/**
 * Compresses an uploaded image file on the client into a small JPEG data URL
 * so it uploads reliably on slow mobile connections and fits well below
 * the 140 KB Firestore attachment limit.
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 520,
  quality = 0.62
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, maxWidth / Math.max(1, img.width));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is not supported on this device.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length > 135000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.44);
    }
    if (dataUrl.length > 135000) {
      const small = document.createElement('canvas');
      small.width = Math.max(1, Math.round(canvas.width * 0.72));
      small.height = Math.max(1, Math.round(canvas.height * 0.72));
      const sctx = small.getContext('2d');
      if (sctx) {
        sctx.drawImage(canvas, 0, 0, small.width, small.height);
        dataUrl = small.toDataURL('image/jpeg', 0.45);
      }
    }
    if (dataUrl.length > 138000) {
      throw new Error('Image is still too large after compression. Please pick a smaller photo.');
    }

    return { dataUrl, mimeType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function downloadCsv(filename: string, headers: string[], rows: string[][]): void {
  const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
