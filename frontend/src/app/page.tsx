"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Scale, FileText, MessageSquare, Shield, Zap, ArrowRight, Sparkles,
  BookOpen, GitCompare, Upload, ChevronRight, Building2, MapPin,
  Clock, BarChart3, CheckCircle2, Users, Award,
} from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget";

/* ================================================================
   U.P. DISTRICT DATA — lat/lng approximate centroids for tooltip
   ================================================================ */
const UP_DISTRICTS: {
  name: string;
  x: number; y: number; // percent position on the SVG map
  court?: string;
  highlight?: boolean;
  cases?: number;
  serviceRules?: number;
}[] = [
  { name: "Lucknow", x: 48, y: 42, court: "Lucknow Bench, Allahabad HC", highlight: true, cases: 2341, serviceRules: 96 },
  { name: "Allahabad (Prayagraj)", x: 60, y: 58, court: "Allahabad High Court (Principal Seat)", highlight: true, cases: 3814, serviceRules: 124 },
  { name: "Varanasi", x: 70, y: 60, court: "District Court Varanasi", cases: 812 },
  { name: "Agra", x: 25, y: 42, court: "District Court Agra", cases: 654 },
  { name: "Kanpur", x: 44, y: 50, court: "District Court Kanpur Nagar", cases: 921 },
  { name: "Meerut", x: 28, y: 18, court: "District Court Meerut", cases: 567 },
  { name: "Gorakhpur", x: 73, y: 38, court: "District Court Gorakhpur", cases: 445 },
  { name: "Bareilly", x: 35, y: 24, court: "District Court Bareilly", cases: 398 },
  { name: "Ghaziabad", x: 24, y: 22, court: "District Court Ghaziabad", cases: 723 },
  { name: "Noida (G.B. Nagar)", x: 22, y: 26, cases: 312 },
  { name: "Jhansi", x: 28, y: 62, court: "District Court Jhansi", cases: 287 },
  { name: "Moradabad", x: 33, y: 20, cases: 234 },
  { name: "Aligarh", x: 28, y: 34, cases: 345 },
  { name: "Mathura", x: 23, y: 38, cases: 198 },
  { name: "Saharanpur", x: 30, y: 10, cases: 267 },
  { name: "Faizabad (Ayodhya)", x: 62, y: 42, court: "District Court Ayodhya", cases: 423 },
  { name: "Sultanpur", x: 58, y: 48, cases: 189 },
  { name: "Mirzapur", x: 66, y: 64, cases: 156 },
  { name: "Azamgarh", x: 72, y: 50, cases: 234 },
  { name: "Basti", x: 68, y: 35, cases: 167 },
  { name: "Ballia", x: 78, y: 52, cases: 145 },
  { name: "Etawah", x: 35, y: 50, cases: 123 },
  { name: "Unnao", x: 46, y: 48, cases: 201 },
  { name: "Sitapur", x: 48, y: 34, cases: 178 },
  { name: "Hardoi", x: 42, y: 36, cases: 156 },
  { name: "Banda", x: 42, y: 62, cases: 98 },
  { name: "Hamirpur", x: 36, y: 58, cases: 87 },
  { name: "Deoria", x: 76, y: 42, cases: 134 },
  { name: "Pratapgarh", x: 56, y: 54, cases: 212 },
  { name: "Rae Bareli", x: 50, y: 50, cases: 245 },
  { name: "Lakhimpur Kheri", x: 46, y: 26, cases: 189 },
  { name: "Shahjahanpur", x: 38, y: 28, cases: 178 },
  { name: "Mainpuri", x: 32, y: 44, cases: 112 },
  { name: "Firozabad", x: 28, y: 48, cases: 145 },
  { name: "Gonda", x: 62, y: 36, cases: 156 },
  { name: "Bahraich", x: 54, y: 28, cases: 134 },
];

/* ================================================================
   UTTAR PRADESH SVG MAP (simplified outline)
   ================================================================ */
function UPMapSVG() {
  return (
    <path
      d="M 180 22 L 210 18 L 240 14 L 268 22 L 290 40 L 302 55
         L 316 48 L 340 52 L 365 60 L 380 55 L 400 48
         L 420 55 L 445 62 L 460 78 L 478 85 L 490 100
         L 498 118 L 505 140 L 498 160 L 488 175 L 475 185
         L 458 195 L 440 210 L 420 218 L 400 225 L 380 230
         L 360 240 L 340 245 L 320 250 L 300 248 L 280 242
         L 260 235 L 240 230 L 220 240 L 200 245 L 180 248
         L 165 242 L 150 232 L 138 218 L 128 200 L 120 182
         L 115 162 L 112 145 L 115 128 L 122 110 L 130 95
         L 140 82 L 152 65 L 162 48 L 170 35 Z"
      fill="url(#mapGradient)"
      stroke="rgba(217, 157, 56, 0.5)"
      strokeWidth="2"
      className="drop-shadow-2xl"
    />
  );
}

/* ================================================================
   ANIMATED COUNTER
   ================================================================ */
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = target;
    const duration = 2000;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ================================================================
   SECTION WRAPPER WITH SCROLL ANIMATION
   ================================================================ */
function AnimatedSection({ children, className = "", delay = 0, id }: {
  children: React.ReactNode; className?: string; delay?: number; id?: string;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  return (
    <motion.section
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: 60 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ================================================================
   MAIN LANDING PAGE
   ================================================================ */
export default function LandingPage() {
  const [hoveredDistrict, setHoveredDistrict] = useState<typeof UP_DISTRICTS[0] | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  // Floating particle positions
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; delay: number }>>([]);
  useEffect(() => {
    setParticles(
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 1,
        delay: Math.random() * 5,
      }))
    );
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-x-hidden">
      {/* ── Floating Particles Background ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-amber-500/20"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 4 + Math.random() * 3,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* ── Navigation ── */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#0a0a0f]/70 backdrop-blur-2xl"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <motion.div
              className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-amber-500/20"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Scale className="h-4.5 w-4.5 text-white" />
            </motion.div>
            <span className="text-xl font-bold tracking-tight">
              Lex<span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">Draft</span> AI
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
            {["Features", "Map", "Workflow", "Metrics"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-amber-400 transition-colors duration-300 cursor-pointer">
                {item}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/5">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-semibold border-0 shadow-lg shadow-amber-500/25"
                >
                  Get Started
                </Button>
              </motion.div>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ════════════════════════════════════════════════════════
          HERO — Interactive U.P. Map
         ════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden" id="map">
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-amber-500/8 via-orange-500/3 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-0 w-[400px] h-[400px] bg-gradient-radial from-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <motion.div
          ref={heroRef}
          style={{ y: heroY, opacity: heroOpacity }}
          className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10"
        >
          {/* Left — Text (5 cols) */}
          <div className="space-y-8 lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium mb-6">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
                  <Sparkles className="h-3.5 w-3.5" />
                </motion.div>
                Jurisdictional AI for Uttar Pradesh
              </div>

              <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-[1.08]">
                <span className="text-white/90">LexDraft AI:</span>
                <br />
                <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-red-500 bg-clip-text text-transparent">
                  Jurisdictional Precision
                </span>
                <br />
                <span className="text-white/70 text-4xl">for Uttar Pradesh.</span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg text-white/50 leading-relaxed max-w-lg"
            >
              Purpose-built for every district, court, and service rule.
              Drag across the map to explore localized legal intelligence.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex gap-4"
            >
              <Link href="/register">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-semibold border-0 shadow-xl shadow-amber-500/25 text-base px-8 h-13">
                    Explore Your District
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </div>

          {/* Right — Interactive U.P. Map (7 cols) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="relative w-full aspect-[4/3] lg:col-span-7 mx-auto pointer-events-auto"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
            }}
            onMouseLeave={() => setHoveredDistrict(null)}
          >
            {/* Map glow */}
            <div className="absolute inset-0 rounded-full bg-gradient-radial from-amber-500/10 via-transparent to-transparent blur-2xl scale-110" />
            <svg viewBox="0 0 600 280" className="w-full h-full relative z-10" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="mapGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(245, 158, 11, 0.15)" />
                  <stop offset="50%" stopColor="rgba(217, 119, 6, 0.25)" />
                  <stop offset="100%" stopColor="rgba(180, 83, 9, 0.15)" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Map Outline with draw animation */}
              <motion.path
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 3, ease: "easeInOut" }}
                d="M 180 22 L 210 18 L 240 14 L 268 22 L 290 40 L 302 55 L 316 48 L 340 52 L 365 60 L 380 55 L 400 48 L 420 55 L 445 62 L 460 78 L 478 85 L 490 100 L 498 118 L 505 140 L 498 160 L 488 175 L 475 185 L 458 195 L 440 210 L 420 218 L 400 225 L 380 230 L 360 240 L 340 245 L 320 250 L 300 248 L 280 242 L 260 235 L 240 230 L 220 240 L 200 245 L 180 248 L 165 242 L 150 232 L 138 218 L 128 200 L 120 182 L 115 162 L 112 145 L 115 128 L 122 110 L 130 95 L 140 82 L 152 65 L 162 48 L 170 35 Z"
                fill="url(#mapGradient)"
                stroke="rgba(245, 158, 11, 0.4)"
                strokeWidth="2"
                className="drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]"
              />

              {/* Grid overlay */}
              {Array.from({ length: 12 }).map((_, i) => (
                <line key={`h${i}`} x1="80" y1={20 + i * 22} x2="540" y2={20 + i * 22} stroke="rgba(245, 158, 11, 0.04)" strokeWidth="1" />
              ))}
              {Array.from({ length: 15 }).map((_, i) => (
                <line key={`v${i}`} x1={80 + i * 32} y1="0" x2={80 + i * 32} y2="280" stroke="rgba(245, 158, 11, 0.04)" strokeWidth="1" />
              ))}

              {/* Data Flow Lines (Lucknow -> Allahabad) */}
              <motion.path
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 0.8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                d="M 301.6 115 Q 320 130 352 155"
                fill="none"
                stroke="rgba(245, 158, 11, 0.8)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                filter="url(#glow)"
              />

              {/* District dots */}
              {UP_DISTRICTS.map((d, i) => {
                const cx = 100 + (d.x / 100) * 420;
                const cy = 10 + (d.y / 100) * 250;
                const isHighlight = d.highlight;
                const isHovered = hoveredDistrict?.name === d.name;
                return (
                  <motion.g 
                    key={d.name}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 1 + i * 0.05 }}
                    onMouseEnter={() => setHoveredDistrict(d)}
                    className="cursor-pointer"
                  >
                    {isHighlight && (
                      <>
                        <circle cx={cx} cy={cy} r="16" fill="none" stroke="rgba(245, 158, 11, 0.3)" strokeWidth="1">
                          <animate attributeName="r" values="8;20;8" dur="3s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.6;0;0.6" dur="3s" repeatCount="indefinite" />
                        </circle>
                        <circle cx={cx} cy={cy} r="10" fill="none" stroke="rgba(245, 158, 11, 0.2)" strokeWidth="0.5">
                          <animate attributeName="r" values="6;14;6" dur="2.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.4;0;0.4" dur="2.5s" repeatCount="indefinite" />
                        </circle>
                      </>
                    )}
                    <circle
                      cx={cx} cy={cy}
                      r={isHovered ? 8 : isHighlight ? 5 : 3.5}
                      fill={isHighlight ? "rgba(245, 158, 11, 1)" : "rgba(245, 158, 11, 0.6)"}
                      filter={isHighlight ? "url(#glow)" : undefined}
                      className="transition-all duration-300"
                    />
                    {isHighlight && !isHovered && (
                      <text x={cx + 12} y={cy + 4} fill="rgba(245, 158, 11, 0.9)" fontSize="10" fontWeight="600" fontFamily="system-ui" filter="url(#glow)">
                        {d.name.split(" ")[0]}
                      </text>
                    )}
                  </motion.g>
                );
              })}
            </svg>

            {/* Hover Tooltip - Positioned relative to map */}
            <AnimatePresence>
              {hoveredDistrict && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute z-50 pointer-events-none"
                  style={{
                    left: Math.min(mousePos.x + 20, 1000),
                    top: Math.min(mousePos.y - 20, 500),
                  }}
                >
                  <div className="bg-[#0a0a0f]/95 backdrop-blur-2xl border border-amber-500/40 rounded-xl px-5 py-4 shadow-2xl shadow-amber-500/20 min-w-[240px]">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-amber-400" />
                      <span className="font-bold text-amber-300 text-base">{hoveredDistrict.name}</span>
                    </div>
                    {hoveredDistrict.court && (
                      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
                        <Building2 className="h-3.5 w-3.5 text-amber-400/60" />
                        <span className="text-sm text-white/80">{hoveredDistrict.court}</span>
                      </div>
                    )}
                    <div className="flex gap-6 mt-3">
                      {hoveredDistrict.cases !== undefined && (
                        <div>
                          <div className="text-amber-400 font-bold text-lg">{hoveredDistrict.cases.toLocaleString()}</div>
                          <div className="text-xs text-white/50">Cases Filed</div>
                        </div>
                      )}
                      {hoveredDistrict.serviceRules !== undefined && (
                        <div>
                          <div className="text-amber-400 font-bold text-lg">{hoveredDistrict.serviceRules}</div>
                          <div className="text-xs text-white/50">Service Rules</div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-5 h-8 rounded-full border-2 border-white/20 flex justify-center pt-1.5">
            <motion.div
              className="w-1 h-2 rounded-full bg-amber-400"
              animate={{ y: [0, 8, 0], opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* ════════════════════════════════════════════════════════
          STATS BAR
         ════════════════════════════════════════════════════════ */}
      <AnimatedSection className="py-12 border-y border-white/5 bg-[#0c0c14]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Drafting Time Reduced", value: 90, suffix: "%", icon: Clock },
              { label: "Total Cases Processed", value: 14309, suffix: "", icon: BarChart3 },
              { label: "Districts Covered", value: 75, suffix: "", icon: MapPin },
              { label: "Active Lawyers", value: 1247, suffix: "+", icon: Users },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-amber-500/10 mb-3 group-hover:bg-amber-500/20 transition-colors">
                  <stat.icon className="h-5 w-5 text-amber-400" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-white/40 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ════════════════════════════════════════════════════════
          FEATURES GRID
         ════════════════════════════════════════════════════════ */}
      <AnimatedSection className="py-24 px-6" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 text-white/40 text-xs mb-4"
            >
              <Zap className="h-3 w-3 text-amber-400" /> CORE FEATURES
            </motion.div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">
              Everything a Lawyer <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">Needs</span>
            </h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto">
              An end-to-end AI-powered workflow designed by lawyers, for lawyers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Upload, title: "Smart Document Upload", description: "Upload PDFs, DOCX, scanned documents. Auto-OCR with Hindi + English. Automatic classification.", gradient: "from-blue-500/20 to-cyan-500/20", border: "border-blue-500/20", iconColor: "text-blue-400" },
              { icon: FileText, title: "AI Draft Generation", description: "Generate Writ Petitions, Counter Affidavits, Rejoinders, Representations in seconds.", gradient: "from-purple-500/20 to-pink-500/20", border: "border-purple-500/20", iconColor: "text-purple-400" },
              { icon: Shield, title: "Court Objection AI", description: "Upload court objections → AI identifies affected paragraphs → Before/After → Targeted revisions.", gradient: "from-amber-500/20 to-orange-500/20", border: "border-amber-500/20", iconColor: "text-amber-400" },
              { icon: MessageSquare, title: "Chat with Your Case", description: "Ask questions about your case docs. Find strongest arguments. Identify missing documents.", gradient: "from-green-500/20 to-emerald-500/20", border: "border-green-500/20", iconColor: "text-green-400" },
              { icon: GitCompare, title: "Rejoinder Generator", description: "Side-by-side counter affidavit analysis. Paragraph-by-paragraph AI replies. Accept, reject, edit.", gradient: "from-red-500/20 to-pink-500/20", border: "border-red-500/20", iconColor: "text-red-400" },
              { icon: BookOpen, title: "Deep Legal Intelligence", description: "Allahabad HC & Supreme Court precedents. UP Service Rules. Government Orders library.", gradient: "from-indigo-500/20 to-violet-500/20", border: "border-indigo-500/20", iconColor: "text-indigo-400" },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.3 } }}
                className={`group relative p-6 rounded-2xl border ${feature.border} bg-gradient-to-br ${feature.gradient} backdrop-blur-sm hover:shadow-xl hover:shadow-black/20 transition-all duration-500`}
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />
                <div className={`h-11 w-11 rounded-xl bg-[#0a0a0f]/60 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`h-5 w-5 ${feature.iconColor}`} />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white/90">{feature.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ════════════════════════════════════════════════════════
          WORKFLOW FLOWCHART — Animated
         ════════════════════════════════════════════════════════ */}
      <AnimatedSection className="py-24 px-6 bg-[#0c0c14] border-y border-white/5" id="workflow">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 text-white/40 text-xs mb-4"
            >
              <GitCompare className="h-3 w-3 text-amber-400" /> WORKFLOW
            </motion.div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">
              A Compliant Workflow,
              <br />
              <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">from Tehsil to High Court.</span>
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Our AI is jurisdictionally compliant before final review. Integrated with the latest local rules.
            </p>
          </div>

          {/* Flowchart Steps */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0">
            {[
              { step: 1, icon: MapPin, title: "District-Specific\nIntake", description: "Select your district, court, and matter type. AI loads relevant templates and rules." },
              { step: 2, icon: FileText, title: "Localized AI\nDrafting", description: "Gemini generates court-compliant drafts using local precedents and service rules." },
              { step: 3, icon: Users, title: "Human Review &\nLocal Counsel Check", description: "Lawyer reviews every clause. AI highlights uncertain areas for manual verification." },
              { step: 4, icon: Building2, title: "Certified Local\nE-Filing", description: "Export to court-specific PDF format with proper headers, numbering, and signatures." },
            ].map((item, i) => (
              <div key={item.step} className="flex items-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="relative flex flex-col items-center text-center w-[200px]"
                >
                  {/* Step circle */}
                  <div className="relative mb-4">
                    <motion.div
                      className="absolute inset-0 rounded-2xl bg-amber-500/20 blur-xl"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                    />
                    <div className="relative h-18 w-18 rounded-2xl bg-[#15151f] border border-amber-500/20 flex items-center justify-center shadow-lg">
                      <item.icon className="h-7 w-7 text-amber-400" />
                    </div>
                    {/* Step number badge */}
                    <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-[10px] font-bold text-black shadow-md">
                      {item.step}
                    </div>
                    {/* Verified badge on step 3 */}
                    {item.step === 3 && (
                      <motion.div
                        className="absolute -bottom-1 -right-1"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <CheckCircle2 className="h-5 w-5 text-green-500 bg-[#15151f] rounded-full" />
                      </motion.div>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-white/80 whitespace-pre-line leading-tight mb-2">{item.title}</h4>
                  <p className="text-[11px] text-white/35 leading-relaxed max-w-[180px]">{item.description}</p>
                </motion.div>

                {/* Arrow connector */}
                {i < 3 && (
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0 }}
                    whileInView={{ opacity: 1, scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.2 + 0.3 }}
                    className="hidden md:flex items-center mx-3"
                  >
                    <div className="w-12 h-px bg-gradient-to-r from-amber-500/50 to-amber-500/10 relative">
                      <motion.div
                        className="absolute inset-y-0 left-0 w-3 bg-amber-400/60"
                        animate={{ x: [0, 48, 0] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
                        style={{ height: 1 }}
                      />
                    </div>
                    <ChevronRight className="h-4 w-4 text-amber-500/40 -ml-1" />
                  </motion.div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-center mt-14"
          >
            <p className="text-white/30 text-sm mb-4">
              Our AI integrates the latest local rules, ensuring every draft is jurisdictionally compliant.
            </p>
            <Link href="/register">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
                <Button variant="outline" className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300 px-6">
                  Request a Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ════════════════════════════════════════════════════════
          METRICS DASHBOARD — Premium SaaS Aesthetic
         ════════════════════════════════════════════════════════ */}
      <AnimatedSection className="py-24 px-6 bg-[#060609]" id="metrics">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-amber-500 font-semibold text-sm tracking-widest uppercase mb-4">
                <BarChart3 className="h-4 w-4" /> Performance Metrics
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold">
                Quantifiable Efficiency.
                <br />
                <span className="text-white/40">For modern law firms.</span>
              </h2>
            </div>
            <p className="text-white/40 max-w-sm text-sm">
              Empower your legal team with data-backed tools. Free up resources, reduce administrative burdens, and increase draft accuracy instantly.
            </p>
          </div>

          {/* Premium Console Container */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-[2rem] bg-[#0c0c11] border border-white/[0.05] shadow-2xl p-2 md:p-4 overflow-hidden"
          >
            {/* Top Bar for SaaS look */}
            <div className="flex items-center px-4 py-3 border-b border-white/[0.05] mb-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
              </div>
              <div className="mx-auto text-[10px] text-white/20 uppercase tracking-widest font-mono">LexDraft System Monitor</div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 md:gap-8 p-4 md:p-6">
              {/* Stat 1 */}
              <div className="flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/[0.05] pb-6 md:pb-0 md:pr-8">
                <div className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-2">Drafting Time Reduced</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-bold bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
                    <AnimatedCounter target={90} />
                  </span>
                  <span className="text-amber-500 font-bold text-xl">%</span>
                </div>
                <motion.div 
                  initial={{ width: 0 }} whileInView={{ width: "100%" }} transition={{ duration: 1, delay: 0.2 }}
                  className="h-1 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full mt-4 w-full opacity-80" 
                />
              </div>

              {/* Stat 2 */}
              <div className="flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/[0.05] pb-6 md:pb-0 md:pr-8">
                <div className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-2">Accuracy Rate</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-bold bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
                    <AnimatedCounter target={95} />
                  </span>
                  <span className="text-amber-500 font-bold text-xl">%</span>
                </div>
                <motion.div 
                  initial={{ width: 0 }} whileInView={{ width: "100%" }} transition={{ duration: 1, delay: 0.4 }}
                  className="h-1 bg-gradient-to-r from-green-400 to-emerald-600 rounded-full mt-4 w-full opacity-80" 
                />
              </div>

              {/* Stat 3 - Compliance Badge (Sleek version) */}
              <div className="flex flex-col items-center justify-center text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="relative h-20 w-20 mb-3"
                >
                  <div className="absolute inset-0 rounded-full border border-dashed border-amber-500/40" />
                  <div className="absolute inset-2 rounded-full border border-amber-500/10" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div animate={{ rotate: -360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}>
                      <Shield className="h-8 w-8 text-amber-400" />
                    </motion.div>
                  </div>
                </motion.div>
                <div className="text-amber-400 text-sm font-bold tracking-wide uppercase">Compliance Certified</div>
                <div className="text-white/30 text-[10px] mt-1 max-w-[150px]">HC Formatting Standards Verified</div>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ════════════════════════════════════════════════════════
          TRUST LOGOS & SERVICE MATTERS TICKER
         ════════════════════════════════════════════════════════ */}
      <section className="py-16 px-6 bg-[#0c0c14] border-y border-white/[0.02] overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          
          <div className="text-center mb-10">
            <h3 className="text-sm font-semibold text-white/40 tracking-widest uppercase mb-6">Trusted by Lawyers Across Uttar Pradesh</h3>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60">
              {/* Simulated Logos using Lucide + Text for Trustworthiness */}
              <div className="flex items-center gap-2">
                <Building2 className="h-8 w-8 text-amber-500" />
                <span className="font-bold text-lg text-white">High Court of Judicature</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-8 w-8 text-amber-500" />
                <span className="font-bold text-lg text-white">UP Bar Council Std.</span>
              </div>
              <div className="flex items-center gap-2">
                <Scale className="h-8 w-8 text-amber-500" />
                <span className="font-bold text-lg text-white">Service Tribunals</span>
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-10" />

          <h2 className="text-3xl font-bold mb-4 text-center">
            Specialized for <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">Service Matters</span>
          </h2>
          
          {/* Animated Ticker for Tags */}
          <div className="relative w-full max-w-5xl mx-auto overflow-hidden mt-8">
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#0c0c14] to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0c0c14] to-transparent z-10" />
            
            <motion.div
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="flex gap-4 w-max"
            >
              {[
                "Suspension", "Dismissal", "Promotion", "Seniority",
                "Salary", "Pension", "Transfer", "Departmental Enquiry",
                "Show Cause Notice", "Charge Sheet", "Reinstatement",
                "Selection", "Compassionate Appointment",
                // Duplicate for seamless scroll
                "Suspension", "Dismissal", "Promotion", "Seniority",
                "Salary", "Pension", "Transfer", "Departmental Enquiry",
                "Show Cause Notice", "Charge Sheet", "Reinstatement",
                "Selection", "Compassionate Appointment",
              ].map((matter, i) => (
                <div
                  key={`${matter}-${i}`}
                  className="px-6 py-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-400/90 text-sm font-semibold whitespace-nowrap shadow-[0_0_15px_rgba(245,158,11,0.05)]"
                >
                  {matter}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          PREMIUM FULL-WIDTH CTA
         ════════════════════════════════════════════════════════ */}
      <section className="relative py-24 md:py-32 overflow-hidden bg-[#050508] border-t border-white/[0.05]">
        {/* Animated Background Mesh/Glow */}
        <div className="absolute inset-0 w-full h-full">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
              rotate: [0, 90, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0_340deg,rgba(245,158,11,0.2)_360deg)] blur-[100px]"
          />
          <motion.div
            animate={{ 
              scale: [1, 1.5, 1],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-radial from-orange-600/20 to-transparent rounded-[100%] blur-[80px]"
          />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="inline-flex items-center justify-center mb-8 relative"
          >
            <div className="absolute inset-0 bg-amber-500 blur-2xl opacity-40 rounded-full" />
            <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-[#1a1a24] to-[#0a0a0f] border border-white/10 flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.3)]">
              <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 5, repeat: Infinity }}>
                <Zap className="h-8 w-8 text-amber-400 drop-shadow-[0_0_15px_rgba(245,158,11,0.8)]" />
              </motion.div>
            </div>
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black mb-6 tracking-tighter"
          >
            <span className="text-white">Draft smarter.</span>
            <br />
            <span className="bg-gradient-to-r from-amber-200 via-amber-500 to-orange-600 bg-clip-text text-transparent drop-shadow-lg">
              Draft faster.
            </span>
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-xl sm:text-2xl text-white/50 mb-12 max-w-2xl mx-auto font-medium"
          >
            Upload case documents, let AI extract facts, and generate a jurisdiction-compliant draft in under 5 minutes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-col items-center justify-center"
          >
            <Link href="/register">
              <motion.div 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className="relative group cursor-pointer"
              >
                {/* Button Glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-600 rounded-2xl blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="relative flex items-center justify-center bg-white text-black font-bold text-xl px-12 h-16 rounded-2xl shadow-2xl overflow-hidden">
                  {/* Sweep animation on hover */}
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-black/10 to-transparent group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                  <span className="relative z-10">Start Drafting Free</span>
                  <ArrowRight className="ml-3 h-6 w-6 relative z-10 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            </Link>

            <div className="flex items-center gap-2 mt-8 text-white/30 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4 text-amber-500/80" />
              <span>No credit card required</span>
              <span className="mx-2">•</span>
              <span>Cancel anytime</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-10 px-6 bg-[#08080d]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Scale className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-white/60">LexDraft AI</span>
          </div>
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} LexDraft AI. Specialized for Service Matters — Uttar Pradesh.
          </p>
          <motion.div
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="text-[10px] text-amber-500/50"
          >
            ✦
          </motion.div>
        </div>
      </footer>

      {/* Floating Onboarding & Navigation Assistant */}
      <ChatbotWidget />
    </div>
  );
}
