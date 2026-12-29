import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Design } from '../../shared/storage';

const loadFontMock = vi.hoisted(() => vi.fn());
vi.mock('../../shared/fonts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../shared/fonts')>();
  return { ...actual, loadFont: loadFontMock };
});
import { download, paint } from './render';

const drawCalls: Array<{ text: string; x: number; y: number; direction: string; align: string }> = [];
const transformCalls: string[] = [];
const context = {
  font: '', textBaseline: 'alphabetic', textAlign: 'left', fillStyle: '', lineWidth: 1,
  direction: 'ltr', letterSpacing: '0px',
  setTransform: vi.fn(), fillRect: vi.fn(), save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), rect: vi.fn(), clip: vi.fn(),
  translate: vi.fn((x: number, y: number) => transformCalls.push(`translate:${x},${y}`)),
  scale: vi.fn((x: number, y: number) => transformCalls.push(`scale:${x},${y}`)),
  rotate: vi.fn((angle: number) => transformCalls.push(`rotate:${angle}`)),
  strokeRect: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), setLineDash: vi.fn(),
  measureText: (text: string) => ({ width: [...text].length * 14, actualBoundingBoxLeft: 2, actualBoundingBoxRight: [...text].length * 14, actualBoundingBoxAscent: 24, actualBoundingBoxDescent: 7 }),
  fillText: vi.fn((text: string, x: number, y: number) => drawCalls.push({ text, x, y, direction: context.direction, align: context.textAlign })),
};
function canvas(): HTMLCanvasElement {
  const node = document.createElement('canvas');
  Object.defineProperty(node, 'getContext', { value: () => context });
  return node;
}
function design(patch: Partial<Design> = {}): Design {
  return { text: 'مرحبا بالعالم', font: 'Amiri', weight: 400, size: 48, tracking: 0, leading: 1.2, align: 'left', casing: 'none', guides: false, ...patch };
}
beforeEach(() => {
  drawCalls.length = 0; transformCalls.length = 0; vi.clearAllMocks();
  loadFontMock.mockResolvedValue({ family: 'Amiri-test', dataUrl: 'data:font/ttf;base64,AA==' });
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 1 });
});
afterEach(() => vi.restoreAllMocks());

describe('directional typography renderer', () => {
  it('draws each Arabic line as a single RTL shaping run in logical order', async () => {
    await paint(canvas(), design());
    expect(drawCalls).toHaveLength(1);
    expect(drawCalls[0].text).toBe('مرحبا بالعالم');
    expect(drawCalls[0].direction).toBe('rtl');
    expect(drawCalls[0].align).toBe('right');
  });

  it('mirrors the shaped block once without reversing its run', async () => {
    await paint(canvas(), design({ direction: 'Mirror' }));
    expect(drawCalls.map((call) => call.text)).toEqual(['مرحبا بالعالم']);
    expect(transformCalls).toContain('translate:800,0');
    expect(transformCalls).toContain('scale:-1,1');
  });

  it('keeps combining marks attached to stacked grapheme clusters', async () => {
    await paint(canvas(), design({ text: 'مُحَمَّد', direction: 'Vertical', vertical: 'stacked' }));
    expect(drawCalls.map((call) => call.text).join('')).toBe('مُحَمَّد');
    expect(drawCalls.some((call) => call.text === 'ُ')).toBe(false);
    expect(drawCalls.length).toBeLessThan([...('مُحَمَّد')].length);
  });

  it('signals overflow when transformed ink crosses the inset', async () => {
    await expect(paint(canvas(), design({ direction: 'Free', text: 'طويل', x: 0, y: 1 }))).rejects.toThrow(RangeError);
  });

  it('awaits Arabic font readiness and never substitutes a failed Arabic font', async () => {
    let release!: (value: { family: string; dataUrl: string }) => void;
    loadFontMock.mockReturnValueOnce(new Promise((resolve) => { release = resolve; }));
    const pending = paint(canvas(), design());
    expect(drawCalls).toHaveLength(0);
    release({ family: 'Amiri-test', dataUrl: 'data:font/ttf;base64,AA==' });
    await pending;
    loadFontMock.mockRejectedValueOnce(new Error('missing font'));
    await expect(paint(canvas(), design())).rejects.toThrow('missing font');
  });

  it('does not let a stale font load paint over a newer design', async () => {
    let resolveOld!: (value: { family: string; dataUrl: string }) => void;
    let resolveNew!: (value: { family: string; dataUrl: string }) => void;
    loadFontMock.mockReturnValueOnce(new Promise((resolve) => { resolveOld = resolve; }))
      .mockReturnValueOnce(new Promise((resolve) => { resolveNew = resolve; }));
    const target = canvas();
    const oldPaint = paint(target, design({ text: 'قديمة' }));
    const newPaint = paint(target, design({ text: 'جديدة' }));
    resolveNew({ family: 'Amiri-test', dataUrl: 'data:font/ttf;base64,AA==' });
    await newPaint;
    resolveOld({ family: 'Amiri-test', dataUrl: 'data:font/ttf;base64,AA==' });
    await oldPaint;
    expect(drawCalls.map((call) => call.text)).toEqual(['جديدة']);
  });

  it('escapes SVG text and embeds the loaded font with RTL isolation', async () => {
    const created: Blob[] = [];
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => { created.push(blob as Blob); return 'blob:test'; });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await download(design({ text: 'م & <ن>' }), 'svg');
    const svg = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(created[0]);
    });
    expect(svg).toContain('data:font/ttf;base64,AA==');
    expect(svg).toContain('direction="rtl" unicode-bidi="isolate"');
    expect(svg).toContain('م &amp; &lt;ن&gt;');
  });

  it('keeps existing straight Latin whole-run rendering', async () => {
    await paint(canvas(), design({ text: 'Type specimen', font: 'Inter' }));
    expect(drawCalls.map((call) => call.text)).toEqual(['Type specimen']);
    expect(drawCalls[0].direction).toBe('ltr');
  });
});
