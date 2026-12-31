import qrcode from 'qrcode-generator';

export interface QrRenderResult {
  ok: boolean;
  svg: string;
  byteCount: number;
  version: number;
}

function buildQrPath(text: string, pad: number): { pathData: string; size: number; version: number; byteCount: number } | null {
  const byteCount = new TextEncoder().encode(text).length;
  try {
    const qr = qrcode(0, 'L');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const size = count + pad * 2;
    const dParts: string[] = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          dParts.push(`M${c + pad} ${r + pad}h1v1h-1z`);
        }
      }
    }
    return {
      pathData: dParts.join(''),
      size,
      version: Math.max(1, Math.round((count - 17) / 4)),
      byteCount
    };
  } catch {
    return null;
  }
}

/**
 * Renders a hyper-realistic laser-engraved single-<path> QR matrix SVG directly into
 * the molded ABS / milled aluminum battery door (transparent background, 2-layer 3D bevel relief).
 */
export function generateQrSvg(text: string): QrRenderResult {
  const byteCount = new TextEncoder().encode(text).length;
  const built = buildQrPath(text, 3);
  if (!built) {
    return { ok: false, svg: '', byteCount, version: 0 };
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${built.size} ${built.size}" shape-rendering="crispEdges" class="qr-etched-svg" role="img" aria-label="Laser-Engraved Cartridge QR Code">
    <path d="${built.pathData}" transform="translate(0, 0.26)" fill="var(--qr-bevel-hi, rgba(255,255,255,0.45))"/>
    <path d="${built.pathData}" fill="var(--qr-etch-ink, #171819)"/>
  </svg>`;
  return { ok: true, svg, byteCount: built.byteCount, version: built.version };
}

/**
 * High-contrast flat white/black QR SVG for the tap-to-enlarge full-screen scan modal.
 */
export function generateHighContrastQrSvg(text: string): QrRenderResult {
  const byteCount = new TextEncoder().encode(text).length;
  const built = buildQrPath(text, 4);
  if (!built) {
    return { ok: false, svg: '', byteCount, version: 0 };
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${built.size} ${built.size}" shape-rendering="crispEdges" role="img" aria-label="Scannable Cartridge QR Code">
    <rect width="${built.size}" height="${built.size}" fill="#ffffff"/>
    <path d="${built.pathData}" fill="#000000"/>
  </svg>`;
  return { ok: true, svg, byteCount: built.byteCount, version: built.version };
}
