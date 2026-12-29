import { fonts } from '../../shared/fonts.ts';
import type { Level } from '../../shared/storage.ts';
import type { Direction } from '../../shared/directions.ts';

export type Concept =
  | 'hierarchy'
  | 'kerning'
  | 'grid'
  | 'contrast'
  | 'pairing'
  | 'micro-typography';

export const CONCEPTS: readonly { id: Concept; label: string }[] = [
  { id: 'hierarchy', label: 'Hierarchy' },
  { id: 'kerning', label: 'Kerning' },
  { id: 'grid', label: 'Grid' },
  { id: 'contrast', label: 'Contrast' },
  { id: 'pairing', label: 'Pairing' },
  { id: 'micro-typography', label: 'Micro-typography' },
];

export type Specimen = {
  id: string;
  number: string;
  title: string;
  concept: Concept;
  level: Level;
  fontId: string;
  weight: number;
  secondaryFontId?: string;
  secondaryWeight?: number;
  creditName: string;
  creditUrl: string;
  why: string;
  surface: 'paper' | 'ink';
  span: '5' | '6' | '7';
  direction: Direction;
  script?: 'arabic' | 'latin';
  accentMark?: boolean;
  composition: {
    kind:
      | 'scale'
      | 'cascade'
      | 'kerning-pair'
      | 'caps-track'
      | 'columns'
      | 'baseline'
      | 'contrast-glyph'
      | 'slab-reverse'
      | 'pairing-editorial'
      | 'pairing-technical'
      | 'tabular'
      | 'hanging'
      | 'arabic';
    kicker: string;
    headline: string;
    subline?: string;
    body?: string;
    meta?: string;
  };
};

export type ReadingLink = {
  id: string;
  source: 'Typewolf' | 'Fonts In Use';
  title: string;
  url: string;
  note: string;
};

function catalogUrl(fontId: string): string {
  const entry = fonts.find((f) => f.id === fontId);
  if (!entry || !entry.url) {
    throw new Error(`Missing catalog credit URL for "${fontId}".`);
  }
  return entry.url;
}

export const SPECIMENS: readonly Specimen[] = [
  {
    id: 'scale-by-ratio',
    number: '01',
    title: 'Scale by Ratio',
    concept: 'hierarchy',
    level: 'Beginner',
    fontId: 'Inter',
    weight: 700,
    creditName: 'Inter · Google Fonts',
    creditUrl: catalogUrl('Inter'),
    why: 'A 3:1 jump between display heading and body copy establishes reading order before a single word is read.',
    surface: 'paper',
    span: '7',
    direction: 'Straight',
    accentMark: true,
    composition: {
      kind: 'scale',
      kicker: '48 PX / 16 PX · 3:1 RATIO',
      headline: 'Form follows clarity.',
      subline: 'Lead the eye with deliberate size steps rather than decorative dividers.',
      meta: 'Display 700 · Body 400',
    },
  },
  {
    id: 'editorial-cascade',
    number: '02',
    title: 'Editorial Cascade',
    concept: 'hierarchy',
    level: 'Intermediate',
    fontId: 'DM Serif Display',
    weight: 400,
    creditName: 'DM Serif Display · Google Fonts',
    creditUrl: catalogUrl('DM Serif Display'),
    why: 'Tight 0.96 line-height holds multi-line display type as one unified block above the airy metadata line.',
    surface: 'ink',
    span: '5',
    direction: 'Straight',
    composition: {
      kind: 'cascade',
      kicker: 'ISSUE 04 · LEAD',
      headline: 'Quiet authority in large serif.',
      body: 'When headlines stack, tighten leading so ascenders and descenders lock together.',
      meta: 'Leading 0.96 · Reversed ground',
    },
  },
  {
    id: 'diagonal-pairings',
    number: '03',
    title: 'Diagonal Pairings',
    concept: 'kerning',
    level: 'Beginner',
    fontId: 'Playfair Display',
    weight: 700,
    creditName: 'Playfair Display · Google Fonts',
    creditUrl: catalogUrl('Playfair Display'),
    why: 'Opposing diagonals like A and V leave visual gaps unless optically tucked closer at display sizes.',
    surface: 'ink',
    span: '5',
    direction: 'Straight',
    accentMark: true,
    composition: {
      kind: 'kerning-pair',
      kicker: 'OPTICAL KERNING · DISPLAY',
      headline: 'AVATAR',
      subline: 'A–V–A negative space balanced',
      meta: 'Optical pair check · 700',
    },
  },
  {
    id: 'all-caps-tracking',
    number: '04',
    title: 'All-Caps Tracking',
    concept: 'kerning',
    level: 'Intermediate',
    fontId: 'Space Grotesk',
    weight: 700,
    creditName: 'Space Grotesk · Google Fonts',
    creditUrl: catalogUrl('Space Grotesk'),
    why: 'Uppercase letters share uniform height and need positive tracking (+0.14em) so counters breathe.',
    surface: 'paper',
    span: '7',
    direction: 'Straight',
    composition: {
      kind: 'caps-track',
      kicker: 'TRACKING +0.14 EM',
      headline: 'SWISS EXHIBITION',
      subline: 'Never track lowercase body text wide; reserve open letter-spacing for capitals.',
      meta: 'Uppercase · Open counters',
    },
  },
  {
    id: 'modular-column',
    number: '05',
    title: 'Modular Column',
    concept: 'grid',
    level: 'Intermediate',
    fontId: 'Work Sans',
    weight: 500,
    creditName: 'Work Sans · Google Fonts',
    creditUrl: catalogUrl('Work Sans'),
    why: 'Aligning folios, captions, and text blocks to shared vertical axes makes asymmetrical layouts feel calm.',
    surface: 'paper',
    span: '6',
    direction: 'Straight',
    composition: {
      kind: 'columns',
      kicker: '3-COLUMN MEASURE',
      headline: 'Grid as quiet scaffolding',
      body: 'Shared vertical rails let varied text lengths coexist without visual clutter.',
      meta: 'Col 01 · Col 02 · Col 03',
    },
  },
  {
    id: 'swiss-baseline',
    number: '06',
    title: 'Swiss Baseline',
    concept: 'grid',
    level: 'Expert',
    fontId: 'Source Sans 3',
    weight: 600,
    creditName: 'Source Sans 3 · Google Fonts',
    creditUrl: catalogUrl('Source Sans 3'),
    why: 'Locking headlines and marginalia to multiples of the body line-height creates rhythm across columns.',
    surface: 'ink',
    span: '6',
    direction: 'Straight',
    accentMark: true,
    composition: {
      kind: 'baseline',
      kicker: '8 PX BASELINE INCREMENTS',
      headline: 'Measure & Rhythm',
      body: '45–75 characters per line keeps the return sweep effortless across long-form reading.',
      meta: 'Baseline grid · 600',
    },
  },
  {
    id: 'thick-and-hairline',
    number: '07',
    title: 'Thick & Hairline',
    concept: 'contrast',
    level: 'Beginner',
    fontId: 'Playfair Display',
    weight: 400,
    creditName: 'Playfair Display · Google Fonts',
    creditUrl: catalogUrl('Playfair Display'),
    why: 'High stroke contrast between vertical stems and razor-thin serifs shines at large sizes on clean paper.',
    surface: 'paper',
    span: '5',
    direction: 'Straight',
    composition: {
      kind: 'contrast-glyph',
      kicker: 'STROKE MODULATION',
      headline: 'Rg&',
      subline: 'High-contrast serifs command attention in titles; avoid them below 14 px.',
      meta: 'Transitional serif · 400',
    },
  },
  {
    id: 'slab-vs-ink',
    number: '08',
    title: 'Slab vs. Ink',
    concept: 'contrast',
    level: 'Intermediate',
    fontId: 'Arvo',
    weight: 700,
    creditName: 'Arvo · Google Fonts',
    creditUrl: catalogUrl('Arvo'),
    why: 'Sturdy, low-contrast slab serifs hold their crisp edges even when reversed in white on deep ink.',
    surface: 'ink',
    span: '7',
    direction: 'Straight',
    composition: {
      kind: 'slab-reverse',
      kicker: 'REVERSAL LEGIBILITY',
      headline: 'HOLD THE LINE',
      subline: 'Thick, bracketed terminals resist halation on dark grounds.',
      meta: 'Geometric slab · 700',
    },
  },
  {
    id: 'serif-meets-ui',
    number: '09',
    title: 'Serif Meets UI',
    concept: 'pairing',
    level: 'Beginner',
    fontId: 'Libre Baskerville',
    weight: 700,
    secondaryFontId: 'Inter',
    secondaryWeight: 400,
    creditName: 'Libre Baskerville · Google Fonts',
    creditUrl: catalogUrl('Libre Baskerville'),
    why: 'Warm editorial serif headings paired with neutral grotesque sans labels separate voice from interface.',
    surface: 'paper',
    span: '7',
    direction: 'Straight',
    composition: {
      kind: 'pairing-editorial',
      kicker: 'LIBRE BASKERVILLE + INTER',
      headline: 'The Literary Review',
      body: 'Neutral UI sans handles dates, tags, and controls while the serif carries the editorial voice.',
      meta: 'Serif 700 · Sans 400',
    },
  },
  {
    id: 'humanist-and-mono',
    number: '10',
    title: 'Humanist & Mono',
    concept: 'pairing',
    level: 'Expert',
    fontId: 'Lora',
    weight: 600,
    secondaryFontId: 'IBM Plex Mono',
    secondaryWeight: 400,
    creditName: 'Lora · Google Fonts',
    creditUrl: catalogUrl('Lora'),
    why: 'Calligraphic serif prose gains precision when paired with a crisp monospaced face for data and notes.',
    surface: 'paper',
    span: '5',
    direction: 'Straight',
    accentMark: true,
    composition: {
      kind: 'pairing-technical',
      kicker: 'LORA + IBM PLEX MONO',
      headline: 'Field Specimen 09',
      body: 'FIG. 09 — 18.4 MM · INDEX 400',
      meta: 'Warm prose · Technical index',
    },
  },
  {
    id: 'tabular-figures',
    number: '11',
    title: 'Tabular Figures',
    concept: 'micro-typography',
    level: 'Expert',
    fontId: 'Space Mono',
    weight: 700,
    creditName: 'Space Mono · Google Fonts',
    creditUrl: catalogUrl('Space Mono'),
    why: 'Equal-width numerals keep financial columns, timestamps, and indices vertically aligned without jitter.',
    surface: 'ink',
    span: '6',
    direction: 'Straight',
    composition: {
      kind: 'tabular',
      kicker: 'TABULAR LINING NUMERALS',
      headline: '01:48.92',
      subline: '02:04.15\n03:19.07',
      meta: 'Fixed-width figures · 700',
    },
  },
  {
    id: 'hanging-quotes',
    number: '12',
    title: 'Hanging Quotes & Dashes',
    concept: 'micro-typography',
    level: 'Expert',
    fontId: 'Roboto Slab',
    weight: 400,
    creditName: 'Roboto Slab · Google Fonts',
    creditUrl: catalogUrl('Roboto Slab'),
    why: 'Pulling opening quotation marks into the left margin keeps the vertical edge of the text block optically flush.',
    surface: 'paper',
    span: '6',
    direction: 'Straight',
    accentMark: true,
    composition: {
      kind: 'hanging',
      kicker: 'OPTICAL MARGIN ALIGNMENT',
      headline: '“Type is a quiet art—until it isn’t.”',
      body: 'Use true em-dashes (—) for breaks and en-dashes (–) for numeric ranges.',
      meta: 'Hanging punctuation · 400',
    },
  },
  {
    id: 'arabic-naskh-rhythm',
    number: '13',
    title: 'Naskh Reading Rhythm',
    concept: 'grid',
    level: 'Intermediate',
    fontId: 'Amiri',
    weight: 400,
    creditName: 'Khaled Hosny · Amiri / Alif Type',
    creditUrl: 'https://aliftype.com/fonts/amiri/english',
    why: 'Amiri’s Naskh construction balances a steady baseline with curved bowls and fine joins; the changing word silhouettes stay legible while the vowel marks clear the letter bodies.',
    surface: 'paper',
    span: '7',
    direction: 'Straight',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'NASKH · READING TEXT STUDY',
      headline: 'العِلْمُ نُورٌ',
      subline: 'Arabic Naskh type study · contemporary digital setting',
      meta: 'Amiri Regular · 400',
    },
  },
  {
    id: 'arabic-kufi-blocks',
    number: '14',
    title: 'Kufi Block Rhythm',
    concept: 'grid',
    level: 'Intermediate',
    fontId: 'Noto Kufi Arabic',
    weight: 400,
    creditName: 'Google · Noto Kufi Arabic',
    creditUrl: 'https://github.com/google/fonts/blob/main/ofl/notokufiarabic/DESCRIPTION.en_us.html',
    why: 'The simplified, unmodulated Kufi structure gives the connected word a broad, measured silhouette; generous scale leaves room for dots without relying on calligraphic flourishes.',
    surface: 'ink',
    span: '6',
    direction: 'Straight',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'KUFI · CONTEMPORARY TYPE STUDY',
      headline: 'كِتَابٌ',
      subline: 'Compare this digital Kufi design with the historical proportional scripts.',
      meta: 'Noto Kufi Arabic · Google · 400',
    },
  },
  {
    id: 'arabic-thuluth-proportion',
    number: '15',
    title: 'Thuluth Proportion Study',
    concept: 'contrast',
    level: 'Expert',
    fontId: 'Amiri',
    weight: 400,
    creditName: 'Thuluth tradition · Met Museum reference',
    creditUrl: 'https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-two/proportional-scripts',
    why: 'This live text is Amiri, a contemporary Naskh typeface, set as a study prompt rather than a Thuluth reproduction; the Met reference helps compare Thuluth’s taller shafts, expansive curves, and dot based proportions.',
    surface: 'paper',
    span: '7',
    direction: 'Straight',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'THULUTH · CONTEMPORARY COMPARISON STUDY',
      headline: 'جَمَالُ الخَطِّ',
      subline: 'Live font: Amiri Naskh. Historical Thuluth reference linked above.',
      meta: 'Observe tall stems · curves · dots',
    },
  },
  {
    id: 'arabic-diwani-density',
    number: '16',
    title: 'Diwani Density Study',
    concept: 'contrast',
    level: 'Expert',
    fontId: 'Amiri',
    weight: 400,
    creditName: 'Diwani tradition · Library of Congress reference',
    creditUrl: 'https://blogs.loc.gov/international-collections/2021/05/written-in-istanbul-arabic-persian-and-ottoman-calligraphy-sheets-at-the-library-of-congress-part-3/',
    why: 'Amiri remains the live contemporary Naskh face here, not a Diwani reproduction; compare its readable joins and open counters with Diwani’s denser, interlaced word silhouette and ornamental dot placement.',
    surface: 'ink',
    span: '5',
    direction: 'Straight',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'DIWANI · CONTEMPORARY COMPARISON STUDY',
      headline: 'سَلَامٌ',
      subline: 'Live font: Amiri Naskh · traditional Diwani reference linked above',
      meta: 'Compare density and connection',
    },
  },
  {
    id: 'arabic-ruqah-compact',
    number: '17',
    title: 'Ruq’ah Compact Hand',
    concept: 'micro-typography',
    level: 'Intermediate',
    fontId: 'Amiri',
    weight: 400,
    creditName: 'Ruq‘ah tradition · World Calligraphy Museum',
    creditUrl: 'https://www.calligraphy-museum.com/en/news/news/rooted-in-history-understanding-ruqaa-calligraphy-and-its-importance',
    why: 'The contemporary Amiri Naskh live text is explicitly a comparison study; Ruq’ah references emphasize clipped strokes and compact, even writing, where clear joins and economical dot placement support quick reading.',
    surface: 'paper',
    span: '5',
    direction: 'Straight',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'RUQ’AH · CONTEMPORARY COMPARISON STUDY',
      headline: 'صَبَاحُ الخَيْرِ',
      subline: 'Live font: Amiri Naskh · compare with the linked Ruq‘ah tradition',
      meta: 'Compact hand · clear word shape',
    },
  },
  {
    id: 'arabic-modern-type',
    number: '18',
    title: 'Modern Arabic Type',
    concept: 'pairing',
    level: 'Intermediate',
    fontId: 'Noto Kufi Arabic',
    weight: 400,
    creditName: 'Google · Noto Kufi Arabic',
    creditUrl: 'https://github.com/google/fonts/blob/main/ofl/notokufiarabic/METADATA.pb',
    why: 'A contemporary Kufi design keeps stroke modulation restrained and the connected word silhouette compact; the open spacing lets dots and short vowels remain distinct at display scale.',
    surface: 'ink',
    span: '6',
    direction: 'Straight',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'MODERN ARABIC TYPE · NOTO PROJECT',
      headline: 'مَدِينَةٌ جَدِيدَةٌ',
      subline: 'A digital Kufi design by the Google Noto project',
      meta: 'Contemporary Arabic type · 400',
    },
  },
  {
    id: 'arabic-angled-study',
    number: '19',
    title: 'Angled Arabic Study',
    concept: 'hierarchy',
    level: 'Expert',
    fontId: 'Amiri',
    weight: 400,
    creditName: 'Khaled Hosny · Amiri / Alif Type',
    creditUrl: 'https://aliftype.com/fonts/amiri/english',
    why: 'The whole shaped phrase tilts as one block, so joining stays intact and RTL reading order is preserved; the baseline angle creates motion while ample clear space protects the upper vowel marks.',
    surface: 'paper',
    span: '7',
    direction: 'Angled',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'ANGLED · WHOLE WORD BLOCK',
      headline: 'طَرِيقٌ وَاضِحٌ',
      subline: 'Rotate the shaped line; retain its right-to-left sequence.',
      meta: 'Amiri · connected baseline',
    },
  },
  {
    id: 'arabic-vertical-joined',
    number: '20',
    title: 'Vertical Joined Study',
    concept: 'grid',
    level: 'Expert',
    fontId: 'Noto Kufi Arabic',
    weight: 400,
    creditName: 'Google · Noto Kufi Arabic',
    creditUrl: 'https://github.com/google/fonts/blob/main/ofl/notokufiarabic/DESCRIPTION.en_us.html',
    why: 'Rotating this complete shaped phrase keeps its joins and RTL sequence continuous; the upright word silhouette becomes a single vertical column, with dots and harakat needing extra clearance around neighboring lines.',
    surface: 'ink',
    span: '5',
    direction: 'Vertical',
    script: 'arabic',
    composition: {
      kind: 'arabic',
      kicker: 'VERTICAL · JOINED ROTATED LINE',
      headline: 'نُورٌ عَلَى نُورٍ',
      subline: 'Joined word rotated as a line · not isolated stacked letters',
      meta: 'Noto Kufi Arabic · 400',
    },
  },
];

export const READING_RAIL: readonly ReadingLink[] = [
  {
    id: 'typewolf-google-fonts',
    source: 'Typewolf',
    title: 'The 40 Best Google Fonts',
    url: 'https://www.typewolf.com/google-fonts',
    note: 'Curated open-source faces evaluated for real editorial and web pairing.',
  },
  {
    id: 'typewolf-inter',
    source: 'Typewolf',
    title: 'Inter Combinations & Specimens',
    url: 'https://www.typewolf.com/inter',
    note: 'Live sites pairing Inter with serifs and monospaced accents.',
  },
  {
    id: 'typewolf-playfair',
    source: 'Typewolf',
    title: 'Playfair Display in Practice',
    url: 'https://www.typewolf.com/playfair-display',
    note: 'Examples of high-contrast display serifs in contemporary layouts.',
  },
  {
    id: 'fontsinuse-editorial',
    source: 'Fonts In Use',
    title: 'Editorial Typography Archive',
    url: 'https://fontsinuse.com/search?terms=editorial',
    note: 'Documented print and digital editorial compositions with full typeface credits.',
  },
  {
    id: 'fontsinuse-specimen',
    source: 'Fonts In Use',
    title: 'Type Specimen Index',
    url: 'https://fontsinuse.com/search?terms=specimen',
    note: 'Historical and modern foundry specimen sheets cataloged by designer and date.',
  },
];
