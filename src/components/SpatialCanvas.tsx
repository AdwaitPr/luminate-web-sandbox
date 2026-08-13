'use client';

// ─────────────────────────────────────────────────────────────
// Luminate — Interactive Drop-Zone & Spatial Canvas
// Drag-drop / paste image → render on canvas → overlay entities
// ─────────────────────────────────────────────────────────────

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  type DragEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImagePlus, Clipboard, Upload } from 'lucide-react';
import { type DetectedEntity } from '@/lib/types';

interface SpatialCanvasProps {
  onImageLoaded: (imageSource: string) => void;
  entities: DetectedEntity[];
  isProcessing: boolean;
  hoveredEntityId: string | null;
  onEntityHover: (id: string | null) => void;
}

export default function SpatialCanvas({
  onImageLoaded,
  entities,
  isProcessing,
  hoveredEntityId,
  onEntityHover,
}: SpatialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{
    naturalWidth: number;
    naturalHeight: number;
    displayWidth: number;
    displayHeight: number;
  } | null>(null);
  const [hasImage, setHasImage] = useState(false);

  // ── Scale factor for mapping image coords to canvas display ──
  const scaleFactor = imageDimensions
    ? imageDimensions.displayWidth / imageDimensions.naturalWidth
    : 1;

  // ── Process dropped/pasted file ────────────────────────────
  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return;

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const containerWidth = container.clientWidth;
        const aspectRatio = img.naturalHeight / img.naturalWidth;
        const displayWidth = containerWidth;
        const displayHeight = containerWidth * aspectRatio;

        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        }

        setImageDimensions({
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          displayWidth,
          displayHeight,
        });
        setHasImage(true);
        onImageLoaded(objectUrl);
      };

      img.src = objectUrl;
    },
    [onImageLoaded]
  );

  // ── Clipboard paste listener (Ctrl+V / Cmd+V) ─────────────
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) processFile(file);
          return;
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [processFile]);

  // ── Responsive resize observer ────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !imageDimensions) return;

    const { naturalWidth, naturalHeight } = imageDimensions;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;
        const aspectRatio = naturalHeight / naturalWidth;
        const displayWidth = containerWidth;
        const displayHeight = containerWidth * aspectRatio;

        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;

        setImageDimensions((prev) =>
          prev ? { ...prev, displayWidth, displayHeight } : prev
        );
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [imageDimensions]);

  // ── Drag-and-drop handlers ────────────────────────────────
  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  // ── File input fallback ───────────────────────────────────
  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Drop zone with canvas */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative w-full min-h-[360px] rounded-2xl overflow-hidden
          transition-all duration-300 ease-out
          ${
            isDragging
              ? 'border-2 border-[#00E676] bg-[#00E676]/5 shadow-[0_0_40px_rgba(0,230,118,0.15)]'
              : 'border border-white/[0.08] bg-white/[0.02]'
          }
          ${!hasImage ? 'flex items-center justify-center' : ''}
        `}
      >
        {/* Empty state — drop prompt */}
        <AnimatePresence>
          {!hasImage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center gap-5 p-8 text-center"
            >
              <div className="relative">
                <motion.div
                  className="w-20 h-20 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <ImagePlus className="w-9 h-9 text-[#00E676]/70" />
                </motion.div>
                <motion.div
                  className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#00E676]/20 border border-[#00E676]/40 flex items-center justify-center"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <Upload className="w-3 h-3 text-[#00E676]" />
                </motion.div>
              </div>

              <div className="space-y-2">
                <p className="text-white/80 text-lg font-medium">
                  Drop a screenshot here
                </p>
                <p className="text-white/40 text-sm max-w-xs">
                  or press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.1] text-white/60 text-xs font-mono">
                    Ctrl+V
                  </kbd>{' '}
                  to paste from clipboard
                </p>
              </div>

              <div className="flex items-center gap-3 mt-2">
                <div className="h-px w-12 bg-white/[0.08]" />
                <span className="text-white/25 text-xs uppercase tracking-wider">
                  or
                </span>
                <div className="h-px w-12 bg-white/[0.08]" />
              </div>

              <label className="cursor-pointer">
                <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.1] hover:bg-white/[0.1] hover:border-[#00E676]/30 transition-all duration-200 text-sm text-white/70 hover:text-white/90">
                  <Clipboard className="w-4 h-4" />
                  Browse files
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileInput}
                />
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Canvas element */}
        <canvas
          ref={canvasRef}
          className={`
            block max-w-full
            ${!hasImage ? 'hidden' : ''}
          `}
          style={{ height: 'auto' }}
        />

        {/* Entity overlay boxes */}
        {hasImage &&
          entities.map((entity) => (
            <motion.div
              key={entity.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: 1,
                scale: 1,
                boxShadow:
                  hoveredEntityId === entity.id
                    ? `0 0 20px ${entity.color}60, inset 0 0 20px ${entity.color}15`
                    : `0 0 10px ${entity.color}30`,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onMouseEnter={() => onEntityHover(entity.id)}
              onMouseLeave={() => onEntityHover(null)}
              className="absolute rounded-md pointer-events-auto cursor-pointer transition-all duration-200"
              style={{
                left: entity.bbox.x0 * scaleFactor,
                top: entity.bbox.y0 * scaleFactor,
                width: (entity.bbox.x1 - entity.bbox.x0) * scaleFactor,
                height: (entity.bbox.y1 - entity.bbox.y0) * scaleFactor,
                border: `2px solid ${entity.color}`,
                backgroundColor:
                  hoveredEntityId === entity.id
                    ? `${entity.color}15`
                    : 'transparent',
              }}
            >
              {/* Entity type badge */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap"
                style={{
                  backgroundColor: `${entity.color}20`,
                  color: entity.color,
                  border: `1px solid ${entity.color}40`,
                }}
              >
                {entity.label}
              </motion.div>
            </motion.div>
          ))}

        {/* Processing overlay */}
        <AnimatePresence>
          {isProcessing && hasImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center rounded-2xl"
            >
              <div className="flex flex-col items-center gap-3">
                <motion.div
                  className="w-10 h-10 rounded-full border-2 border-[#00E676]/30 border-t-[#00E676]"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
                <p className="text-white/70 text-sm font-medium">
                  Scanning on-device…
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
