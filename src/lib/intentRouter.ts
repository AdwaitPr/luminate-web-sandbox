// ─────────────────────────────────────────────────────────────
// Luminate — Regex Intent & Action Router
// High-speed entity parsing pipeline for OCR text blocks
// ─────────────────────────────────────────────────────────────

import { type WordBox, type DetectedEntity, type EntityType } from './types';

// ── Pattern Definitions ──────────────────────────────────────

interface PatternRule {
  type: EntityType;
  regex: RegExp;
  label: string;
  action: string;
  scheme?: (match: string) => string;
  color: string;
}

const PATTERNS: PatternRule[] = [
  {
    type: 'upi',
    regex: /[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}/g,
    label: 'UPI VPA',
    action: 'Pay via UPI (GPay / PhonePe)',
    scheme: (vpa) => `upi://pay?pa=${encodeURIComponent(vpa)}`,
    color: '#00E676',
  },
  {
    type: 'ifsc',
    regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g,
    label: 'IFSC Code',
    action: 'Copy IFSC & Bank Details',
    color: '#40C4FF',
  },
  {
    type: 'phone',
    regex: /(?:\+91[\-\s]?)?[6-9]\d{9}/g,
    label: 'Phone Number',
    action: 'Call / WhatsApp Number',
    scheme: (num) => {
      const digits = num.replace(/[\+\-\s]/g, '');
      const normalized = digits.startsWith('91') ? digits : `91${digits}`;
      return `https://wa.me/${normalized}`;
    },
    color: '#69F0AE',
  },
  {
    type: 'url',
    regex: /https?:\/\/[^\s,;)}\]>'"]+/g,
    label: 'Web Link',
    action: 'Open Link Preview',
    scheme: (url) => url,
    color: '#B388FF',
  },
];

// ── Helpers ──────────────────────────────────────────────────

let entityCounter = 0;

function generateId(): string {
  return `entity-${++entityCounter}`;
}

/**
 * Merge adjacent word boxes into line-level text segments.
 * Words on the same approximate Y-band (±12px) are grouped together.
 */
function mergeWordsIntoLines(words: WordBox[]): { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } }[] {
  if (words.length === 0) return [];

  const sorted = [...words].sort((a, b) => {
    const aCenter = (a.bbox.y0 + a.bbox.y1) / 2;
    const bCenter = (b.bbox.y0 + b.bbox.y1) / 2;
    if (Math.abs(aCenter - bCenter) > 12) return aCenter - bCenter;
    return a.bbox.x0 - b.bbox.x0;
  });

  const lines: { text: string; words: WordBox[] }[] = [];
  let currentLine: WordBox[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prev = currentLine[currentLine.length - 1];
    const curr = sorted[i];
    const prevCenter = (prev.bbox.y0 + prev.bbox.y1) / 2;
    const currCenter = (curr.bbox.y0 + curr.bbox.y1) / 2;

    if (Math.abs(prevCenter - currCenter) <= 12) {
      currentLine.push(curr);
    } else {
      lines.push({
        text: currentLine.map((w) => w.text).join(' '),
        words: currentLine,
      });
      currentLine = [curr];
    }
  }
  lines.push({
    text: currentLine.map((w) => w.text).join(' '),
    words: currentLine,
  });

  return lines.map((line) => ({
    text: line.text,
    bbox: {
      x0: Math.min(...line.words.map((w) => w.bbox.x0)),
      y0: Math.min(...line.words.map((w) => w.bbox.y0)),
      x1: Math.max(...line.words.map((w) => w.bbox.x1)),
      y1: Math.max(...line.words.map((w) => w.bbox.y1)),
    },
  }));
}

/**
 * Find which word boxes contribute to a regex match within a line,
 * and compute the tightest bounding box around those words.
 */
function findMatchBBox(
  matchText: string,
  lineText: string,
  lineWords: WordBox[],
  lineBBox: { x0: number; y0: number; x1: number; y1: number }
): { x0: number; y0: number; x1: number; y1: number } {
  // Try to find the matching words within the line
  const matchLower = matchText.toLowerCase();

  for (const word of lineWords) {
    if (word.text.toLowerCase().includes(matchLower) || matchLower.includes(word.text.toLowerCase())) {
      return word.bbox;
    }
  }

  // For multi-word matches, find the span of words that contain the match
  const startIdx = lineText.toLowerCase().indexOf(matchLower);
  if (startIdx === -1) return lineBBox;

  let charCount = 0;
  const matchingWords: WordBox[] = [];

  for (const word of lineWords) {
    const wordEnd = charCount + word.text.length;
    const matchEnd = startIdx + matchText.length;

    if (wordEnd > startIdx && charCount < matchEnd) {
      matchingWords.push(word);
    }
    charCount = wordEnd + 1; // +1 for the space separator
  }

  if (matchingWords.length === 0) return lineBBox;

  return {
    x0: Math.min(...matchingWords.map((w) => w.bbox.x0)),
    y0: Math.min(...matchingWords.map((w) => w.bbox.y0)),
    x1: Math.max(...matchingWords.map((w) => w.bbox.x1)),
    y1: Math.max(...matchingWords.map((w) => w.bbox.y1)),
  };
}

// ── Main Router ──────────────────────────────────────────────

/**
 * Parse OCR word boxes through the intent routing pipeline.
 * Returns detected entities with action intents and bounding boxes.
 */
export function routeIntents(words: WordBox[]): DetectedEntity[] {
  entityCounter = 0;
  const entities: DetectedEntity[] = [];
  const seenTexts = new Set<string>();

  if (words.length === 0) return entities;

  const lines = mergeWordsIntoLines(words);

  for (const line of lines) {
    for (const pattern of PATTERNS) {
      // Reset regex lastIndex for global patterns
      pattern.regex.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = pattern.regex.exec(line.text)) !== null) {
        const matchedText = match[0];

        // Deduplicate: skip if we've already captured this exact text
        if (seenTexts.has(matchedText)) continue;
        seenTexts.add(matchedText);

        // Filter out UPI false positives (email-like patterns with common TLDs)
        if (pattern.type === 'upi') {
          const domain = matchedText.split('@')[1]?.toLowerCase();
          const emailTlds = ['gmail', 'yahoo', 'hotmail', 'outlook', 'proton', 'icloud', 'mail', 'email', 'protonmail'];
          if (emailTlds.some((tld) => domain?.startsWith(tld))) continue;
        }

        const bbox = findMatchBBox(matchedText, line.text, words, line.bbox);

        entities.push({
          id: generateId(),
          type: pattern.type,
          text: matchedText,
          label: pattern.label,
          action: pattern.action,
          scheme: pattern.scheme?.(matchedText),
          bbox,
          color: pattern.color,
        });
      }
    }
  }

  return entities;
}
