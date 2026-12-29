import { useFontFamily } from '../../shared/useFontFamily.js';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DIRECTIONS, isArabic } from '../../shared/directions.ts';
import { checkEntitlement, requestUpgrade } from '../../shared/entitlements.ts';
import { fonts, uploadFont } from '../../shared/fonts.ts';
import { saveBoard, useProgress } from '../../shared/storage.ts';
import { download, paint } from './render.ts';
import { arabicGlyphs, glyphName, glyphs, isArabicMark } from './glyphs.ts';
import './studio.css';

const SHEET_WIDTH = 800;
const SHEET_HEIGHT = 500;
const LATIN_DEMO = 'Typography is the craft\nof giving language a body.';
const ARABIC_DEMO = 'فنُّ الخطِّ لا يَنتَهي';

const initialDesign = {
  text: LATIN_DEMO,
  font: 'Inter',
  weight: 700,
  size: 80,
  tracking: 0,
  leading: 1.15,
  align: 'left',
  casing: 'none',
  guides: false,
  direction: 'Straight',
  vertical: 'joined',
  angle: -15,
  x: 400,
  y: 250,
};

function detectScript(design) {
  const entry = fonts.find((item) => item.id === design.font);
  return entry?.script === 'arabic' || isArabic(design.text) ? 'arabic' : 'latin';
}

function formatCodePoints(value) {
  return Array.from(value)
    .map((ch) => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
    .join(' ');
}

function licenseLabel(url) {
  if (!url) return '';
  if (url.toLowerCase().includes('apache')) return 'Apache 2.0';
  return 'OFL Licence';
}

export default function Studio({ boardId }) {
  const progress = useProgress();
  const savedBoard = boardId ? progress.boards.find((board) => board.id === boardId) : null;
  const [design, setDesign] = useState(() => savedBoard?.design ?? initialDesign);
  const [script, setScript] = useState(() => detectScript(savedBoard?.design ?? initialDesign));
  const [tab, setTab] = useState('type');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');
  const [overflow, setOverflow] = useState(false);
  const [activeGlyph, setActiveGlyph] = useState(() => (detectScript(savedBoard?.design ?? initialDesign) === 'arabic' ? 'ا' : 'A'));
  const [dragging, setDragging] = useState(false);

  const canvasRef = useRef(null);
  const sheetRef = useRef(null);
  const textareaRef = useRef(null);
  const fileRef = useRef(null);
  const dragPointerRef = useRef(null);
  const rangeRef = useRef({ start: (savedBoard?.design ?? initialDesign).text.length, end: (savedBoard?.design ?? initialDesign).text.length });

  const font = useMemo(() => fonts.find((entry) => entry.id === design.font), [design.font]);
  const family = useFontFamily(design.font, design.weight);
  const weights = font?.weights ?? [400];
  const missingLocal = design.font.startsWith('local-') && !font;
  const loadingFont = family === null && !missingLocal;

  const hasArabicText = useMemo(() => isArabic(design.text), [design.text]);
  const isRtl = script === 'arabic' || font?.script === 'arabic' || hasArabicText;
  const direction = design.direction ?? 'Straight';
  const verticalMode = design.vertical ?? 'joined';
  const angleValue = design.angle ?? (direction === 'Angled' ? -15 : 0);
  const freeX = Math.round(design.x ?? 400);
  const freeY = Math.round(design.y ?? 250);

  const visibleFonts = useMemo(() => fonts.filter((entry) => {
    if (entry.id.startsWith('local-')) return true;
    return script === 'arabic' ? entry.script === 'arabic' : entry.script !== 'arabic';
  }), [script]);

  const activeGlyphs = script === 'arabic' ? arabicGlyphs : glyphs;

  useEffect(() => {
    if (!savedBoard) return;
    const nextScript = detectScript(savedBoard.design);
    setDesign(savedBoard.design);
    setScript(nextScript);
    setActiveGlyph(nextScript === 'arabic' ? 'ا' : 'A');
    rangeRef.current = { start: savedBoard.design.text.length, end: savedBoard.design.text.length };
    setNotice(savedBoard.design.font.startsWith('local-') && !fonts.some((item) => item.id === savedBoard.design.font)
      ? 'This board used a local font. Reselect that font to continue.'
      : 'Board reopened.');
  }, [boardId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || missingLocal) return;
    let live = true;
    paint(canvas, design).then(() => { if (live) setOverflow(false); }).catch((error) => {
      if (!live) return;
      setOverflow(error instanceof RangeError);
      if (!(error instanceof RangeError)) setNotice(error?.message || 'Could not render this font.');
    });
    return () => { live = false; };
  }, [design, missingLocal]);

  const update = useCallback((key, value) => setDesign((previous) => ({ ...previous, [key]: value })), []);

  const switchScript = (nextScript) => {
    if (nextScript === script) return;
    setScript(nextScript);
    setActiveGlyph(nextScript === 'arabic' ? 'ا' : 'A');
    setNotice('');
    setDesign((previous) => {
      const currentFont = fonts.find((entry) => entry.id === previous.font);
      const isLocal = previous.font.startsWith('local-');
      let nextText = previous.text;
      if (nextScript === 'arabic' && previous.text === LATIN_DEMO) nextText = ARABIC_DEMO;
      else if (nextScript === 'latin' && previous.text === ARABIC_DEMO) nextText = LATIN_DEMO;

      let nextFont = previous.font;
      let nextWeight = previous.weight;
      if (!isLocal) {
        if (nextScript === 'arabic' && currentFont?.script !== 'arabic') {
          nextFont = 'Amiri';
          nextWeight = 400;
        } else if (nextScript === 'latin' && currentFont?.script === 'arabic') {
          nextFont = 'Inter';
          nextWeight = 700;
        }
      }

      const nextAlign = nextScript === 'arabic'
        ? 'right'
        : previous.text === ARABIC_DEMO ? 'left' : previous.align;

      return {
        ...previous,
        text: nextText,
        font: nextFont,
        weight: nextWeight,
        align: nextAlign,
        tracking: nextScript === 'arabic' ? 0 : previous.tracking,
        casing: nextScript === 'arabic' ? 'none' : previous.casing,
      };
    });
  };

  const handleTextChange = (event) => {
    const nextText = event.target.value;
    rangeRef.current = { start: event.target.selectionStart, end: event.target.selectionEnd };
    if (isArabic(nextText)) {
      const isLatinCatalog = font && font.script !== 'arabic' && !font.id.startsWith('local-');
      if (isLatinCatalog || script !== 'arabic') {
        setScript('arabic');
        setActiveGlyph('ا');
        if (isLatinCatalog) setNotice('Arabic text detected — switched to Amiri with RTL alignment.');
      }
      setDesign((previous) => ({
        ...previous,
        text: nextText,
        font: isLatinCatalog ? 'Amiri' : previous.font,
        weight: isLatinCatalog ? 400 : previous.weight,
        align: isLatinCatalog || script !== 'arabic' ? 'right' : previous.align,
        tracking: 0,
        casing: 'none',
      }));
      return;
    }
    update('text', nextText);
  };

  const rememberSelection = () => {
    const input = textareaRef.current;
    if (input) {
      rangeRef.current = { start: input.selectionStart, end: input.selectionEnd };
      const selected = design.text.slice(input.selectionStart, input.selectionEnd);
      if (Array.from(selected).length === 1) setActiveGlyph(selected);
    }
  };

  const insertGlyph = (glyph) => {
    const input = textareaRef.current;
    const start = Math.min(rangeRef.current.start, design.text.length);
    const end = Math.min(rangeRef.current.end, design.text.length);
    const nextText = design.text.slice(0, start) + glyph + design.text.slice(end);
    if (nextText.length > 10000) {
      setNotice('Select text to replace or delete characters before inserting more. The limit is 10,000.');
      return;
    }
    const caret = start + glyph.length;
    if (isArabic(glyph)) {
      const isLatinCatalog = font && font.script !== 'arabic' && !font.id.startsWith('local-');
      if (isLatinCatalog || script !== 'arabic') {
        setScript('arabic');
        if (isLatinCatalog) setNotice('Arabic text detected — switched to Amiri with RTL alignment.');
      }
      setDesign((previous) => ({
        ...previous,
        text: nextText,
        font: isLatinCatalog ? 'Amiri' : previous.font,
        weight: isLatinCatalog ? 400 : previous.weight,
        align: isLatinCatalog || script !== 'arabic' ? 'right' : previous.align,
        tracking: 0,
        casing: 'none',
      }));
    } else {
      update('text', nextText);
    }
    rangeRef.current = { start: caret, end: caret };
    setActiveGlyph(glyph);
    requestAnimationFrame(() => { input?.focus(); input?.setSelectionRange(caret, caret); });
  };

  const moveHandleToClientPoint = useCallback((clientX, clientY) => {
    const rect = sheetRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const nextX = Math.round(Math.max(0, Math.min(SHEET_WIDTH, ((clientX - rect.left) / rect.width) * SHEET_WIDTH)));
    const nextY = Math.round(Math.max(0, Math.min(SHEET_HEIGHT, ((clientY - rect.top) / rect.height) * SHEET_HEIGHT)));
    setDesign((previous) => ({ ...previous, x: nextX, y: nextY }));
  }, []);

  const handlePointerDown = (event) => {
    if (direction !== 'Free') return;
    event.preventDefault();
    dragPointerRef.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    moveHandleToClientPoint(event.clientX, event.clientY);
  };

  const handlePointerMove = (event) => {
    if (dragPointerRef.current !== event.pointerId) return;
    moveHandleToClientPoint(event.clientX, event.clientY);
  };

  const handlePointerUp = (event) => {
    if (dragPointerRef.current !== event.pointerId) return;
    dragPointerRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const handleKeyMove = (event) => {
    const step = event.shiftKey ? 20 : 5;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      update('x', Math.max(0, freeX - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      update('x', Math.min(SHEET_WIDTH, freeX + step));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      update('y', Math.max(0, freeY - step));
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      update('y', Math.min(SHEET_HEIGHT, freeY + step));
    }
  };

  const gated = (key, action) => {
    if (!checkEntitlement(key)) { requestUpgrade(); return; }
    action();
  };

  const exportAs = (format) => gated('studio.export', async () => {
    setBusy(`Preparing ${format.toUpperCase()}…`); setNotice('');
    try { await download(design, format); setNotice(`${format.toUpperCase()} downloaded.`); }
    catch (error) { setNotice(error?.message || 'Export failed.'); }
    finally { setBusy(''); }
  });

  const chooseFont = async (file) => {
    if (!file) return;
    gated('studio.uploadFont', async () => {
      setBusy('Loading local font…'); setNotice('');
      try {
        const id = await uploadFont(file);
        setDesign((previous) => ({ ...previous, font: id, weight: 400 }));
        setNotice(`${file.name} loaded on this device.`);
      } catch (error) { setNotice(error?.message || 'Font could not be loaded.'); }
      finally { setBusy(''); if (fileRef.current) fileRef.current.value = ''; }
    });
  };

  const save = () => {
    try { saveBoard(design); setNotice('Saved to your board.'); }
    catch (error) { setNotice(error?.message || 'Could not save this board.'); }
  };

  return (
    <section id="studio" aria-labelledby="studio-title">
      <header className="studio-heading">
        <div><p className="kicker">Practice / 01</p><h1 id="studio-title">The type studio<span>.</span></h1></div>
        <button type="button" className="btn studio-save" onClick={save}>Save to my board <span aria-hidden="true">↗</span></button>
      </header>
      <div className="studio-layout">
        <div className="studio-workspace">
          <div className="studio-sheet-wrap">
            <div ref={sheetRef} className="studio-sheet" aria-label="Live typography sheet">
              <canvas ref={canvasRef} className="studio-canvas" aria-label="Rendered typography specimen" />
              {direction === 'Free' && !missingLocal && (
                <button
                  type="button"
                  className={`studio-drag-handle${dragging ? ' is-dragging' : ''}`}
                  style={{ left: `${(freeX / SHEET_WIDTH) * 100}%`, top: `${(freeY / SHEET_HEIGHT) * 100}%` }}
                  aria-label={`Position text on sheet, X ${freeX} of ${SHEET_WIDTH}, Y ${freeY} of ${SHEET_HEIGHT}. Drag or use arrow keys.`}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onKeyDown={handleKeyMove}
                >
                  <span aria-hidden="true" />
                </button>
              )}
              {missingLocal && <div className="studio-missing-font"><b>Local font unavailable</b><span>Reselect the font file to restore this board’s appearance.</span><button type="button" onClick={() => fileRef.current?.click()}>Reselect font</button></div>}
              {overflow && <span className="studio-clipped">Clipped to sheet · reduce size or text</span>}
            </div>
            <div className="studio-sheet-caption">
              <span>SPECIMEN / 800 × 500 · {direction.toUpperCase()}</span>
              <span>
                {design.font} · {design.weight}
                {loadingFont && ' · Loading font…'}
                {family === 'Arial' && !missingLocal && ' · Fallback preview'}
              </span>
            </div>
          </div>
          <div className="studio-mobile-tabs" role="tablist" aria-label="Studio controls">
            <button type="button" role="tab" aria-selected={tab === 'type'} onClick={() => setTab('type')}>Type settings</button>
            <button type="button" role="tab" aria-selected={tab === 'glyphs'} onClick={() => setTab('glyphs')}>Glyph drawer</button>
          </div>
          <div className="studio-editor">
            <div className="studio-script-bar">
              <span className="studio-control-label">Script</span>
              <div id="studio-script" className="studio-segmented" role="group" aria-label="Script">
                <button type="button" aria-pressed={script === 'latin'} onClick={() => switchScript('latin')}>Latin</button>
                <button type="button" aria-pressed={script === 'arabic'} onClick={() => switchScript('arabic')}>Arabic</button>
              </div>
            </div>
            <label htmlFor="studio-text" className="studio-label"><span>Your text</span><span>{design.text.length.toLocaleString()} / 10,000</span></label>
            <textarea
              id="studio-text"
              ref={textareaRef}
              value={design.text}
              dir={isRtl ? 'rtl' : 'ltr'}
              lang={isRtl ? 'ar' : undefined}
              maxLength={10000}
              onChange={handleTextChange}
              onSelect={rememberSelection}
              onKeyUp={rememberSelection}
              onMouseUp={rememberSelection}
              spellCheck="false"
            />
            {isRtl && (
              <p className="studio-rtl-note">
                Arabic runs right-to-left (RTL) with connected letterforms. Letter tracking and Latin case transforms are disabled to preserve shaping.
              </p>
            )}
            <div className="studio-control-tabs" role="tablist" aria-label="Edit specimen">
              <button type="button" role="tab" aria-selected={tab === 'type'} onClick={() => setTab('type')}>Settings</button>
              <button type="button" role="tab" aria-selected={tab === 'glyphs'} onClick={() => setTab('glyphs')}>Glyphs</button>
            </div>
            <div hidden={tab !== 'type'} className="studio-settings" role="tabpanel">
              <label className="studio-field studio-family">
                <span>Family</span>
                <select
                  value={font ? design.font : ''}
                  onChange={(event) => {
                    const selected = fonts.find((entry) => entry.id === event.target.value);
                    if (selected) {
                      setDesign((previous) => ({
                        ...previous,
                        font: selected.id,
                        weight: selected.weights.includes(previous.weight) ? previous.weight : selected.weights[0],
                      }));
                    }
                  }}
                >
                  <option value="" disabled>Choose a font</option>
                  {visibleFonts.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}{entry.id.startsWith('local-') ? ' · local' : ''}
                    </option>
                  ))}
                </select>
              </label>
              {font && (
                <div className="studio-font-meta">
                  <span>
                    {font.designer ? `Designer: ${font.designer}` : font.id.startsWith('local-') ? 'Local uploaded font' : 'Google Fonts specimen'}
                  </span>
                  {(font.url || font.licenseUrl) && (
                    <span className="studio-font-links">
                      {font.url && <a href={font.url} target="_blank" rel="noreferrer">Source ↗</a>}
                      {font.licenseUrl && <a href={font.licenseUrl} target="_blank" rel="noreferrer">{licenseLabel(font.licenseUrl)} ↗</a>}
                    </span>
                  )}
                </div>
              )}
              <label className="studio-field">
                <span>Weight</span>
                <select value={weights.includes(design.weight) ? design.weight : weights[0]} onChange={(event) => update('weight', Number(event.target.value))}>
                  {weights.map((weight) => <option key={weight} value={weight}>{weight}</option>)}
                </select>
              </label>
              <label className="studio-field"><span>Size <b>{design.size}px</b></span><input type="range" min="12" max="180" step="1" value={design.size} onChange={(event) => update('size', Number(event.target.value))} /></label>
              <label className="studio-field">
                <span>Tracking <b>{isRtl ? '0px (RTL)' : `${design.tracking}px`}</b></span>
                <input type="range" min="-4" max="24" step="0.5" value={isRtl ? 0 : design.tracking} disabled={isRtl} onChange={(event) => update('tracking', Number(event.target.value))} />
              </label>
              <label className="studio-field"><span>Leading <b>{design.leading.toFixed(2)}</b></span><input type="range" min="0.8" max="2" step="0.05" value={design.leading} onChange={(event) => update('leading', Number(event.target.value))} /></label>
              <label className="studio-field">
                <span>Alignment</span>
                <select value={design.align} onChange={(event) => update('align', event.target.value)}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>
              <label className="studio-field">
                <span>Case</span>
                <select value={isRtl ? 'none' : design.casing} disabled={isRtl} onChange={(event) => update('casing', event.target.value)}>
                  <option value="none">As typed</option>
                  <option value="uppercase">Uppercase</option>
                  <option value="lowercase">Lowercase</option>
                </select>
              </label>
              <div className="studio-field studio-direction-field">
                <span>Direction</span>
                <div id="studio-direction" className="studio-direction-grid" role="group" aria-label="Text direction">
                  {DIRECTIONS.map((dir) => (
                    <button
                      type="button"
                      key={dir}
                      aria-pressed={direction === dir}
                      onClick={() => setDesign((previous) => ({
                        ...previous,
                        direction: dir,
                        vertical: previous.vertical ?? 'joined',
                        angle: dir === 'Free' && previous.direction !== 'Free'
                          ? 0
                          : dir === 'Angled' && previous.direction !== 'Angled'
                            ? (previous.angle === undefined || previous.angle === 0 ? -15 : previous.angle)
                            : previous.angle,
                        x: previous.x ?? 400,
                        y: previous.y ?? 250,
                      }))}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>
              {direction === 'Vertical' && (
                <div className="studio-field studio-direction-sub">
                  <span>Vertical layout</span>
                  <div className="studio-segmented" role="group" aria-label="Vertical layout mode">
                    <button type="button" aria-pressed={verticalMode === 'joined'} onClick={() => update('vertical', 'joined')}>Joined (90°)</button>
                    <button type="button" aria-pressed={verticalMode === 'stacked'} onClick={() => update('vertical', 'stacked')}>Stacked (isolated)</button>
                  </div>
                  <p className="studio-direction-note">
                    Joined rotates the baseline 90° so Arabic letters stay connected. Stacked places each grapheme vertically, breaking joins into isolated forms.
                  </p>
                </div>
              )}
              {(direction === 'Angled' || direction === 'Free') && (
                <label className="studio-field studio-angle-field">
                  <span>Angle <b>{angleValue}°</b></span>
                  <input type="range" min="-180" max="180" step="1" value={angleValue} onChange={(event) => update('angle', Number(event.target.value))} />
                </label>
              )}
              {direction === 'Free' && (
                <>
                  <label className="studio-field">
                    <span>Free X <b>{freeX}</b></span>
                    <input type="range" min="0" max={SHEET_WIDTH} step="1" value={freeX} onChange={(event) => update('x', Number(event.target.value))} />
                  </label>
                  <label className="studio-field">
                    <span>Free Y <b>{freeY}</b></span>
                    <input type="range" min="0" max={SHEET_HEIGHT} step="1" value={freeY} onChange={(event) => update('y', Number(event.target.value))} />
                  </label>
                  <p className="studio-direction-note studio-free-hint">
                    Drag the orange handle on the sheet or use arrow keys (Shift + arrow for larger steps) to place the block.
                  </p>
                </>
              )}
              <label className="studio-toggle"><input type="checkbox" checked={design.guides} onChange={(event) => update('guides', event.target.checked)} /><span>Show baseline & x-height guides</span></label>
              <div className="studio-upload"><div><b>Use a local font</b><small>TTF, OTF, or WOFF2 · stays on this device</small></div><button type="button" className="studio-quiet-button" onClick={() => gated('studio.uploadFont', () => fileRef.current?.click())}>Choose file</button><input ref={fileRef} type="file" accept=".ttf,.otf,.woff2,font/ttf,font/otf,font/woff2" hidden onChange={(event) => chooseFont(event.target.files?.[0])} /></div>
            </div>
            {tab === 'glyphs' && (
              <div className="studio-glyph-panel" role="tabpanel">
                <div className="studio-glyph-heading">
                  <div><p className="kicker">Character / Unicode</p><h2>{glyphName(activeGlyph)}</h2></div>
                  <code>{formatCodePoints(activeGlyph)}</code>
                </div>
                <div
                  className="studio-glyph-grid"
                  dir={script === 'arabic' ? 'rtl' : 'ltr'}
                  style={{ fontFamily: family, fontWeight: design.weight }}
                >
                  {activeGlyphs.map((glyph) => (
                    <button
                      type="button"
                      key={glyph}
                      aria-label={`Insert ${glyphName(glyph)}, ${formatCodePoints(glyph)}`}
                      onMouseEnter={() => setActiveGlyph(glyph)}
                      onFocus={() => setActiveGlyph(glyph)}
                      onClick={() => insertGlyph(glyph)}
                    >
                      {glyph === ' ' ? '␠' : isArabicMark(glyph) ? `\u25CC${glyph}` : glyph}
                    </button>
                  ))}
                </div>
                <p className="studio-glyph-hint">
                  {script === 'arabic'
                    ? 'Place the caret in the editor, then choose an Arabic letter, ligature, or harakat mark to insert it.'
                    : 'Select text in the editor, then choose a character to replace it.'}
                </p>
              </div>
            )}
            <div className="studio-export"><span className="studio-export-label">Export sheet / 2×</span><button type="button" onClick={() => exportAs('svg')}>SVG <span aria-hidden="true">↗</span></button><button type="button" onClick={() => exportAs('png')}>PNG <span aria-hidden="true">↗</span></button></div>
            <div className="studio-feedback" aria-live="polite">{busy || notice || (loadingFont ? 'Loading font…' : '') || (overflow ? 'Preview clipped at the sheet edge. Exports need to fit.' : '')}</div>
          </div>
        </div>
        <aside className="studio-side-note"><p className="kicker">Make a small change</p><p>Adjust one variable at a time. Compare the rhythm before and after.</p><div className="studio-side-mark" aria-hidden="true">{script === 'arabic' ? 'ع' : 'Aa'}<span>↗</span></div><p className="studio-font-credit">Open fonts from Google Fonts and bundled OFL Arabic typefaces; font licenses linked in the app credits.</p></aside>
      </div>
    </section>
  );
}
