"use client";

// Scroll-pinned "build" section: a 3D frame assembles in six steps as the user scrolls.
// Used on the home page; STEPS also feeds the process recap on /what-we-do.
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";

const FrameBuild = dynamic(() => import("@/components/what-we-do/FrameBuild"), { ssr: false });

const display = { fontFamily: "var(--font-space-grotesk)" };

export const STEPS = [
  {
    left: "Your",
    right: "Drawings",
    label: "Upload",
    desc: "It starts with the drawings you already have. Upload your structural plans, sections and elevations from your dashboard. No reformatting, no special templates.",
    chip: "PDF · DWG · DXF",
  },
  {
    left: "Grids",
    right: "Levels",
    label: "Set out",
    desc: "We read your documentation and set up the project's backbone: every grid line and every elevation, placed exactly where your drawings put them.",
    chip: "Coordinates from your drawings",
  },
  {
    left: "Columns",
    right: "Rise",
    label: "Verticals",
    desc: "Columns go up on the grid. Each one is identified and set to its correct base and top elevation, so nothing has to be keyed in by hand later.",
    chip: "Every member identified",
  },
  {
    left: "Beams",
    right: "Frame",
    label: "Floors",
    desc: "Floor by floor, beams frame in between their supports with node-perfect connectivity, so the model behaves like the structure it represents.",
    chip: "Node-perfect connectivity",
  },
  {
    left: "Bracing",
    right: "Roof",
    label: "Stability",
    desc: "Bracing and roof framing complete the frame. What you get is a full structural wireframe, not a sketch you'll need to finish yourself.",
    chip: "Complete structural frame",
  },
  {
    left: "Checked",
    right: "Delivered",
    label: "QA & delivery",
    desc: "Automated QA checks and expert review verify dimensions, member lengths and connectivity against your drawings. Then it's delivered, ready for Tekla.",
    chip: null,
  },
];

const VH_PER_STEP = 38; // viewport-heights of scroll per step (lower = more sensitive)

export function BuildSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  const barWidth = useTransform(scrollYProgress, (v) => `${v * 100}%`);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.04], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setStep(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length)));
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + travel * ((i + 0.5) / STEPS.length), behavior: "smooth" });
  };

  const s = STEPS[step];

  return (
    <section
      ref={ref}
      aria-label="How a StickModel is built, step by step"
      data-nav-dark
      className="relative bg-zinc-950 text-white"
      style={{ height: `${STEPS.length * VH_PER_STEP + 100}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <h2 className="sr-only">How we turn 2D structural drawings into a 3D model, step by step</h2>
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(230,126,0,0.14), transparent 60%)" }}
        />

        <div className="absolute inset-0">
          <FrameBuild progress={scrollYProgress} />
        </div>

        {/* split headline */}
        <div className="absolute inset-x-0 top-[9vh] md:top-[12vh] px-6 md:px-10 pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              className="flex items-center gap-4 md:gap-6"
              initial="out"
              animate="in"
              exit="out"
            >
              <motion.span
                variants={{ out: { x: -60, opacity: 0 }, in: { x: 0, opacity: 1 } }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="text-4xl sm:text-6xl lg:text-8xl font-bold uppercase tracking-tight leading-[0.9]"
                style={display}
              >
                {s.left}
              </motion.span>
              <motion.span
                variants={{ out: { scaleX: 0 }, in: { scaleX: 1 } }}
                transition={{ duration: 0.5 }}
                className="flex-1 h-px bg-white/30 origin-center"
              />
              <motion.span
                variants={{ out: { x: 60, opacity: 0 }, in: { x: 0, opacity: 1 } }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="text-4xl sm:text-6xl lg:text-8xl font-bold uppercase tracking-tight leading-[0.9] text-[#E67E00]"
                style={display}
              >
                {s.right}
              </motion.span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* step copy */}
        <div className="absolute left-0 bottom-[12vh] md:bottom-auto md:top-1/2 md:-translate-y-1/2 px-6 md:px-10 max-w-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-zinc-950/70 backdrop-blur-sm rounded-lg p-4 -m-4"
            >
              <p className="text-[#E67E00] font-bold uppercase tracking-[0.2em] text-xs mb-3">
                {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")} — {s.label}
              </p>
              <p className="text-zinc-300 text-sm md:text-base leading-relaxed">{s.desc}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* chip / CTA */}
        <div className="hidden md:block absolute right-24 top-1/2 -translate-y-1/2">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              {s.chip ? (
                <span className="inline-block border border-white/40 rounded-full px-6 py-3 text-sm text-zinc-200">
                  {s.chip}
                </span>
              ) : (
                <Link
                  href="/login"
                  className="btn-shine inline-block rounded-full bg-[#E67E00] px-7 py-3 text-sm font-bold text-white hover:bg-[#d66c00] transition-colors"
                >
                  Request Access →
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* step dots */}
        <nav aria-label="Steps" className="absolute right-5 md:right-10 top-1/2 -translate-y-1/2 flex flex-col gap-4">
          {STEPS.map((st, i) => (
            <button
              key={st.label}
              onClick={() => goTo(i)}
              aria-label={`Step ${i + 1}: ${st.label}`}
              aria-current={i === step ? "step" : undefined}
              className={`w-3 h-3 rounded-full border border-white transition-all ${
                i === step ? "bg-white scale-125" : "bg-transparent hover:bg-white/40"
              }`}
            />
          ))}
        </nav>

        {/* scroll hint + progress */}
        <motion.p
          style={{ opacity: hintOpacity }}
          className="absolute bottom-8 inset-x-0 text-center text-zinc-500 text-xs uppercase tracking-[0.3em]"
        >
          Scroll to build ↓
        </motion.p>
        <div className="absolute bottom-0 inset-x-0 h-0.5 bg-white/10">
          <motion.div className="h-full bg-[#E67E00]" style={{ width: barWidth }} />
        </div>
      </div>
    </section>
  );
}
