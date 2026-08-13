'use client';

// ─────────────────────────────────────────────────────────────
// Luminate — Supabase Beta Waitlist Form
// Email capture for Android Closed Beta
// ─────────────────────────────────────────────────────────────

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Share2,
} from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export default function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValidEmail) return;

      setState('submitting');
      setErrorMsg('');

      const supabase = getSupabaseClient();

      if (!supabase) {
        // Graceful fallback when Supabase is not configured
        await new Promise((r) => setTimeout(r, 1500));
        setState('success');
        return;
      }

      try {
        const { error } = await supabase
          .from('waitlist')
          .insert([{ email: email.toLowerCase().trim() }]);

        if (error) {
          if (error.code === '23505') {
            // Duplicate email — treat as success
            setState('success');
          } else {
            throw error;
          }
        } else {
          setState('success');
        }
      } catch (err) {
        setState('error');
        setErrorMsg(
          err instanceof Error ? err.message : 'Something went wrong. Please try again.'
        );
      }
    },
    [email, isValidEmail]
  );

  const shareText = encodeURIComponent(
    'Just tried Luminate — a zero-cloud screen intelligence app that runs OCR entirely on-device via WebAssembly. No uploads, full privacy. Try the sandbox:'
  );
  const shareUrl = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.href : 'https://luminate.app'
  );

  return (
    <div className="w-full max-w-lg mx-auto">
      <AnimatePresence mode="wait">
        {state !== 'success' ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Header */}
            <div className="text-center mb-6 space-y-2">
              <h3 className="text-white/90 text-lg font-semibold">
                Get Invited to the Native Android Closed Beta
              </h3>
              <p className="text-white/40 text-sm">
                Google Play Store 20-Tester Group — Early access to the
                full on-device experience
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (state === 'error') setState('idle');
                    }}
                    placeholder="your@email.com"
                    className="
                      w-full px-4 py-3 rounded-xl
                      bg-white/[0.04] border border-white/[0.08]
                      text-white/90 placeholder:text-white/25
                      text-sm font-medium
                      focus:outline-none focus:border-[#00E676]/40 focus:bg-white/[0.06]
                      focus:shadow-[0_0_20px_rgba(0,230,118,0.08)]
                      transition-all duration-200
                    "
                    autoComplete="email"
                    id="waitlist-email"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={!isValidEmail || state === 'submitting'}
                  whileHover={isValidEmail ? { scale: 1.03 } : {}}
                  whileTap={isValidEmail ? { scale: 0.97 } : {}}
                  className={`
                    px-5 py-3 rounded-xl font-semibold text-sm
                    flex items-center gap-2 shrink-0
                    transition-all duration-200
                    ${
                      isValidEmail
                        ? 'bg-[#00E676] text-black hover:bg-[#00C853] shadow-[0_0_20px_rgba(0,230,118,0.2)]'
                        : 'bg-white/[0.06] text-white/25 cursor-not-allowed'
                    }
                  `}
                >
                  {state === 'submitting' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {state === 'submitting' ? 'Joining…' : 'Join Beta'}
                </motion.button>
              </div>

              {/* Error state */}
              <AnimatePresence>
                {state === 'error' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span className="text-xs text-red-300">{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>

            <p className="text-center text-white/20 text-[11px] mt-3">
              No spam, ever. Unsubscribe anytime.
            </p>
          </motion.div>
        ) : (
          /* ── Success State ──────────────────────────────── */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="text-center space-y-5"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 15,
                delay: 0.1,
              }}
              className="w-16 h-16 rounded-2xl bg-[#00E676]/10 border border-[#00E676]/20 flex items-center justify-center mx-auto"
            >
              <CheckCircle2 className="w-8 h-8 text-[#00E676]" />
            </motion.div>

            <div className="space-y-1.5">
              <h3 className="text-white/90 text-lg font-semibold">
                You&apos;re on the list!
              </h3>
              <p className="text-white/40 text-sm">
                We&apos;ll send your closed beta invite soon. Spread the word:
              </p>
            </div>

            {/* Share buttons */}
            <div className="flex items-center justify-center gap-3">
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm hover:bg-white/[0.08] hover:text-white/80 transition-all duration-200"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share on X
              </a>
              <a
                href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366]/80 text-sm hover:bg-[#25D366]/20 hover:text-[#25D366] transition-all duration-200"
              >
                <Share2 className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
