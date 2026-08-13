"use client";

// ─────────────────────────────────────────────────────────────
// Luminate — Bento Grid Feature Section
// 4-card asymmetric layout mirroring the Proactiv reference
// Card A: Animated Beam intent routing
// Card B: WASM vs Cloud latency chart
// Card C: On-device privacy toggle
// Card D: Zero battery footprint metric
// ─────────────────────────────────────────────────────────────

import { forwardRef, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  MessageCircle,
  CalendarDays,
  Globe,
  Landmark,
  Camera,
  Shield,
  WifiOff,
  Cpu,
  Zap,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedBeam } from "@/components/ui/animated-beam";

// ── Shared Node Component ────────────────────────────────────

const BeamNode = forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode; label?: string }
>(({ className, children, label }, ref) => (
  <div className="flex flex-col items-center gap-1.5">
    <div
      ref={ref}
      className={cn(
        "z-10 flex size-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] shadow-lg",
        className
      )}
    >
      {children}
    </div>
    {label && (
      <span className="text-[9px] text-white/30 font-medium text-center leading-tight max-w-[60px]">
        {label}
      </span>
    )}
  </div>
));
BeamNode.displayName = "BeamNode";

// ── Card A: Instant Intent Routing ───────────────────────────

function CardA() {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const upiRef = useRef<HTMLDivElement>(null);
  const whatsappRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const browserRef = useRef<HTMLDivElement>(null);
  const ifscRef = useRef<HTMLDivElement>(null);

  return (
    <div className="col-span-1 md:col-span-2 row-span-1 group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 hover:border-white/[0.12] transition-colors duration-300">
      <div className="mb-4">
        <h3 className="text-white/90 text-base font-semibold mb-1">
          Instant Intent Routing
        </h3>
        <p className="text-white/35 text-xs leading-relaxed">
          Screen capture connects to 5 action destinations via pattern
          recognition
        </p>
      </div>

      <div
        ref={containerRef}
        className="relative flex items-center justify-between h-[180px] w-full"
      >
        {/* Left column: Source */}
        <div className="flex flex-col items-center justify-center">
          <BeamNode ref={centerRef} className="size-14 border-[#00E676]/30 bg-[#00E676]/[0.08]">
            <Camera className="w-6 h-6 text-[#00E676]" />
          </BeamNode>
          <span className="text-[10px] text-[#00E676]/70 font-semibold mt-1.5">
            Screen Capture
          </span>
        </div>

        {/* Right column: Destinations */}
        <div className="flex flex-col items-end gap-3">
          <BeamNode ref={upiRef} label="UPI / GPay">
            <Wallet className="w-4 h-4 text-[#00E676]/80" />
          </BeamNode>
          <BeamNode ref={whatsappRef} label="WhatsApp">
            <MessageCircle className="w-4 h-4 text-[#25D366]/80" />
          </BeamNode>
          <BeamNode ref={calendarRef} label="Calendar">
            <CalendarDays className="w-4 h-4 text-[#40C4FF]/80" />
          </BeamNode>
          <BeamNode ref={browserRef} label="Browser">
            <Globe className="w-4 h-4 text-[#B388FF]/80" />
          </BeamNode>
          <BeamNode ref={ifscRef} label="IFSC Copy">
            <Landmark className="w-4 h-4 text-[#FFD54F]/80" />
          </BeamNode>
        </div>

        {/* Animated Beams */}
        <AnimatedBeam containerRef={containerRef} fromRef={centerRef} toRef={upiRef} curvature={-40} duration={3} />
        <AnimatedBeam containerRef={containerRef} fromRef={centerRef} toRef={whatsappRef} curvature={-20} duration={3} delay={0.3} gradientStartColor="#25D366" />
        <AnimatedBeam containerRef={containerRef} fromRef={centerRef} toRef={calendarRef} curvature={0} duration={3} delay={0.6} gradientStartColor="#40C4FF" />
        <AnimatedBeam containerRef={containerRef} fromRef={centerRef} toRef={browserRef} curvature={20} duration={3} delay={0.9} gradientStartColor="#B388FF" />
        <AnimatedBeam containerRef={containerRef} fromRef={centerRef} toRef={ifscRef} curvature={40} duration={3} delay={1.2} gradientStartColor="#FFD54F" />
      </div>
    </div>
  );
}

// ── Card B: 0ms Cloud Latency (WASM vs Cloud chart) ─────────

function CardB() {
  const bars = [
    { label: "WASM", value: 85, time: "<80ms", color: "#00E676" },
    { label: "Cloud", value: 25, time: "~1200ms", color: "#FF5252" },
  ];

  return (
    <div className="col-span-1 row-span-2 group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 hover:border-white/[0.12] transition-colors duration-300 flex flex-col">
      <div className="mb-4">
        <h3 className="text-white/90 text-base font-semibold mb-1">
          0ms Cloud Latency
        </h3>
        <p className="text-white/35 text-xs leading-relaxed">
          Local WASM processing vs traditional cloud API round-trip
        </p>
      </div>

      {/* Performance Chart */}
      <div className="flex-1 flex flex-col justify-center gap-8">
        {bars.map((bar) => (
          <div key={bar.label} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/50 font-medium">
                {bar.label}
              </span>
              <span
                className="text-xs font-mono font-bold"
                style={{ color: bar.color }}
              >
                {bar.time}
              </span>
            </div>
            <div className="relative w-full h-3 rounded-full bg-white/[0.04] overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ backgroundColor: bar.color }}
                initial={{ width: 0 }}
                whileInView={{ width: `${bar.value}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              />
            </div>
          </div>
        ))}

        {/* Speed comparison wave visualization */}
        <div className="relative h-20 w-full overflow-hidden rounded-xl bg-white/[0.02] border border-white/[0.04]">
          <svg
            viewBox="0 0 400 80"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
          >
            {/* WASM wave — fast, tight */}
            <motion.path
              d="M0,40 Q25,10 50,40 T100,40 T150,40 T200,40 T250,40 T300,40 T350,40 T400,40"
              fill="none"
              stroke="#00E676"
              strokeWidth="2"
              strokeOpacity="0.5"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2, ease: "easeOut" }}
            />
            {/* Cloud wave — slow, wide */}
            <motion.path
              d="M0,40 Q50,65 100,40 T200,40 T300,40 T400,40"
              fill="none"
              stroke="#FF5252"
              strokeWidth="2"
              strokeOpacity="0.3"
              strokeDasharray="4 4"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2.5, ease: "easeOut", delay: 0.5 }}
            />
          </svg>
          <div className="absolute bottom-2 right-3 flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="w-2 h-0.5 rounded-full bg-[#00E676]" />
              <span className="text-[9px] text-white/30">WASM</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-0.5 rounded-full bg-[#FF5252] opacity-50" />
              <span className="text-[9px] text-white/30">Cloud</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Card C: 100% On-Device Privacy ───────────────────────────

function CardC() {
  const [isOffline, setIsOffline] = useState(true);

  return (
    <div className="col-span-1 row-span-1 group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 hover:border-white/[0.12] transition-colors duration-300">
      <div className="mb-4">
        <h3 className="text-white/90 text-base font-semibold mb-1">
          100% On-Device Privacy
        </h3>
        <p className="text-white/35 text-xs leading-relaxed">
          Turn off your Wi-Fi and paste an image — it still works.
        </p>
      </div>

      <div className="flex items-center justify-between">
        {/* Toggle */}
        <button
          onClick={() => setIsOffline(!isOffline)}
          className="flex items-center gap-3 group/toggle"
        >
          <div
            className={cn(
              "relative w-12 h-6 rounded-full transition-colors duration-300 border",
              isOffline
                ? "bg-[#00E676]/20 border-[#00E676]/40"
                : "bg-white/[0.06] border-white/[0.1]"
            )}
          >
            <motion.div
              className={cn(
                "absolute top-0.5 w-5 h-5 rounded-full shadow-md",
                isOffline ? "bg-[#00E676]" : "bg-white/40"
              )}
              animate={{ left: isOffline ? "24px" : "2px" }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <WifiOff
              className={cn(
                "w-4 h-4 transition-colors",
                isOffline ? "text-[#00E676]" : "text-white/30"
              )}
            />
            <span
              className={cn(
                "text-xs font-medium transition-colors",
                isOffline ? "text-[#00E676]/80" : "text-white/40"
              )}
            >
              {isOffline ? "Offline Mode Active" : "Online"}
            </span>
          </div>
        </button>

        {/* Shield indicator */}
        <motion.div
          animate={{
            boxShadow: isOffline
              ? [
                  "0 0 0px rgba(0,230,118,0)",
                  "0 0 20px rgba(0,230,118,0.3)",
                  "0 0 0px rgba(0,230,118,0)",
                ]
              : "0 0 0px rgba(0,230,118,0)",
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center border transition-colors duration-300",
            isOffline
              ? "bg-[#00E676]/[0.08] border-[#00E676]/30"
              : "bg-white/[0.03] border-white/[0.06]"
          )}
        >
          <Shield
            className={cn(
              "w-5 h-5 transition-colors",
              isOffline ? "text-[#00E676]" : "text-white/30"
            )}
          />
        </motion.div>
      </div>

      {/* Status badges */}
      <div className="mt-4 flex items-center gap-2">
        {[
          { label: "0 bytes sent", active: isOffline },
          { label: "No servers", active: isOffline },
        ].map((badge) => (
          <div
            key={badge.label}
            className={cn(
              "px-2.5 py-1 rounded-md text-[10px] font-medium border transition-all duration-300",
              badge.active
                ? "bg-[#00E676]/[0.08] border-[#00E676]/20 text-[#00E676]/80"
                : "bg-white/[0.02] border-white/[0.04] text-white/20"
            )}
          >
            <Check className="w-2.5 h-2.5 inline mr-1" />
            {badge.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Card D: Zero Battery Footprint ───────────────────────────

function CardD() {
  return (
    <div className="col-span-1 row-span-1 group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 hover:border-white/[0.12] transition-colors duration-300">
      <div className="mb-4">
        <h3 className="text-white/90 text-base font-semibold mb-1">
          Zero Battery Footprint
        </h3>
        <p className="text-white/35 text-xs leading-relaxed">
          Event-driven processing — no background drain
        </p>
      </div>

      <div className="flex items-center justify-between">
        {/* CPU Idle Badge */}
        <div className="flex items-center gap-3">
          <motion.div
            className="relative w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
          >
            <Cpu className="w-6 h-6 text-white/20 absolute" />
            <motion.div
              className="absolute inset-0 rounded-2xl"
              animate={{
                boxShadow: [
                  "inset 0 0 0px rgba(0,230,118,0)",
                  "inset 0 0 15px rgba(0,230,118,0.1)",
                  "inset 0 0 0px rgba(0,230,118,0)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </motion.div>

          <div>
            <div className="text-2xl font-bold font-mono text-[#00E676]">
              0%
            </div>
            <div className="text-[10px] text-white/30 font-medium">
              Idle CPU Usage
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex flex-col gap-2">
          {[
            { icon: Zap, label: "On-demand only", value: "Event" },
            { icon: Cpu, label: "WASM threads", value: "1" },
          ].map((metric) => (
            <div
              key={metric.label}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04]"
            >
              <metric.icon className="w-3 h-3 text-white/25" />
              <div>
                <div className="text-[10px] text-white/50 font-medium">
                  {metric.value}
                </div>
                <div className="text-[8px] text-white/20">{metric.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main Export ──────────────────────────────────────────────

export default function BentoGrid() {
  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        <span className="text-[11px] text-white/25 uppercase tracking-widest font-medium">
          Why Luminate
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      </div>

      {/* Grid: 3 columns, 2 rows */}
      <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-auto gap-3">
        <CardA />
        <CardB />
        <CardC />
        <CardD />
      </div>
    </section>
  );
}
