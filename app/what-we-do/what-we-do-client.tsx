"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Space_Grotesk } from "next/font/google";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { HeroNav } from "@/components/hero-nav";
import { SiteFooter } from "@/components/site-footer";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const FrameBuild = dynamic(() => import("@/components/what-we-do/FrameBuild"), { ssr: false });

const display = { fontFamily: "var(--font-space-grotesk)" };

const STEPS = [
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

const VH_PER_STEP = 110;

function BuildSection() {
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
      className="relative text-white"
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
        <h1 className="sr-only">What we do: from 2D structural drawings to a 3D model you can build on</h1>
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
                  className="inline-block rounded-full bg-[#E67E00] px-7 py-3 text-sm font-bold text-white hover:bg-[#d66c00] transition-colors"
                >
                  Start a project →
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

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5 },
};

export default function WhatWeDoClient() {
  return (
    <div className={`${spaceGrotesk.variable} relative bg-zinc-950 text-white`}>
      <HeroNav dark />

      <BuildSection />

      {/* what you get */}
      <section className="relative bg-white text-stone-900 py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <motion.div {...fadeUp} className="border-l-4 border-[#E67E00] pl-6 mb-14">
            <p className="text-[#904D00] font-bold uppercase tracking-[0.2em] text-xs">In every delivery</p>
            <h2 className="text-stone-900! font-bold! text-4xl! md:text-5xl! mt-3 leading-tight" style={display}>
              What lands in your inbox
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-stone-200 border border-stone-200">
            {[
              ["01", "Constructible 3D wireframes", "A full 3D representation of every structural member, accurate at every node."],
              ["02", "Grid systems", "Precise grid alignment and coordinates taken straight from your project documentation."],
              ["03", "Levels & elevations", "The correct elevation for every floor and support, with no manual input errors."],
              ["04", "Member identification", "Beams, columns and braces labelled for smooth downstream detailing."],
              ["05", "Ready for Tekla", "Native formats and IFC exports, set up for direct import into Tekla Structures."],
              ["06", "Checked before delivery", "Dimensions, member lengths and connectivity are verified against your drawings."],
            ].map(([n, title, desc], i) => (
              <motion.div
                key={n}
                {...fadeUp}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                className="bg-white p-8 md:p-10 hover:bg-stone-50 transition-colors duration-300"
              >
                <span className="text-[#E67E00] font-bold text-sm" style={display}>{n}</span>
                <h3 className="text-stone-900! font-bold! text-xl! mt-4 mb-3" style={display}>
                  {title}
                </h3>
                <p className="text-stone-600 text-sm leading-relaxed">
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* in → out */}
      <section className="relative border-y border-white/10 py-24 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-10 md:gap-16 items-center">
          <motion.div {...fadeUp}>
            <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs mb-4">You send</p>
            <div className="flex flex-wrap gap-3">
              {["PDF", "DWG", "DXF"].map((f) => (
                <span key={f} className="border border-white/30 px-5 py-2.5 font-bold" style={display}>{f}</span>
              ))}
            </div>
            <p className="text-zinc-400 mt-5 text-sm">Plans, sections, elevations, or any mix of them.</p>
          </motion.div>
          <motion.div {...fadeUp} className="text-center">
            <div className="text-6xl md:text-7xl font-bold text-[#E67E00]" style={display}>24h</div>
            <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs mt-2">standard turnaround</p>
          </motion.div>
          <motion.div {...fadeUp} className="md:text-right">
            <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs mb-4">You get</p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              {["IFC", "DWG 3D", "Tekla-ready"].map((f) => (
                <span key={f} className="bg-[#E67E00] px-5 py-2.5 font-bold" style={display}>{f}</span>
              ))}
            </div>
            <p className="text-zinc-400 mt-5 text-sm">For estimation, takeoff, BIM coordination and detailing.</p>
          </motion.div>
        </div>
      </section>

      {/* process recap (also the non-3D summary of the build section) */}
      <section className="relative bg-white text-stone-900 border-t border-stone-200 py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <motion.h2 {...fadeUp} className="text-stone-900! font-bold! text-4xl! md:text-5xl! leading-tight mb-14" style={display}>
            The process at a glance
          </motion.h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10">
            {STEPS.map((st, i) => (
              <motion.li key={st.label} {...fadeUp} transition={{ duration: 0.5, delay: (i % 3) * 0.08 }} className="flex gap-5">
                <span className="shrink-0 w-11 h-11 bg-[#E67E00] text-white flex items-center justify-center font-bold" style={display}>
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-stone-900! font-bold! text-lg! mb-1.5" style={display}>{st.label}</h3>
                  <p className="text-stone-600 text-sm leading-relaxed">{st.desc}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-[#E67E00] text-white">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <h2 className="text-white! font-bold! uppercase text-3xl! md:text-5xl! leading-tight" style={display}>
            Have drawings ready?
          </h2>
          <div className="flex flex-wrap gap-4">
            <Link href="/login" className="bg-zinc-950 px-8 py-4 font-bold uppercase text-sm tracking-widest hover:bg-black transition-colors">
              Start a project
            </Link>
            <Link href="/pricing" className="border-2 border-white px-8 py-4 font-bold uppercase text-sm tracking-widest hover:bg-white hover:text-[#E67E00] transition-colors">
              View pricing
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter dark />
    </div>
  );
}
