'use client';

// ─────────────────────────────────────────────────────────────
// Luminate — Glassmorphic Action HUD Card
// Bottom-anchored floating card with privacy badge & chips
// ─────────────────────────────────────────────────────────────

import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  Landmark,
  Phone,
  ExternalLink,
  Copy,
  CheckCircle2,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { type DetectedEntity, type OcrProgress } from '@/lib/types';
import { useState, useCallback } from 'react';

interface ActionHudProps {
  entities: DetectedEntity[];
  progress: OcrProgress;
  isProcessing: boolean;
  hoveredEntityId: string | null;
  onEntityHover: (id: string | null) => void;
}

const ENTITY_ICONS: Record<string, React.ElementType> = {
  upi: Wallet,
  ifsc: Landmark,
  phone: Phone,
  url: ExternalLink,
  text: Copy,
};

export default function ActionHud({
  entities,
  progress,
  isProcessing,
  hoveredEntityId,
  onEntityHover,
}: ActionHudProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // ── Handle chip click → execute intent ────────────────────
  const handleChipClick = useCallback(
    async (entity: DetectedEntity) => {
      if (entity.scheme) {
        // For URLs and WhatsApp links, open in new tab
        if (
          entity.scheme.startsWith('http') ||
          entity.scheme.startsWith('https')
        ) {
          window.open(entity.scheme, '_blank', 'noopener,noreferrer');
        } else {
          // For UPI deep links, attempt navigation
          window.location.href = entity.scheme;
        }
      }

      // Always copy text to clipboard
      try {
        await navigator.clipboard.writeText(entity.text);
        setCopiedId(entity.id);
        setTimeout(() => setCopiedId(null), 2000);
      } catch {
        // Clipboard API may fail in insecure contexts
      }
    },
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      className="w-full bg-neutral-900/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 shadow-2xl"
    >
      {/* ── Privacy Status Badge ──────────────────────────── */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className="absolute w-2.5 h-2.5 rounded-full bg-[#00E676] animate-ping opacity-40" />
            <span className="relative w-2.5 h-2.5 rounded-full bg-[#00E676]" />
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00E676]/80" />
            <span className="text-xs text-white/60 font-medium">
              100% On-Device WebAssembly Active
            </span>
          </div>
        </div>

        <div className="group relative">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] cursor-help">
            <WifiOff className="w-3 h-3 text-white/40" />
            <span className="text-[10px] text-white/40 uppercase tracking-wider font-medium">
              Offline-Ready
            </span>
          </div>
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-2 px-3 py-2 rounded-lg bg-neutral-800 border border-white/[0.1] text-xs text-white/70 w-56 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 shadow-xl">
            Disconnect your Wi-Fi/Internet and test it—your images never
            touch a server.
          </div>
        </div>
      </div>

      {/* ── Progress Bar ─────────────────────────────────── */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-white/50">{progress.status}</span>
              <span className="text-xs text-[#00E676]/80 font-mono">
                {Math.round(progress.progress * 100)}%
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#00E676] to-[#69F0AE]"
                initial={{ width: 0 }}
                animate={{ width: `${progress.progress * 100}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Action Chips ─────────────────────────────────── */}
      {entities.length > 0 ? (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-white/40 uppercase tracking-wider font-medium">
              Detected Actions
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-[#00E676]/10 text-[#00E676] text-[10px] font-bold">
              {entities.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <AnimatePresence mode="popLayout">
              {entities.map((entity, idx) => {
                const Icon = ENTITY_ICONS[entity.type] || Copy;
                const isHovered = hoveredEntityId === entity.id;
                const isCopied = copiedId === entity.id;

                return (
                  <motion.button
                    key={entity.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={{
                      opacity: 1,
                      scale: isHovered ? 1.04 : 1,
                      y: 0,
                    }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 25,
                      delay: idx * 0.05,
                    }}
                    onMouseEnter={() => onEntityHover(entity.id)}
                    onMouseLeave={() => onEntityHover(null)}
                    onClick={() => handleChipClick(entity)}
                    className={`
                      group/chip flex items-center gap-2 px-3.5 py-2 rounded-xl
                      border transition-all duration-200 cursor-pointer
                      ${
                        isHovered
                          ? 'bg-white/[0.08] border-white/[0.15] shadow-lg'
                          : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]'
                      }
                    `}
                    style={{
                      borderColor: isHovered ? `${entity.color}40` : undefined,
                      boxShadow: isHovered
                        ? `0 0 20px ${entity.color}15`
                        : undefined,
                    }}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${entity.color}15` }}
                    >
                      <Icon
                        className="w-3.5 h-3.5"
                        style={{ color: entity.color }}
                      />
                    </div>

                    <div className="flex flex-col items-start min-w-0">
                      <span
                        className="text-xs font-semibold truncate max-w-[180px]"
                        style={{ color: entity.color }}
                      >
                        {entity.text}
                      </span>
                      <span className="text-[10px] text-white/40 truncate max-w-[180px]">
                        {entity.action}
                      </span>
                    </div>

                    {isCopied ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00E676] shrink-0 ml-1" />
                    ) : (
                      <Copy className="w-3 h-3 text-white/20 group-hover/chip:text-white/40 shrink-0 ml-1 transition-colors" />
                    )}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* ── Empty State ─────────────────────────────────── */
        <div className="text-center py-3">
          {!isProcessing && progress.status === 'idle' && (
            <p className="text-white/30 text-sm">
              Drop or paste a screenshot above to begin scanning
            </p>
          )}
          {!isProcessing && progress.status === 'Scan complete' && (
            <p className="text-white/40 text-sm">
              No actionable entities detected in this image. Try a screenshot
              with UPI IDs, phone numbers, or links.
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
