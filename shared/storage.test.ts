import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  defaultState, exportJSON, finish, importJSON, removeBoard, reset, saveBoard, setLevel,
  storage, streak, useProgress, type Design,
} from './storage';
import { DIRECTIONS, isArabic } from './directions';
import { checkEntitlement, FEATURES } from './entitlements';

const design = {
  text: 'TypoLab', font: 'Inter', weight: 500, size: 48, tracking: 1,
  leading: 1.2, align: 'left' as const, casing: 'none' as const, guides: true,
};
const jsonFile = (text: string) => ({ size: new TextEncoder().encode(text).byteLength, text: async () => text }) as File;

describe('local progress', () => {
  let mockStorage: { getItem: ReturnType<typeof vi.fn>; setItem: ReturnType<typeof vi.fn>; removeItem: ReturnType<typeof vi.fn> };
  beforeEach(() => {
    const values = new Map<string, string>();
    mockStorage = {
      getItem: vi.fn((key: string) => values.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => { values.set(key, value); }),
      removeItem: vi.fn((key: string) => { values.delete(key); }),
    };
    vi.stubGlobal('localStorage', mockStorage);
    vi.useRealTimers();
    reset();
  });
  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

  it('starts fresh and stores the default versioned state', () => {
    expect(storage.read()).toEqual(defaultState());
    expect(JSON.parse(mockStorage.getItem('typolab.v1')!)).toEqual(defaultState());
  });

  it('keeps best scores, records a day once, and counts today and yesterday', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 12));
    finish('anatomy', 80, 90);
    finish('anatomy', 70, 95);
    expect(storage.read().results.anatomy).toEqual({ drill: 80, quiz: 95 });
    expect(storage.read().days).toEqual(['2026-06-10']);
    vi.setSystemTime(new Date(2026, 5, 11, 12));
    finish('families', 60, 70);
    expect(streak(storage.read())).toBe(2);
  });

  it('saves and removes boards with validated design fields', () => {
    const id = saveBoard(design);
    expect(storage.read().boards).toEqual([{ id, design }]);
    removeBoard(id);
    expect(storage.read().boards).toEqual([]);
  });

  it('reloads persisted state and restores an exact valid import after reset', async () => {
    setLevel('Intermediate');
    finish('micro', 88, 91);
    const saved = storage.read();
    const json = JSON.stringify(saved);
    reset();
    expect(storage.read()).toEqual(defaultState());
    await importJSON(jsonFile(json));
    expect(storage.read()).toEqual(saved);
  });

  it('rejects malformed or oversized imports atomically', async () => {
    const before = storage.read();
    await expect(importJSON(jsonFile('{"version":2}'))).rejects.toThrow();
    await expect(importJSON(jsonFile('x'.repeat(1_048_577)))).rejects.toThrow(/too large/);
    await expect(importJSON(jsonFile(JSON.stringify({ ...before, results: { nope: { drill: 1, quiz: 2 } } })))).rejects.toThrow();
    expect(storage.read()).toEqual(before);
  });

  it('reports write failures without changing the visible snapshot', () => {
    const before = storage.read();
    mockStorage.setItem.mockImplementation(() => { throw new Error('quota exceeded'); });
    expect(() => setLevel('Expert')).toThrow(/Could not save progress.*quota exceeded/);
    expect(storage.read()).toEqual(before);
  });

  it('keeps all launch features free and the account adapter isolated', async () => {
    expect(Object.keys(FEATURES)).toEqual(['studio.export', 'studio.uploadFont', 'learn.expert', 'gallery.all']);
    expect(Object.keys(FEATURES).every((key) => checkEntitlement(key as keyof typeof FEATURES))).toBe(true);
    await expect(storage.account()).resolves.toBeNull();
  });

  it('exposes the shared direction vocabulary and detects Arabic script', () => {
    expect(DIRECTIONS).toEqual(['Straight', 'Angled', 'Vertical', 'Radial', 'Mirror', 'Cascade', 'Free']);
    expect(isArabic('مرحبا')).toBe(true);
    expect(isArabic('لا شَكل')).toBe(true);
    expect(isArabic('Love حب')).toBe(true);
    expect(isArabic('TypoLab 123!')).toBe(false);
    expect(isArabic('')).toBe(false);
  });

  it('preserves old boards without optional keys and round-trips new Arabic settings', async () => {
    const oldId = saveBoard(design);
    const arabicDesign: Design = {
      text: 'الخط العربي — سلامٌ',
      font: 'Amiri',
      weight: 400,
      size: 64,
      tracking: 0,
      leading: 1.4,
      align: 'right',
      casing: 'none',
      guides: true,
      direction: 'Angled',
      vertical: 'stacked',
      angle: -15,
      x: 400,
      y: 250,
    };
    const newId = saveBoard(arabicDesign);
    const saved = storage.read();
    expect(saved.boards).toEqual([
      { id: oldId, design },
      { id: newId, design: arabicDesign },
    ]);
    expect('direction' in saved.boards[0].design).toBe(false);

    const json = JSON.stringify(saved);
    reset();
    await importJSON(jsonFile(json));
    expect(storage.read()).toEqual(saved);
  });

  it('tracks Arabic lesson IDs alongside Latin scores and rejects unknown IDs', async () => {
    finish('anatomy', 80, 90);
    const arabicIds = ['ar-forms', 'ar-baseline', 'ar-lamalef', 'ar-harakat', 'ar-styles'];
    for (const id of arabicIds) {
      finish(id, 85, 95);
    }
    const saved = storage.read();
    expect(saved.results.anatomy).toEqual({ drill: 80, quiz: 90 });
    for (const id of arabicIds) {
      expect(saved.results[id]).toEqual({ drill: 85, quiz: 95 });
    }
    expect(() => finish('ar-unknown', 50, 50)).toThrow(/Unknown lesson/);

    const json = JSON.stringify(saved);
    reset();
    await importJSON(jsonFile(json));
    expect(storage.read()).toEqual(saved);
  });

  it('rejects invalid enums, nonfinite numbers, and out-of-range coordinates atomically', async () => {
    const id = saveBoard(design);
    const before = storage.read();

    const invalidDesigns: unknown[] = [
      { ...design, direction: 'Diagonal' },
      { ...design, vertical: 'rotated' },
      { ...design, angle: Number.NaN },
      { ...design, angle: Number.POSITIVE_INFINITY },
      { ...design, angle: -181 },
      { ...design, angle: 181 },
      { ...design, x: Number.NaN },
      { ...design, x: -1 },
      { ...design, x: 801 },
      { ...design, y: Number.POSITIVE_INFINITY },
      { ...design, y: -0.1 },
      { ...design, y: 500.1 },
    ];

    for (const bad of invalidDesigns) {
      expect(() => saveBoard(bad as Design)).toThrow();
      const payload = JSON.stringify({
        ...before,
        boards: [{ id, design: bad }],
      });
      await expect(importJSON(jsonFile(payload))).rejects.toThrow();
    }

    expect(storage.read()).toEqual(before);
  });

  it('uses Love Typography branding in backup filename and malformed progress errors', async () => {
    await expect(importJSON(jsonFile('{"version":2}'))).rejects.toThrow(/Love Typography/);

    const anchor = { href: '', download: '', click: vi.fn(), remove: vi.fn() };
    vi.stubGlobal('document', {
      createElement: vi.fn(() => anchor),
      body: { appendChild: vi.fn() },
    });
    if (!URL.createObjectURL) {
      Object.defineProperty(URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock'), configurable: true });
    } else {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    }
    if (!URL.revokeObjectURL) {
      Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true });
    } else {
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    }

    exportJSON();
    expect(anchor.download).toBe('love-typography-progress.json');
  });
});
