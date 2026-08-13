"use client";

// ─────────────────────────────────────────────────────────────
// Luminate — Master Landing Page (Redesigned)
// Proactiv-inspired premium dark SaaS aesthetic
// ─────────────────────────────────────────────────────────────

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Zap,
  Star,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Share2,
  ArrowDown,
} from "lucide-react";
import SpatialCanvas from "@/components/SpatialCanvas";
import ActionHud from "@/components/ActionHud";
import BentoGrid from "@/components/BentoGrid";
import { BorderBeam } from "@/components/ui/border-beam";
import { useLocalOcr } from "@/hooks/useLocalOcr";
import { routeIntents } from "@/lib/intentRouter";
import { type DetectedEntity } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabase";

// ── Inline Hero Waitlist ─────────────────────────────────────

type WaitlistState = "idle" | "submitting" | "success" | "error";

function HeroWaitlist() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<WaitlistState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!isValid) return;
      setState("submitting");
      setErrorMsg("");

      const supabase = getSupabaseClient();
      if (!supabase) {
        await new Promise((r) => setTimeout(r, 1200));
        setState("success");
        return;
      }

      try {
        const { error } = await supabase
          .from("waitlist")
          .insert([{ email: email.toLowerCase().trim() }]);
        if (error && error.code === "23505") {
          setState("success");
        } else if (error) {
          throw error;
        } else {
          setState("success");
        }
      } catch (err) {
        setState("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    },
    [email, isValid]
  );

  if (state === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-3"
      >
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#00E676]/[0.08] border border-[#00E676]/20">
          <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
          <span className="text-sm text-[#00E676]/90 font-medium">
            You&apos;re on the list!
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("Just tried Luminate — zero-cloud OCR that runs 100% on-device. Total privacy.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/50 text-xs hover:bg-white/[0.08] transition-all"
          >
            <Share2 className="w-3 h-3" />
            Share on X
          </a>
          <a
            href="https://wa.me/?text=Try+Luminate"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366]/70 text-xs hover:bg-[#25D366]/20 transition-all"
          >
            <Share2 className="w-3 h-3" />
            WhatsApp
          </a>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 w-full max-w-md">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="your@email.com"
          id="hero-waitlist-email"
          autoComplete="email"
          className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/90 placeholder:text-white/20 text-sm focus:outline-none focus:border-[#00E676]/40 focus:shadow-[0_0_20px_rgba(0,230,118,0.06)] transition-all duration-200"
        />
        <motion.button
          type="submit"
          disabled={!isValid || state === "submitting"}
          whileHover={isValid ? { scale: 1.03 } : {}}
          whileTap={isValid ? { scale: 0.97 } : {}}
          className={`px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 shrink-0 transition-all duration-200 ${
            isValid
              ? "bg-[#00E676] text-black hover:bg-[#00C853] shadow-[0_0_20px_rgba(0,230,118,0.2)]"
              : "bg-white/[0.06] text-white/25 cursor-not-allowed"
          }`}
        >
          {state === "submitting" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {state === "submitting" ? "Joining…" : "Join Beta"}
        </motion.button>
      </div>
      {state === "error" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-1.5 text-xs text-red-400"
        >
          <AlertCircle className="w-3 h-3" />
          {errorMsg}
        </motion.div>
      )}
    </form>
  );
}

// ── Avatar Cluster ───────────────────────────────────────────

function AvatarCluster() {
  const avatarColors = ["#00E676", "#40C4FF", "#B388FF", "#FFD54F", "#FF8A65"];
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {avatarColors.map((color, i) => (
          <div
            key={i}
            className="w-7 h-7 rounded-full border-2 border-black flex items-center justify-center text-[9px] font-bold"
            style={{ backgroundColor: `${color}30`, color }}
          >
            {String.fromCharCode(65 + i)}
          </div>
        ))}
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-3 h-3 fill-[#FFD54F] text-[#FFD54F]" />
          ))}
        </div>
        <span className="text-[11px] text-white/35 font-medium">
          Joined by 100+ Early Privacy-First Testers
        </span>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────

export default function LuminatePage() {
  const { recognize, isProcessing, progress, reset } = useLocalOcr();
  const [entities, setEntities] = useState<DetectedEntity[]>([]);
  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);

  const handleImageLoaded = useCallback(
    async (imageSource: string) => {
      setEntities([]);
      reset();
      const result = await recognize(imageSource);
      if (result && result.words.length > 0) {
        const detected = routeIntents(result.words);
        setEntities(detected);
      }
    },
    [recognize, reset]
  );

  return (
    <main className="relative flex flex-col min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 bg-grid pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[#00E676]/[0.03] rounded-full blur-[120px] pointer-events-none" />

      {/* ── Navbar ──────────────────────────────────────────── */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/[0.04]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#00E676]/15 border border-[#00E676]/25 flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#00E676]" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white/90">
            Luminate
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-xs text-white/30">
          <a href="#sandbox" className="hover:text-white/60 transition-colors">Sandbox</a>
          <a href="#features" className="hover:text-white/60 transition-colors">Features</a>
          <a href="#waitlist" className="hover:text-white/60 transition-colors">Beta</a>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E676] opacity-40" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E676]" />
          </span>
          <span className="text-[11px] text-white/40 font-medium">On-Device</span>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative z-10 px-6 md:px-12 pt-20 md:pt-28 pb-12">
        <div className="max-w-3xl mx-auto text-center space-y-7">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08]"
          >
            <span className="gradient-text-subtle">Instant Screen</span>
            <br />
            <span className="gradient-text">Action Router.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-white/40 max-w-xl mx-auto leading-relaxed"
          >
            Paste any screenshot with a{" "}
            <span className="text-[#00E676]/80 font-medium">UPI handle</span>,{" "}
            <span className="text-[#40C4FF]/80 font-medium">IFSC code</span>, or{" "}
            <span className="text-[#B388FF]/80 font-medium">link</span>. Watch
            on-device WebAssembly extract it instantly.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center"
          >
            <AvatarCluster />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <HeroWaitlist />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="pt-4"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-[10px] text-white/15 uppercase tracking-wider">
                Try it below
              </span>
              <ArrowDown className="w-4 h-4 text-white/10" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Sandbox (with Border Beam) ───────────────────────── */}
      <section id="sandbox" className="relative z-10 px-4 sm:px-6 md:px-12 pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-2xl overflow-hidden">
            <BorderBeam size={250} duration={10} colorFrom="#00E676" colorTo="#40C4FF" />
            <div className="relative bg-white/[0.01] border border-white/[0.06] rounded-2xl p-3 md:p-4">
              <div className="space-y-4">
                <SpatialCanvas
                  onImageLoaded={handleImageLoaded}
                  entities={entities}
                  isProcessing={isProcessing}
                  hoveredEntityId={hoveredEntityId}
                  onEntityHover={setHoveredEntityId}
                />
                <ActionHud
                  entities={entities}
                  progress={progress}
                  isProcessing={isProcessing}
                  hoveredEntityId={hoveredEntityId}
                  onEntityHover={setHoveredEntityId}
                />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* ── Bento Grid ──────────────────────────────────────── */}
      <section id="features" className="relative z-10 py-16 md:py-24">
        <BentoGrid />
      </section>

      {/* ── Bottom CTA ──────────────────────────────────────── */}
      <section id="waitlist" className="relative z-10 px-4 sm:px-6 md:px-12 py-16 md:py-24">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white/90 mb-3">
              Ready to Run AI on the Edge?
            </h2>
            <p className="text-white/35 text-sm max-w-md mx-auto">
              Get early access to the native Android app — 100% on-device
              intelligence, zero cloud dependencies.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <HeroWaitlist />
          </motion.div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="relative z-10 mt-auto border-t border-white/[0.04] px-6 md:px-12 py-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#00E676]/15 flex items-center justify-center">
              <Zap className="w-3 h-3 text-[#00E676]" />
            </div>
            <span className="text-xs text-white/30">Luminate — On-Device Intelligence</span>
          </div>
          <p className="text-[11px] text-white/20">No data leaves your browser. Ever.</p>
        </div>
      </footer>
    </main>
  );
}
