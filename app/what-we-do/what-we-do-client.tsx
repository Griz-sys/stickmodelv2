"use client";

import Link from "next/link";
import { Space_Grotesk } from "next/font/google";
import { motion } from "framer-motion";
import { HeroNav } from "@/components/hero-nav";
import { SiteFooter } from "@/components/site-footer";
import { STEPS } from "@/components/what-we-do/BuildSection";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const display = { fontFamily: "var(--font-space-grotesk)" };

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

      {/* intro */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at 80% 100%, rgba(230,126,0,0.18), transparent 60%)" }}
        />
        <div className="relative max-w-[1440px] mx-auto px-6 md:px-10 pt-24 pb-24 md:pt-32 md:pb-28">
          <motion.p {...fadeUp} className="text-[#E67E00] font-bold uppercase tracking-[0.2em] text-xs mb-6">
            What we do
          </motion.p>
          <motion.h1
            {...fadeUp}
            className="text-white! font-bold! uppercase tracking-tight leading-[0.9] max-w-5xl"
            style={{ ...display, fontSize: "clamp(2.6rem, 7vw, 6.5rem)" }}
          >
            From 2D drawings to a model you can <span className="text-[#E67E00]">build on.</span>
          </motion.h1>
          <motion.p {...fadeUp} className="mt-8 max-w-2xl text-zinc-300 text-lg leading-relaxed">
            You send structural drawings. Within 24 hours you get back an accurate 3D stick model:
            grids, levels and every member, ready for estimation, takeoff and detailing.
          </motion.p>
        </div>
      </section>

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
