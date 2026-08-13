'use client';

// ─────────────────────────────────────────────────────────────
// Luminate — Client-Side WASM OCR Engine Hook
// Uses tesseract.js with data.words for direct bbox extraction
// ─────────────────────────────────────────────────────────────

import { useState, useRef, useCallback, useEffect } from 'react';
import { createWorker, type Worker } from 'tesseract.js';
import { type WordBox, type OcrResult, type OcrProgress } from '@/lib/types';

interface UseLocalOcrReturn {
  /** Trigger OCR recognition on an image source */
  recognize: (imageSource: string | File | HTMLCanvasElement) => Promise<OcrResult | null>;
  /** Whether the engine is currently processing */
  isProcessing: boolean;
  /** Real-time progress (0–1) and status label */
  progress: OcrProgress;
  /** Most recent OCR result */
  result: OcrResult | null;
  /** Reset state for a fresh scan */
  reset: () => void;
}

export function useLocalOcr(): UseLocalOcrReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<OcrProgress>({ status: 'idle', progress: 0 });
  const [result, setResult] = useState<OcrResult | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const isMountedRef = useRef(true);

  // ── Cleanup on unmount to prevent WASM memory leaks ──────
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (workerRef.current) {
        workerRef.current.terminate().catch(() => {});
        workerRef.current = null;
      }
    };
  }, []);

  // ── Initialize worker lazily ────────────────────────────
  const getWorker = useCallback(async (): Promise<Worker> => {
    if (workerRef.current) return workerRef.current;

    const worker = await createWorker('eng', undefined, {
      logger: (m: { status: string; progress: number }) => {
        if (isMountedRef.current) {
          setProgress({
            status: formatStatus(m.status),
            progress: Math.max(0, Math.min(1, m.progress)),
          });
        }
      },
    });

    workerRef.current = worker;
    return worker;
  }, []);

  // ── Main recognition function ───────────────────────────
  const recognize = useCallback(
    async (imageSource: string | File | HTMLCanvasElement): Promise<OcrResult | null> => {
      try {
        setIsProcessing(true);
        setProgress({ status: 'Initializing OCR engine…', progress: 0 });

        const worker = await getWorker();

        if (!isMountedRef.current) return null;

        setProgress({ status: 'Scanning image…', progress: 0.1 });

        // Request blocks output (disabled by default in v6) to get structural data
        // Hierarchy: Page.blocks[].paragraphs[].lines[].words[]
        const {
          data,
        } = await worker.recognize(imageSource, {}, { blocks: true });

        if (!isMountedRef.current) return null;

        // Flatten the nested hierarchy to extract all words with bounding boxes
        const words: WordBox[] = [];
        const text = data.text;

        if (data.blocks) {
          for (const block of data.blocks) {
            for (const paragraph of block.paragraphs) {
              for (const line of paragraph.lines) {
                for (const word of line.words) {
                  if (word.text.trim().length > 0 && word.confidence > 20) {
                    words.push({
                      text: word.text.trim(),
                      confidence: word.confidence,
                      bbox: {
                        x0: word.bbox.x0,
                        y0: word.bbox.y0,
                        x1: word.bbox.x1,
                        y1: word.bbox.y1,
                      },
                    });
                  }
                }
              }
            }
          }
        }

        const ocrResult: OcrResult = { rawText: text, words };
        setResult(ocrResult);
        setProgress({ status: 'Scan complete', progress: 1 });
        return ocrResult;
      } catch (err) {
        console.error('[Luminate OCR]', err);
        if (isMountedRef.current) {
          setProgress({ status: 'Error during scan', progress: 0 });
        }
        return null;
      } finally {
        if (isMountedRef.current) {
          setIsProcessing(false);
        }
      }
    },
    [getWorker]
  );

  // ── Reset for new scan ──────────────────────────────────
  const reset = useCallback(() => {
    setResult(null);
    setProgress({ status: 'idle', progress: 0 });
    setIsProcessing(false);
  }, []);

  return { recognize, isProcessing, progress, result, reset };
}

// ── Helpers ──────────────────────────────────────────────────

function formatStatus(raw: string): string {
  const map: Record<string, string> = {
    'loading tesseract core': 'Loading WASM core…',
    'initializing tesseract': 'Initializing engine…',
    'loading language traineddata': 'Loading language data…',
    'initializing api': 'Preparing API…',
    'recognizing text': 'Recognizing text…',
  };
  return map[raw.toLowerCase()] ?? raw;
}
