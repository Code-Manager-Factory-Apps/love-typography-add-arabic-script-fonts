const punctuationNames: Record<string, string> = {
  ' ': 'Space', '!': 'Exclamation mark', '"': 'Quotation mark', '#': 'Number sign', '$': 'Dollar sign', '%': 'Percent sign', '&': 'Ampersand', "'": 'Apostrophe', '(': 'Left parenthesis', ')': 'Right parenthesis', '*': 'Asterisk', '+': 'Plus sign', ',': 'Comma', '-': 'Hyphen-minus', '.': 'Full stop', '/': 'Solidus', ':': 'Colon', ';': 'Semicolon', '<': 'Less-than sign', '=': 'Equals sign', '>': 'Greater-than sign', '?': 'Question mark', '@': 'Commercial at', '[': 'Left square bracket', '\\': 'Reverse solidus', ']': 'Right square bracket', '^': 'Circumflex accent', '_': 'Low line', '`': 'Grave accent', '{': 'Left curly bracket', '|': 'Vertical line', '}': 'Right curly bracket', '~': 'Tilde',
};

const arabicNames: Record<string, string> = {
  'ا': 'Arabic letter alef',
  'ب': 'Arabic letter beh',
  'ت': 'Arabic letter teh',
  'ث': 'Arabic letter theh',
  'ج': 'Arabic letter jeem',
  'ح': 'Arabic letter hah',
  'خ': 'Arabic letter khah',
  'د': 'Arabic letter dal',
  'ذ': 'Arabic letter thal',
  'ر': 'Arabic letter reh',
  'ز': 'Arabic letter zain',
  'س': 'Arabic letter seen',
  'ش': 'Arabic letter sheen',
  'ص': 'Arabic letter sad',
  'ض': 'Arabic letter dad',
  'ط': 'Arabic letter tah',
  'ظ': 'Arabic letter zah',
  'ع': 'Arabic letter ain',
  'غ': 'Arabic letter ghain',
  'ف': 'Arabic letter feh',
  'ق': 'Arabic letter qaf',
  'ك': 'Arabic letter kaf',
  'ل': 'Arabic letter lam',
  'م': 'Arabic letter meem',
  'ن': 'Arabic letter noon',
  'ه': 'Arabic letter heh',
  'و': 'Arabic letter waw',
  'ي': 'Arabic letter yeh',
  'لا': 'Arabic ligature lam with alef',
  'ء': 'Arabic letter hamza',
  'آ': 'Arabic letter alef with madda above',
  'أ': 'Arabic letter alef with hamza above',
  'إ': 'Arabic letter alef with hamza below',
  'ؤ': 'Arabic letter waw with hamza above',
  'ئ': 'Arabic letter yeh with hamza above',
  'ة': 'Arabic letter teh marbuta',
  'ى': 'Arabic letter alef maksura',
  'ـ': 'Arabic tatweel',
  '،': 'Arabic comma',
  '؛': 'Arabic semicolon',
  '؟': 'Arabic question mark',
  '\u064E': 'Arabic fatha',
  '\u064F': 'Arabic damma',
  '\u0650': 'Arabic kasra',
  '\u0652': 'Arabic sukun',
  '\u0651': 'Arabic shadda',
  '\u064B': 'Arabic fathatan',
  '\u064C': 'Arabic dammatan',
  '\u064D': 'Arabic kasratan',
  '\u0670': 'Arabic letter superscript alef',
};

const ARABIC_MARK_SET = new Set([
  '\u064E', '\u064F', '\u0650', '\u0652', '\u0651',
  '\u064B', '\u064C', '\u064D', '\u0670',
]);

export const glyphs = Array.from({ length: 95 }, (_, index) => String.fromCharCode(index + 32));

export const arabicGlyphs = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص',
  'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي',
  'لا', 'ء', 'آ', 'أ', 'إ', 'ؤ', 'ئ', 'ة', 'ى', 'ـ', '،', '؛', '؟', ' ',
  '\u064E', '\u064F', '\u0650', '\u0652', '\u0651', '\u064B', '\u064C', '\u064D', '\u0670',
];

export function isArabicMark(glyph: string): boolean {
  return ARABIC_MARK_SET.has(glyph);
}

export function glyphName(glyph: string): string {
  if (glyph === ' ') return 'Space';
  if (arabicNames[glyph]) return arabicNames[glyph];
  if (/^[A-Z]$/.test(glyph)) return `Latin capital letter ${glyph}`;
  if (/^[a-z]$/.test(glyph)) return `Latin small letter ${glyph}`;
  if (/^[0-9]$/.test(glyph)) return ['Digit zero', 'Digit one', 'Digit two', 'Digit three', 'Digit four', 'Digit five', 'Digit six', 'Digit seven', 'Digit eight', 'Digit nine'][Number(glyph)];
  return punctuationNames[glyph] || 'Character';
}
