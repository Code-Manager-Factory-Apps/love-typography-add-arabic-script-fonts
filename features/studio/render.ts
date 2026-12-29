import { fonts, loadFont } from '../../shared/fonts';
import { isArabic } from '../../shared/directions';
import type { Design } from '../../shared/storage';

const SHEET_WIDTH = 800;
const SHEET_HEIGHT = 500;
const INSET = 40;
const CONTENT_WIDTH = SHEET_WIDTH - INSET * 2;
const CONTENT_HEIGHT = SHEET_HEIGHT - INSET * 2;
const PAPER = '#f6f5ef';
const INK = '#151513';
const ACCENT = '#ff5325';
const RULE = '#c9c8c0';

type Placement = {
  text: string;
  x: number;
  y: number;
  anchor: CanvasTextAlign;
  angle: number;
  direction: 'ltr' | 'rtl';
  width: number;
  inkLeft: number;
  inkRight: number;
  ascent: number;
  descent: number;
};
type SheetLayout = { placements: Placement[]; ascent: number; descent: number; xHeight: number; overflow: boolean };
const paintTokens = new WeakMap<HTMLCanvasElement, number>();

function validateDesignBounds(d: Design): void {
  if (typeof d.text !== 'string' || d.text.length > 10_000) throw new RangeError('Design text must be 10,000 characters or fewer.');
  if (!Number.isFinite(d.size) || d.size < 12 || d.size > 180) throw new RangeError('Type size must be between 12 and 180 px.');
  if (!Number.isFinite(d.tracking) || d.tracking < -4 || d.tracking > 24) throw new RangeError('Tracking must be between -4 and 24 px.');
  if (!Number.isFinite(d.leading) || d.leading < 0.8 || d.leading > 2) throw new RangeError('Leading must be between 0.8 and 2.');
  if (!Number.isFinite(d.weight) || d.weight < 100 || d.weight > 900) throw new RangeError('Font weight must be between 100 and 900.');
  if (d.angle !== undefined && (!Number.isFinite(d.angle) || d.angle < -180 || d.angle > 180)) throw new RangeError('Angle must be between -180 and 180 degrees.');
  if (d.x !== undefined && (!Number.isFinite(d.x) || d.x < 0 || d.x > SHEET_WIDTH)) throw new RangeError('Horizontal position must be within the sheet.');
  if (d.y !== undefined && (!Number.isFinite(d.y) || d.y < 0 || d.y > SHEET_HEIGHT)) throw new RangeError('Vertical position must be within the sheet.');
}
function resolvedDirection(d: Design): NonNullable<Design['direction']> { return d.direction ?? 'Straight'; }
function transformedText(text: string, casing: Design['casing']): string {
  return casing === 'uppercase' ? text.toUpperCase() : casing === 'lowercase' ? text.toLowerCase() : text;
}
function canvasDirection(ctx: CanvasRenderingContext2D, dir: 'ltr' | 'rtl'): void {
  // Canvas direction is supported by modern browsers and is needed for native bidi shaping.
  ctx.direction = dir;
}
function measure(ctx: CanvasRenderingContext2D, text: string) {
  const m = ctx.measureText(text);
  return {
    width: m.width,
    inkLeft: Number.isFinite(m.actualBoundingBoxLeft) ? m.actualBoundingBoxLeft : 0,
    inkRight: Number.isFinite(m.actualBoundingBoxRight) ? m.actualBoundingBoxRight : m.width,
    ascent: m.actualBoundingBoxAscent || parseFloat(ctx.font) * 0.72,
    descent: m.actualBoundingBoxDescent || parseFloat(ctx.font) * 0.22,
  };
}
function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    if (!paragraph) { lines.push(''); continue; }
    let line = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) { lines.push(line); line = word; }
      else line = next;
    }
    if (line) lines.push(line);
  }
  return lines;
}
function placement(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, dir: 'ltr' | 'rtl', angle = 0): Placement {
  canvasDirection(ctx, dir);
  const m = measure(ctx, text);
  return { text, x, y, anchor: dir === 'rtl' ? 'right' : 'left', angle, direction: dir, ...m };
}
function layoutSheet(ctx: CanvasRenderingContext2D, d: Design, family: string, weight: number, arabic: boolean): SheetLayout {
  ctx.font = `${weight} ${d.size}px "${family}"`;
  ctx.textBaseline = 'alphabetic';
  const dir = arabic ? 'rtl' : 'ltr';
  const text = transformedText(d.text, d.casing);
  const mode = resolvedDirection(d);
  const lineHeight = d.size * d.leading;
  const sample = measure(ctx, arabic ? 'مَ' : 'Hg');
  const xHeight = measure(ctx, arabic ? 'م' : 'x').ascent;
  let placements: Placement[] = [];
  if (mode === 'Radial') {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const ring = Math.max(64, Math.min(CONTENT_WIDTH, CONTENT_HEIGHT) * 0.34);
    // One word repeats around the ring; otherwise words remain intact and follow the script's reading sequence.
    const items = words.length === 1 ? Array.from({ length: 8 }, () => words[0]) : words;
    placements = items.map((word, i) => {
      const logical = (i / items.length) * Math.PI * 2 - Math.PI / 2;
      const theta = arabic ? -logical : logical;
      const x = SHEET_WIDTH / 2 + Math.cos(theta) * ring;
      const y = SHEET_HEIGHT / 2 + Math.sin(theta) * ring;
      const tangent = theta + Math.PI / 2;
      return placement(ctx, word, x, y, dir, tangent * 180 / Math.PI);
    });
  } else if (mode === 'Cascade') {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const items = words.length ? words : [''];
    const startX = SHEET_WIDTH / 2 + (arabic ? CONTENT_WIDTH / 3 : -CONTENT_WIDTH / 3);
    placements = items.map((word, i) => placement(ctx, word, startX + (arabic ? -1 : 1) * i * d.size * 0.72, SHEET_HEIGHT / 2 - (items.length - 1) * lineHeight / 2 + i * lineHeight, dir));
  } else if (mode === 'Vertical' && (d.vertical ?? 'joined') === 'stacked') {
    const segmenter = new Intl.Segmenter('ar', { granularity: 'grapheme' });
    const graphemes = [...segmenter.segment(text)].map((part) => part.segment).filter((part) => !/^\s+$/.test(part));
    const startY = SHEET_HEIGHT / 2 - ((graphemes.length - 1) * lineHeight) / 2;
    placements = graphemes.map((grapheme, i) => placement(ctx, grapheme, SHEET_WIDTH / 2, startY + i * lineHeight, dir));
  } else {
    const lines = wrapWords(ctx, text, CONTENT_WIDTH);
    const maxWidth = Math.max(0, ...lines.map((line) => ctx.measureText(line).width));
    const firstY = SHEET_HEIGHT / 2 - ((lines.length - 1) * lineHeight) / 2 + sample.ascent / 2;
    placements = lines.map((line, i) => {
      const width = ctx.measureText(line).width;
      const align = d.align;
      const left = align === 'center' ? SHEET_WIDTH / 2 - width / 2 : align === 'right' ? SHEET_WIDTH - INSET - width : INSET;
      const x = dir === 'rtl' ? left + width : left;
      return placement(ctx, line, x, firstY + i * lineHeight, dir, mode === 'Vertical' ? 90 : mode === 'Angled' ? (d.angle ?? -15) : 0);
    });
    // Track the widest measured run for an empty/short centered block's transform origin.
    void maxWidth;
  }
  const mirror = mode === 'Mirror';
  const free = mode === 'Free';
  const centerX = free ? (d.x ?? 400) : SHEET_WIDTH / 2;
  const centerY = free ? (d.y ?? 250) : SHEET_HEIGHT / 2;
  // Center the whole block before applying its mode transform. Free keeps its requested translation.
  if (['Angled', 'Vertical'].includes(mode)) {
    const minX = Math.min(...placements.map((p) => p.x));
    const maxX = Math.max(...placements.map((p) => p.x));
    const minY = Math.min(...placements.map((p) => p.y));
    const maxY = Math.max(...placements.map((p) => p.y));
    const dx = SHEET_WIDTH / 2 - (minX + maxX) / 2;
    const dy = SHEET_HEIGHT / 2 - (minY + maxY) / 2;
    placements = placements.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
  }
  if (free) {
    const dx = centerX - SHEET_WIDTH / 2;
    const dy = centerY - SHEET_HEIGHT / 2;
    placements = placements.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy, angle: d.angle ?? 0 }));
  }
  const transformed = placements.map((p) => {
    const theta = p.angle * Math.PI / 180;
    // Canvas metrics are relative to the alignment point. For a right anchored RTL run,
    // actualBoundingBoxLeft is the ink extent toward the line's beginning (left).
    const localLeft = -p.inkLeft;
    const localRight = p.inkRight;
    const corners = [[localLeft, -p.ascent], [localRight, -p.ascent], [localLeft, p.descent], [localRight, p.descent]]
      .map(([x, y]) => [p.x + x * Math.cos(theta) - y * Math.sin(theta), p.y + x * Math.sin(theta) + y * Math.cos(theta)]);
    return { minX: Math.min(...corners.map((c) => c[0])), maxX: Math.max(...corners.map((c) => c[0])), minY: Math.min(...corners.map((c) => c[1])), maxY: Math.max(...corners.map((c) => c[1])) };
  });
  const overflow = transformed.some((b) => b.minX < INSET - 0.5 || b.maxX > SHEET_WIDTH - INSET + 0.5 || b.minY < INSET - 0.5 || b.maxY > SHEET_HEIGHT - INSET + 0.5);
  return { placements, ascent: sample.ascent, descent: sample.descent, xHeight, overflow };
}
function drawGuides(ctx: CanvasRenderingContext2D, layout: SheetLayout): void {
  ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = RULE;
  ctx.strokeRect(INSET + 0.5, INSET + 0.5, CONTENT_WIDTH - 1, CONTENT_HEIGHT - 1);
  for (const p of layout.placements) {
    const y = p.y;
    ctx.strokeStyle = RULE; ctx.beginPath(); ctx.moveTo(INSET, y - layout.ascent); ctx.lineTo(760, y - layout.ascent); ctx.moveTo(INSET, y + layout.descent); ctx.lineTo(760, y + layout.descent); ctx.stroke();
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,83,37,.55)'; ctx.beginPath(); ctx.moveTo(INSET, y - layout.xHeight); ctx.lineTo(760, y - layout.xHeight); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = ACCENT; ctx.beginPath(); ctx.moveTo(INSET, y); ctx.lineTo(760, y); ctx.stroke();
  }
  ctx.restore();
}
function renderToCanvas(canvas: HTMLCanvasElement, d: Design, family: string, weight: number, arabic: boolean, scale: number, includeGuides: boolean): SheetLayout {
  const w = Math.round(SHEET_WIDTH * scale); const h = Math.round(SHEET_HEIGHT * scale);
  if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Could not acquire 2D canvas context.');
  ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT);
  const layout = layoutSheet(ctx, d, family, weight, arabic);
  if (includeGuides) drawGuides(ctx, layout);
  ctx.save(); ctx.font = `${weight} ${d.size}px "${family}"`; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK;
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = arabic ? '0px' : `${d.tracking}px`;
  if (resolvedDirection(d) === 'Mirror') { ctx.translate(SHEET_WIDTH, 0); ctx.scale(-1, 1); }
  for (const p of layout.placements) {
    ctx.save(); ctx.direction = p.direction; ctx.textAlign = p.anchor; ctx.translate(p.x, p.y); ctx.rotate(p.angle * Math.PI / 180);
    // Every ordinary run is shaped in one browser draw call, preserving Arabic joining and bidi order.
    ctx.fillText(p.text, 0, 0); ctx.restore();
  }
  ctx.restore(); return layout;
}
function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; link.style.display = 'none'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function getFontFormat(dataUrl: string): 'woff2' | 'opentype' | 'truetype' {
  if (dataUrl.startsWith('data:font/otf')) return 'opentype'; if (dataUrl.startsWith('data:font/ttf')) return 'truetype'; return 'woff2';
}
function esc(value: string): string { return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]!); }
function buildSvgDocument(d: Design, family: string, dataUrl: string, weight: number, arabic: boolean, layout: SheetLayout): string {
  const direction = arabic ? 'rtl' : 'ltr';
  const defs = `<defs><style>@font-face{font-family:'${esc(family)}';src:url('${dataUrl}') format('${getFontFormat(dataUrl)}');font-weight:${weight};font-style:normal}</style></defs>`;
  const guide = d.guides ? `<g fill="none" stroke="${RULE}"><rect x="40.5" y="40.5" width="719" height="419"/><path d="M40 250H760" stroke="${ACCENT}"/></g>` : '';
  const mirror = resolvedDirection(d) === 'Mirror';
  const texts = layout.placements.map((p) => {
    const anchor = (p.anchor === 'right') === (p.direction === 'rtl') ? 'start' : 'end';
    return `<text x="0" y="0" text-anchor="${anchor}" direction="${p.direction}" unicode-bidi="isolate" xml:space="preserve" transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.angle.toFixed(2)})">${esc(p.text)}</text>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500" lang="${arabic ? 'ar' : 'en'}" direction="${direction}">${defs}<rect width="800" height="500" fill="${PAPER}"/>${guide}<g fill="${INK}" font-family="'${esc(family)}'" font-size="${d.size}" font-weight="${weight}"${arabic ? ' direction="rtl" unicode-bidi="isolate"' : ''}${d.tracking && !arabic ? ` letter-spacing="${d.tracking}px"` : ''}${mirror ? ' transform="translate(800 0) scale(-1 1)"' : ''}>${texts}</g></svg>`;
}
async function loadForDesign(d: Design): Promise<{ family: string; dataUrl: string; weight: number; arabic: boolean }> {
  const arabic = fonts.find((f) => f.id === d.font)?.script === 'arabic' || isArabic(d.text);
  const selected = fonts.find((f) => f.id === d.font);
  const fontId = arabic && selected?.script !== 'arabic' ? 'Amiri' : d.font;
  const entry = fonts.find((f) => f.id === fontId);
  const weight = entry?.weights.includes(d.weight) ? d.weight : entry?.weights[0] ?? d.weight;
  // Arabic shaping must never silently fall back to a font without Arabic coverage.
  if (arabic || fontId.startsWith('local-')) return { ...(await loadFont(fontId, weight)), weight, arabic };
  try { return { ...(await loadFont(fontId, weight)), weight, arabic }; }
  catch { return { family: 'Arial', dataUrl: '', weight, arabic }; }
}
export async function paint(canvas: HTMLCanvasElement, d: Design): Promise<void> {
  validateDesignBounds(d); const token = (paintTokens.get(canvas) ?? 0) + 1; paintTokens.set(canvas, token);
  const loaded = await loadForDesign(d); if (paintTokens.get(canvas) !== token) return;
  const scale = typeof window !== 'undefined' ? Math.max(1, Math.min(window.devicePixelRatio || 1, 2)) : 1;
  const layout = renderToCanvas(canvas, d, loaded.family, loaded.weight, loaded.arabic, scale, d.guides);
  if (layout.overflow) throw new RangeError('Text overflows the 800x500 sheet.');
}
export async function download(d: Design, format: 'png' | 'svg'): Promise<void> {
  validateDesignBounds(d); const loaded = await loadForDesign(d);
  if (!loaded.dataUrl) throw new Error('Font data is unavailable for export.');
  const canvas = document.createElement('canvas'); const layout = renderToCanvas(canvas, d, loaded.family, loaded.weight, loaded.arabic, 2, d.guides);
  if (layout.overflow) throw new RangeError('Text overflows the 800x500 sheet and cannot be exported.');
  if (format === 'png') {
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Failed to encode PNG export.')), 'image/png'));
    triggerBlobDownload(blob, 'love-typography.png'); return;
  }
  const svgText = buildSvgDocument(d, loaded.family, loaded.dataUrl, loaded.weight, loaded.arabic, layout);
  triggerBlobDownload(new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' }), 'love-typography.svg');
}
