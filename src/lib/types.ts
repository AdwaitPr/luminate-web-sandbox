// ─────────────────────────────────────────────────────────────
// Luminate — Shared Type Definitions
// ─────────────────────────────────────────────────────────────

/** Bounding box in original image pixel coordinates */
export interface BBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** A single word extracted by the OCR engine */
export interface WordBox {
  text: string;
  confidence: number;
  bbox: BBox;
}

/** Entity types recognized by the intent router */
export type EntityType = 'upi' | 'ifsc' | 'phone' | 'url' | 'text';

/** A detected entity with its action intent */
export interface DetectedEntity {
  id: string;
  type: EntityType;
  text: string;
  label: string;
  action: string;
  scheme?: string;
  bbox: BBox;
  color: string;
}

/** Real-time OCR progress state */
export interface OcrProgress {
  status: string;
  progress: number;
}

/** Full OCR result returned by the useLocalOcr hook */
export interface OcrResult {
  rawText: string;
  words: WordBox[];
}
