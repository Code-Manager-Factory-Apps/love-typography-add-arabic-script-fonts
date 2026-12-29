export type Lesson = {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
  script?: 'arabic' | 'latin';
  body: string;
  examples?: { text: string; label: string; fontId?: string }[];
  sources?: { label: string; href: string }[];
  drill: {
    prompt: string;
    variants: { sample: string; supportStyle?: Record<string, string>; style: Record<string, string>; label: string; fontId?: string }[];
    answer: number;
    why: string;
  };
  quiz: {
    prompt: string;
    options: string[];
    answer: number;
    why: string;
  };
};

export const lessons: Lesson[] = [
  {
    id: 'anatomy',
    title: 'Anatomy & Vocabulary',
    level: 'Beginner',
    body:
      'Every Latin typeface is organized around invisible horizontal reference lines. Letters rest on the baseline; lowercase bodies such as x and o span from the baseline to the x-height (mean line). Strokes rising above the x-height (like h or b) are ascenders, while strokes dropping below the baseline (like p, y, or g) are descenders. Font support varies by script and design: display faces may exaggerate x-height or shorten descenders to pack lines tightly.',
    drill: {
      prompt: 'Which letter descends below the baseline?',
      variants: [
        {
          sample: 'H',
          label: 'Capital H',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '44px',
            lineHeight: '1.2',
            fontWeight: '400',
          },
        },
        {
          sample: 'p',
          label: 'Lowercase p',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '44px',
            lineHeight: '1.2',
            fontWeight: '400',
          },
        },
        {
          sample: 'x',
          label: 'Lowercase x',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '44px',
            lineHeight: '1.2',
            fontWeight: '400',
          },
        },
      ],
      answer: 1,
      why:
        'Lowercase p has a vertical stem that drops below the baseline (a descender). Capital H sits on the baseline and rises to cap height, while lowercase x sits strictly between the baseline and the x-height.',
    },
    quiz: {
      prompt: 'Which invisible line do letters rest on?',
      options: ['Baseline', 'Cap height', 'Mean line (x-height)'],
      answer: 0,
      why:
        'Letters sit on the baseline, making it the primary horizontal anchor for aligning mixed sizes. Cap height marks the top of flat capitals, and the mean line marks the top of lowercase bodies like x.',
    },
  },
  {
    id: 'families',
    title: 'Families & Classification',
    level: 'Beginner',
    body:
      'Typefaces fall into four core structural families. Serifs (e.g. Georgia) carry small terminal strokes that guide the eye across long prose. Sans-serifs (e.g. Helvetica Neue) omit those terminals for clean UI labels and signage. Slab serifs feature thick, block-like serifs suited to posters and bold headings. Monospace faces give every character identical width for code and columns. Generic CSS keywords (serif, sans-serif, monospace) rely on system defaults, and CSS has no universal slab-serif keyword.',
    drill: {
      prompt:
        'Choose the best family treatment for a short code table where columns must align vertically.',
      variants: [
        {
          sample: 'id: 01  px: 12\nid: 88  px: 40',
          label: 'Proportional sans-serif',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '16px',
            lineHeight: '1.5',
            whiteSpace: 'pre',
          },
        },
        {
          sample: 'id: 01  px: 12\nid: 88  px: 40',
          label: 'Proportional serif',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '16px',
            lineHeight: '1.5',
            whiteSpace: 'pre',
          },
        },
        {
          sample: 'id: 01  px: 12\nid: 88  px: 40',
          label: 'Monospace',
          style: {
            fontFamily: 'ui-monospace, "Courier New", monospace',
            fontSize: '16px',
            lineHeight: '1.5',
            whiteSpace: 'pre',
          },
        },
      ],
      answer: 2,
      why:
        'Monospace gives every digit, letter, and space the exact same advance width, keeping vertical columns aligned. Proportional sans-serif and serif faces vary character widths (for example, 1 is narrower than 8), causing columns to drift.',
    },
    quiz: {
      prompt:
        'Which classification is defined by heavy, rectangular serifs with low stroke contrast?',
      options: ['Sans-serif', 'Slab serif', 'Monospace'],
      answer: 1,
      why:
        'Slab serifs have thick, blocky terminal strokes and even weight distribution, making them sturdy at display sizes. Sans-serifs lack serifs altogether, and monospace describes fixed character width rather than serif shape.',
    },
  },
  {
    id: 'emphasis',
    title: 'Emphasis: Weight vs Italic',
    level: 'Beginner',
    body:
      'Weight and italic serve different editorial roles. Increasing weight (from 400 regular to 700 bold) darkens stroke density to create strong focal points for headings or key terms. True italic uses slanted, cursive-derived letterforms for subtle inline emphasis, foreign phrases, or book titles. Keep font support in mind: if a typeface lacks a dedicated bold or italic file, browsers synthesize faux-bold or oblique slanting, which can distort counters and stroke balance.',
    drill: {
      prompt:
        'Choose the cleanest inline emphasis for citing a book title inside a body sentence.',
      variants: [
        {
          sample: 'Read Typographic Systems before Monday.',
          label: 'True italic, regular weight',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '17px',
            fontStyle: 'italic',
            fontWeight: '400',
            lineHeight: '1.45',
          },
        },
        {
          sample: 'Read Typographic Systems before Monday.',
          label: 'Extra-bold upright',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '17px',
            fontStyle: 'normal',
            fontWeight: '800',
            lineHeight: '1.45',
          },
        },
        {
          sample: 'Read Typographic Systems before Monday.',
          label: 'Uppercase, wide tracking',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '17px',
            textTransform: 'uppercase',
            letterSpacing: '0.16em',
            fontWeight: '400',
            lineHeight: '1.45',
          },
        },
      ],
      answer: 0,
      why:
        'Italic distinguishes a title or inline emphasis without disrupting the even color of the paragraph. Heavy bold interrupts reading flow, and wide all-caps shouts rather than blending into running prose.',
    },
    quiz: {
      prompt:
        'What happens when you request bold or italic in CSS for a font family that only has a regular file?',
      options: [
        'The browser refuses to render the text',
        'The browser automatically downloads a matching serif font',
        'The browser synthesizes faux-bold or oblique slanting, which can distort proportions',
      ],
      answer: 2,
      why:
        'When a weight or italic cut is missing, browsers mechanically thicken strokes or shear upright glyphs. That synthetic fallback lacks the optical corrections of a drawn bold or true italic.',
    },
  },
  {
    id: 'spacing',
    title: 'Kerning, Tracking & Leading',
    level: 'Intermediate',
    body:
      'Three spacing controls shape text rhythm at different scales. Pair kerning adjusts the gap between two specific glyphs (such as A and V) to fix awkward pockets. Tracking (CSS letter-spacing) adds or subtracts uniform space across an entire run of characters. Leading (CSS line-height) sets the vertical distance from baseline to baseline between lines; body prose typically breathes well around 1.4–1.6× the font size.',
    drill: {
      prompt:
        'Choose the most legible spacing treatment for a three-line body paragraph.',
      variants: [
        {
          sample:
            'Good spacing lets the eye glide from line to line without colliding ascenders and descenders.',
          label: 'Cramped leading (0.95)',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '15px',
            lineHeight: '0.95',
            letterSpacing: '0em',
          },
        },
        {
          sample:
            'Good spacing lets the eye glide from line to line without colliding ascenders and descenders.',
          label: 'Over-tracked body (0.22em)',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '15px',
            lineHeight: '1.2',
            letterSpacing: '0.22em',
          },
        },
        {
          sample:
            'Good spacing lets the eye glide from line to line without colliding ascenders and descenders.',
          label: 'Balanced leading (1.55)',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '15px',
            lineHeight: '1.55',
            letterSpacing: '0em',
          },
        },
      ],
      answer: 2,
      why:
        'A 1.55 line-height with neutral tracking keeps word shapes intact and gives clear vertical separation between lines. Tight 0.95 leading crowds ascenders and descenders, while 0.22em tracking breaks words apart.',
    },
    quiz: {
      prompt:
        'Which spacing adjustment fixes an overly wide gap between just the letters W and A in a headline?',
      options: ['Pair kerning', 'Tracking', 'Leading'],
      answer: 0,
      why:
        'Pair kerning targets a single character pair without altering the rest of the word. Tracking shifts every character gap uniformly, and leading only changes vertical line spacing.',
    },
  },
  {
    id: 'hierarchy',
    title: 'Hierarchy & Typographic Scale',
    level: 'Intermediate',
    body:
      'Typographic hierarchy tells readers where to start and how ideas nest. Rather than nudging sizes by 1 or 2 pixels, strong hierarchy uses decisive steps in scale, weight, and spacing—for instance, pairing a 28px bold heading with a 14px regular deck (a 2:1 ratio). Consistent scale ratios keep multiple heading levels distinct even in monochrome layouts.',
    drill: {
      prompt:
        'Choose the specimen with clear, unambiguous hierarchy between title and supporting deck.',
      variants: [
        {
          sample: 'Type Specimen\nFoundry notes on scale and contrast.',
          supportStyle: { fontSize: '15px', fontWeight: '400', letterSpacing: '0', lineHeight: '1.4' },
          label: 'Weak contrast (17px vs 15px)',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '17px',
            fontWeight: '400',
            lineHeight: '1.35',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'Type Specimen\nFoundry notes on scale and contrast.',
          supportStyle: { fontSize: '14px', fontWeight: '400', letterSpacing: '0', lineHeight: '1.4' },
          label: 'Strong scale & weight',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '28px',
            fontWeight: '700',
            lineHeight: '1.15',
            letterSpacing: '-0.02em',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'type specimen\nFOUNDRY NOTES ON SCALE AND CONTRAST',
          supportStyle: { fontSize: '20px', fontWeight: '700', letterSpacing: '0', lineHeight: '1.4' },
          label: 'Inverted emphasis',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '14px',
            fontWeight: '400',
            letterSpacing: '0.14em',
            lineHeight: '1.5',
            whiteSpace: 'pre-line',
          },
        },
      ],
      answer: 1,
      why:
        'A decisive jump in size and weight immediately establishes the title as the primary entry point. Timid 2px differences blur levels together, and inverted emphasis makes the secondary line dominate.',
    },
    quiz: {
      prompt:
        'Why do typographers build heading levels on a deliberate scale ratio instead of 1–2px increments?',
      options: [
        'Browsers cannot render fractional pixel sizes',
        'Larger ratios automatically improve font kerning tables',
        'Clear size jumps make structural levels scannable without relying on color alone',
      ],
      answer: 2,
      why:
        'Distinct scale steps let readers spot section boundaries at a glance. Tiny 1–2px steps are hard to distinguish, forcing layouts to lean on color or heavy borders.',
    },
  },
  {
    id: 'alignment',
    title: 'Alignment Systems',
    level: 'Intermediate',
    body:
      'Alignment establishes order across a page. Flush-left (ragged-right) text keeps word spacing uniform and gives the eye a steady left anchor for multi-line reading. Centered alignment works for short titles or invitations, while flush-right suits captions or numeric labels beside a rule. Justified text squares both edges but can create distracting gaps ("rivers") in narrow columns unless paired with careful hyphenation.',
    drill: {
      prompt:
        'Choose the most readable alignment for a four-line editorial note in a narrow column.',
      variants: [
        {
          sample:
            'Flush-left text preserves even word spacing so the eye finds each new line along a consistent vertical edge.',
          label: 'Flush-left (ragged right)',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '15px',
            lineHeight: '1.5',
            textAlign: 'left',
            maxWidth: '28ch',
          },
        },
        {
          sample:
            'Centered text shifts the starting point of every line, forcing the eye to hunt for the next line.',
          label: 'Centered paragraph',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '15px',
            lineHeight: '1.5',
            textAlign: 'center',
            maxWidth: '28ch',
          },
        },
        {
          sample:
            'Justified text stretches word spaces in narrow columns without hyphenation, leaving uneven rivers.',
          label: 'Justified without hyphens',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '15px',
            lineHeight: '1.5',
            textAlign: 'justify',
            maxWidth: '28ch',
          },
        },
      ],
      answer: 0,
      why:
        'Flush-left gives every line a predictable starting edge and keeps word spacing uniform. Centered paragraphs slow down multi-line scanning, and unhyphenated justification in narrow columns creates uneven word gaps.',
    },
    quiz: {
      prompt:
        'What is the main typographic risk of justifying narrow columns without hyphenation?',
      options: [
        'Ascenders overlap the baseline of the line above',
        'Stretched word spaces form distracting vertical gaps ("rivers")',
        'Italic glyphs revert to upright forms',
      ],
      answer: 1,
      why:
        'When few words fit on a line, forcing both edges flush forces browsers to pad the spaces between words, creating pale gaps that wind down the column.',
    },
  },
  {
    id: 'grids',
    title: 'Grids & Measure Convention',
    level: 'Expert',
    body:
      'Editorial grids align columns, gutters, and baselines so disparate elements feel cohesive. Measure—the width of a text block—directly affects reading stamina. As a widely accepted editorial convention (often cited around 45–75 characters per line, including spaces), moderate measure avoids choppy line breaks on the low end and lost-line return sweeps on the high end.',
    drill: {
      prompt:
        'Choose the text block whose measure sits within the 45–75 character convention.',
      variants: [
        {
          sample:
            'Short lines break phrases too often, making the eye jump back every two or three words.',
          label: 'Too narrow (~20 chars)',
          style: {
            fontFamily: 'monospace',
            fontSize: '13px',
            lineHeight: '1.5',
            width: '20ch',
          },
        },
        {
          sample:
            'A comfortable measure of roughly forty-five to seventy-five characters per line lets the eye track smoothly across each sentence.',
          label: 'Balanced (~56 chars)',
          style: {
            fontFamily: 'monospace',
            fontSize: '13px',
            lineHeight: '1.5',
            width: '56ch',
          },
        },
        {
          sample:
            'An excessively wide measure stretches across the entire viewport so readers lose their place when returning to the left margin on the next line.',
          label: 'Too wide (~95 chars)',
          style: {
            fontFamily: 'monospace',
            fontSize: '13px',
            lineHeight: '1.5',
            width: '95ch',
          },
        },
      ],
      answer: 1,
      why:
        'Setting max-width near 56ch lands squarely in the 45–75 character convention, balancing smooth phrasing with easy return sweeps. Narrow 20ch columns chop sentences, while 95ch+ lines strain horizontal tracking.',
    },
    quiz: {
      prompt:
        'Why do excessively long lines (for example, 110+ characters) reduce reading comfort?',
      options: [
        'The eye loses track of which line comes next during the return sweep',
        'Font files stop kerning after 80 characters',
        'Long lines force monospace rendering in CSS',
      ],
      answer: 0,
      why:
        'On very wide measures, the return sweep from the right edge back to the left margin is long enough that readers accidentally skip or reread lines.',
    },
  },
  {
    id: 'optical',
    title: 'Optical Sizing & Pairing Logic',
    level: 'Expert',
    body:
      'Metric spacing treats glyphs as rigid boxes, while optical design adjusts for human perception: curves overshoot the baseline, hairlines thicken in small caption cuts, and large display titles tighten their tracking. When pairing two typefaces, contrast roles clearly (such as a serif display with a clean sans body) or match x-height and proportions. Note font support limits: automatic optical sizing (font-optical-sizing) only activates when the loaded font is a variable font with an opsz axis.',
    drill: {
      prompt:
        'Choose the optical treatment that balances a large display title with a small caption.',
      variants: [
        {
          sample: 'DISPLAY SPECIMEN\nCaption: tight -0.05em tracking',
          supportStyle: { fontSize: '12px', fontWeight: '400', letterSpacing: '-0.05em', lineHeight: '1.4' },
          label: 'Cramped caption tracking',
          style: {
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: '20px',
            fontWeight: '700',
            letterSpacing: '-0.05em',
            lineHeight: '1.2',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'DISPLAY SPECIMEN\nCaption: overly wide +0.2em',
          supportStyle: { fontSize: '12px', fontWeight: '400', letterSpacing: '0.2em', lineHeight: '1.4' },
          label: 'Over-spaced display',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '20px',
            fontWeight: '400',
            letterSpacing: '0.2em',
            lineHeight: '1.4',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'Display Specimen\nCaption: open spacing for clarity',
          supportStyle: { fontSize: '12px', fontWeight: '400', letterSpacing: '0.035em', lineHeight: '1.4' },
          label: 'Tight display, open rhythm',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '24px',
            fontWeight: '400',
            letterSpacing: '-0.015em',
            lineHeight: '1.25',
            whiteSpace: 'pre-line',
          },
        },
      ],
      answer: 2,
      why:
        'Large display type benefits from slightly tighter tracking (-0.015em) so letters lock together cleanly, whereas small captions need open, uncluttered spacing to stay legible. Negative -0.05em tracking clogs small text, and +0.2em tracking fragments a display title.',
    },
    quiz: {
      prompt:
        'What does a dedicated optical-size caption cut change compared to a display cut of the same family?',
      options: [
        'It removes all ascenders and descenders',
        'It widens proportions, sturdies thin strokes, and opens spacing for small-size legibility',
        'It converts proportional glyphs into monospace',
      ],
      answer: 1,
      why:
        'At small sizes, delicate hairlines disappear and tight counters fill in. Optical caption cuts compensate with sturdier strokes, wider shapes, and looser spacing.',
    },
  },
  {
    id: 'micro',
    title: 'Micro-typography & Punctuation',
    level: 'Expert',
    body:
      'Micro-typography polishes the smallest details. Hanging punctuation nudges opening quotes outside the margin edge so letters align cleanly. Figures come in three main styles: lining (cap-height), oldstyle (with ascenders and descenders for prose), and tabular (equal width for tables). Ligatures merge colliding pairs like fi, while dashes have distinct jobs: hyphen (-) joins compounds, en dash (–) marks ranges, and em dash (—) sets off breaks. OpenType tables and browser support determine whether oldstyle figures, ligatures, or hanging-punctuation render.',
    drill: {
      prompt:
        'Choose the line that uses proper en-dash range and em-dash parenthetical punctuation.',
      variants: [
        {
          sample: '1998–2004 — early web typography',
          label: 'En dash range, em dash break',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '18px',
            lineHeight: '1.4',
            fontVariantNumeric: 'tabular-nums',
          },
        },
        {
          sample: '1998-2004 -- early web typography',
          label: 'Hyphen range, double-hyphen',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '18px',
            lineHeight: '1.4',
          },
        },
        {
          sample: '1998—2004 - early web typography',
          label: 'Swapped em dash and hyphen',
          style: {
            fontFamily: 'Georgia, serif',
            fontSize: '18px',
            lineHeight: '1.4',
          },
        },
      ],
      answer: 0,
      why:
        'An en dash (–) properly spans numeric ranges like 1998–2004, while an em dash (—) marks a parenthetical break. Typewriter double-hyphens (--) and swapped hyphens/em dashes break editorial convention.',
    },
    quiz: {
      prompt:
        'Which figure style gives every digit the same advance width so numbers align vertically in tables?',
      options: ['Oldstyle figures', 'Proportional lining figures', 'Tabular figures'],
      answer: 2,
      why:
        'Tabular figures assign a uniform width to 0–9 so columns of prices or dates line up vertically. Oldstyle and proportional lining figures vary digit widths to match surrounding text rhythm.',
    },
  },
  {
    id: 'ar-forms',
    title: 'Arabic Letter Forms & Joining',
    level: 'Beginner',
    script: 'arabic',
    body:
      'Arabic script is cursive in both handwriting and print: letters have no uppercase or lowercase, and instead change shape according to their position in a word. Most letters are dual-joining—connecting to both the preceding and following letter—so a single letter like ع (ʿayn) takes four distinct forms: isolated (ع), initial (عـ), medial (ـعـ), and final (ـع). Six common letters (ا د ذ ر ز و) are right-joining only: they connect from the right but never join to the letter after them.',
    examples: [
      { text: 'ع · شَرْع', label: 'Isolated (ع)', fontId: 'Amiri' },
      { text: 'عَين', label: 'Initial (عـ)', fontId: 'Amiri' },
      { text: 'مَعنى', label: 'Medial (ـعـ)', fontId: 'Amiri' },
      { text: 'رَبيع', label: 'Final (ـع)', fontId: 'Amiri' },
    ],
    sources: [
      { label: 'W3C Arabic & Persian Layout Requirements (ALReq)', href: 'https://www.w3.org/TR/alreq/' },
      { label: 'The Unicode Standard — Arabic Code Chart (U+0600–U+06FF)', href: 'https://www.unicode.org/charts/PDF/U0600.pdf' },
    ],
    drill: {
      prompt:
        'Which specimen places the dual-joining letter ع (ʿayn) in its medial position, connected on both sides?',
      variants: [
        {
          sample: 'عَين',
          label: 'Initial position',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '38px',
            lineHeight: '1.6',
          },
        },
        {
          sample: 'مَعنى',
          label: 'Medial position',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '38px',
            lineHeight: '1.6',
          },
        },
        {
          sample: 'رَبيع',
          label: 'Final position',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '38px',
            lineHeight: '1.6',
          },
        },
      ],
      answer: 1,
      why:
        'In مَعنى, ع sits between م and ن, so it takes its medial form (ـعـ) with a closed loop joined on both sides. In عَين it is initial (عـ), and in رَبيع it is final (ـع) with an open lower sweep.',
    },
    quiz: {
      prompt:
        'Why does the letter د (dāl) break the connection to the letter after it in a word like مَدينة?',
      options: [
        'Arabic letters never join inside words',
        'د is right-joining only, so it connects to the preceding letter but not the following one',
        'د only joins when written at the end of a sentence',
      ],
      answer: 1,
      why:
        'The six right-joining letters (ا د ذ ر ز و) connect on the right to the letter before them, then leave a natural break before the next letter.',
    },
  },
  {
    id: 'ar-baseline',
    title: 'Baseline & Naskh Proportions',
    level: 'Beginner',
    script: 'arabic',
    body:
      'Arabic typefaces are anchored to a horizontal writing baseline (al-saṭr) where joining strokes meet. Classical Naskh proportions—codified in the proportioned script tradition (al-khaṭṭ al-mansūb) associated with Ibn Muqla—measure letter height and bowl depth in rhombic dots (nuqaṭ) stamped by the reed pen (qalam): an Alif stands roughly five to seven dots tall, while curved bowls such as ن, ر, and و sweep cleanly below the baseline. Generous line-height preserves those deep descenders without clipping.',
    examples: [
      { text: 'أَبْجَد هَوَّز', label: 'Naskh baseline & Alif height (Amiri)', fontId: 'Amiri' },
      { text: 'نُقَط وَمِيزان', label: 'Sub-baseline bowls (ن · و · ز)', fontId: 'Amiri' },
    ],
    sources: [
      { label: 'The Metropolitan Museum of Art — Calligraphy in Islamic Art', href: 'https://www.metmuseum.org/toah/hd/cali/hd_cali.htm' },
      { label: 'W3C Arabic & Persian Layout Requirements (ALReq)', href: 'https://www.w3.org/TR/alreq/' },
    ],
    drill: {
      prompt:
        'Choose the Naskh setting that preserves sub-baseline bowls and generous line rhythm without colliding.',
      variants: [
        {
          sample: 'قَلَمٌ وَمِيزان\nنُقَطٌ عَلَى السَّطْر',
          label: 'Balanced Naskh leading (1.85)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '26px',
            lineHeight: '1.85',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'قَلَمٌ وَمِيزان\nنُقَطٌ عَلَى السَّطْر',
          label: 'Cramped leading (0.95)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '26px',
            lineHeight: '0.95',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'قَلَمٌ وَمِيزان\nنُقَطٌ عَلَى السَّطْر',
          label: 'Oversized display, tight box (1.0)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '34px',
            lineHeight: '1.0',
            whiteSpace: 'pre-line',
          },
        },
      ],
      answer: 0,
      why:
        'Naskh letters have tall verticals (ا, ل) and deep descending bowls (ن, ق, و, ر). Setting line-height around 1.85 gives upper marks and lower bowls room to breathe, whereas 0.95–1.0 causes lines to collide.',
    },
    quiz: {
      prompt:
        'In the classical proportioned Naskh system (al-khaṭṭ al-mansūb), what unit measures letter height and bowl proportions?',
      options: [
        'The x-height of Latin lowercase letters',
        'The rhombic dot (nuqṭa) formed by the nib of the reed pen',
        'A fixed pixel grid of 16 units',
      ],
      answer: 1,
      why:
        'In classical Arabic calligraphy, the width of the reed pen nib produces a rhombic dot (nuqṭa), which serves as the proportional module for Alif height and letter bowls.',
    },
  },
  {
    id: 'ar-lamalef',
    title: 'The Lām-Alif Ligature (لا)',
    level: 'Intermediate',
    script: 'arabic',
    body:
      'Whenever lām (ل) is followed by alif (ا), Arabic orthography requires the mandatory lām-alif ligature (لا) rather than two separate vertical stems. In isolated form (لا) and connected form (ـلا, as in سَلام or بِلا), the two strokes cross or braid into a single balanced glyph resting on the baseline. Proper OpenType shaping forms لا automatically from the underlying characters ل + ا; manually splitting glyphs breaks the ligature.',
    examples: [
      { text: 'لا', label: 'Isolated lām-alif (لا)', fontId: 'Amiri' },
      { text: 'سَلام', label: 'Connected lām-alif (سَلام)', fontId: 'Amiri' },
      { text: 'بِلا قَلَق', label: 'Final lām-alif in context (بِلا)', fontId: 'Amiri' },
    ],
    sources: [
      { label: 'The Unicode Standard — Arabic Code Chart (U+0600–U+06FF)', href: 'https://www.unicode.org/charts/PDF/U0600.pdf' },
      { label: 'Amiri Typeface Project (Khaled Hosny)', href: 'https://www.amirifont.org/' },
    ],
    drill: {
      prompt:
        'Choose the specimen that renders the mandatory lām-alif (لا) ligature cleanly instead of breaking ل and ا apart.',
      variants: [
        {
          sample: 'سَل\u200Cامٌ وَل\u200Cا خَوْف',
          label: 'Broken with non-joiner',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '28px',
            lineHeight: '1.7',
          },
        },
        {
          sample: 'سَلامٌ وَلا خَوْف',
          label: 'Shaped lām-alif ligature (لا)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '28px',
            lineHeight: '1.7',
          },
        },
        {
          sample: 'سَل امٌ وَل ا خَوْف',
          label: 'Separated with space',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '28px',
            lineHeight: '1.7',
          },
        },
      ],
      answer: 1,
      why:
        'In سَلامٌ وَلا خَوْف, OpenType shaping automatically combines ل + ا into the braided لا ligature. Inserting a zero-width non-joiner or space forces ل and ا apart and breaks Arabic orthography.',
    },
    quiz: {
      prompt:
        'How should a digital typographic system produce the لا (lām-alif) ligature?',
      options: [
        'By letting the shaping engine (OpenType / HarfBuzz) substitute the ligature automatically from ل + ا',
        'By inserting a space between ل and ا',
        'By reversing the reading direction to left-to-right',
      ],
      answer: 0,
      why:
        'The lām-alif ligature is a required contextual substitution triggered by the shaping engine when ل precedes ا, preserving both the logical character stream and the visual ligature.',
    },
  },
  {
    id: 'ar-harakat',
    title: 'Diacritics & Ḥarakāt',
    level: 'Intermediate',
    script: 'arabic',
    body:
      'Arabic consonants form the core skeleton (rasm), while short vowels and pronunciation marks—ḥarakāt—sit above or below them: fatḥa (َ), kasra (ِ), ḍamma (ُ), sukūn (ْ), and shadda (ّ). Although everyday prose often omits them, vocalized text (such as poetry, primers, and classical editions) relies on accurate mark positioning so that two words with identical consonants—like كَتَبَ (he wrote) and كُتِبَ (it was written)—remain distinct. Tight leading or clipped boxes can slice off upper and lower marks.',
    examples: [
      { text: 'كَتَبَ', label: 'Fatḥa above (كَتَبَ — active)', fontId: 'Amiri' },
      { text: 'كُتِبَ', label: 'Ḍamma & kasra (كُتِبَ — passive)', fontId: 'Amiri' },
      { text: 'العَرَبِيَّةُ', label: 'Shadda & ḍamma (العَرَبِيَّةُ)', fontId: 'Amiri' },
    ],
    sources: [
      { label: 'Library of Congress — Arabic, Persian, and Ottoman Calligraphy', href: 'https://www.loc.gov/collections/selections-of-arabic-persian-and-ottoman-calligraphy/about-this-collection/' },
      { label: 'W3C Arabic & Persian Layout Requirements (ALReq)', href: 'https://www.w3.org/TR/alreq/' },
    ],
    drill: {
      prompt:
        'Which vocalized specimen gives ḥarakāt (vowel marks and shadda) enough vertical clearance to stay legible across two lines?',
      variants: [
        {
          sample: 'كَتَبَ الطّالِبُ\nبِقَلَمٍ جَمِيلٍ',
          label: 'Cramped leading (0.95)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '26px',
            lineHeight: '0.95',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'كَتَبَ الطّالِبُ\nبِقَلَمٍ جَمِيلٍ',
          label: 'Generous leading (2.0)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '26px',
            lineHeight: '2.0',
            whiteSpace: 'pre-line',
          },
        },
        {
          sample: 'كتب الطالب\nبقلم جميل',
          label: 'Unvocalized (marks omitted)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '26px',
            lineHeight: '1.6',
            whiteSpace: 'pre-line',
          },
        },
      ],
      answer: 1,
      why:
        'Because ḥarakāt stack above ascenders (like fatḥa or shadda) and below bowls (like kasra and tanwīn), vocalized Arabic requires generous line-height (around 1.9–2.0) so marks from adjacent lines never collide.',
    },
    quiz: {
      prompt:
        'What typographic risk occurs when fully vocalized Arabic text is set with a tight line-height like 1.0?',
      options: [
        'The consonants switch to Latin letters',
        'Upper and lower ḥarakāt collide with neighboring lines or clip at container edges',
        'The lām-alif ligature disappears',
      ],
      answer: 1,
      why:
        'Diacritics extend the vertical envelope of a line both upward and downward. Tight line-height causes kasra and tanwīn on one line to crash into fatḥa and shadda on the line below.',
    },
  },
  {
    id: 'ar-styles',
    title: 'Naskh vs Kufi Styles',
    level: 'Expert',
    script: 'arabic',
    body:
      'Arabic typography spans two foundational stylistic poles. Naskh—exemplified by Khaled Hosny’s Amiri, modeled on Cairo’s Bulaq Press metal type—carries fluid reed-pen modulation, rounded terminals, and deep sub-baseline bowls suited to long-form reading. Kufi—exemplified by Noto Kufi Arabic—draws from early angular, geometric inscriptions with even stroke weight, squared terminals, and a sturdy horizontal emphasis ideal for UI headings, signage, and display pairings.',
    examples: [
      { text: 'الخط العربي الأصيل', label: 'Amiri — Calligraphic Naskh', fontId: 'Amiri' },
      { text: 'الخط العربي الأصيل', label: 'Noto Kufi Arabic — Geometric Kufi', fontId: 'Noto Kufi Arabic' },
    ],
    sources: [
      { label: 'Library of Congress — Arabic, Persian, and Ottoman Calligraphy', href: 'https://www.loc.gov/collections/selections-of-arabic-persian-and-ottoman-calligraphy/about-this-collection/' },
      { label: 'Google Fonts — Amiri', href: 'https://fonts.google.com/specimen/Amiri' },
      { label: 'Google Fonts — Noto Kufi Arabic', href: 'https://fonts.google.com/specimen/Noto+Kufi+Arabic' },
    ],
    drill: {
      prompt:
        'Choose the geometric Kufi specimen (Noto Kufi Arabic) with even stroke weight and angular terminals, rather than calligraphic Naskh (Amiri).',
      variants: [
        {
          sample: 'الخط العربي',
          label: 'Amiri (Calligraphic Naskh)',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '32px',
            lineHeight: '1.6',
          },
        },
        {
          sample: 'الخط العربي',
          label: 'Noto Kufi Arabic (Geometric Kufi)',
          fontId: 'Noto Kufi Arabic',
          style: {
            fontFamily: 'sans-serif',
            fontSize: '30px',
            lineHeight: '1.6',
          },
        },
        {
          sample: 'الخط العربي',
          label: 'Amiri — oversized tight line',
          fontId: 'Amiri',
          style: {
            fontFamily: 'serif',
            fontSize: '38px',
            lineHeight: '1.1',
          },
        },
      ],
      answer: 1,
      why:
        'Noto Kufi Arabic replaces Naskh’s modulated reed-pen curves with uniform stroke thickness, squared terminals, and a compact horizontal baseline—making it the Kufi counterpart to Amiri’s book-hand Naskh.',
    },
    quiz: {
      prompt:
        'When is a geometric Kufi face like Noto Kufi Arabic typically preferred over a calligraphic Naskh face like Amiri?',
      options: [
        'For crisp UI labels, signage, and geometric display headings',
        'Whenever you need deep cursive descenders for classical poetry',
        'Only when writing without spaces',
      ],
      answer: 0,
      why:
        'Kufi’s uniform stroke weight and compact vertical footprint stay crisp in interface labels and geometric headlines, whereas Naskh’s modulated strokes and open rhythm excel in running prose.',
    },
  },
];
