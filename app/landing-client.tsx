"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Space_Grotesk, Inter } from "next/font/google";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { HeroNav } from "@/components/hero-nav";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/faq-section";
import { FaqJsonLd } from "@/components/faq-json-ld";
import { BuildSection } from "@/components/what-we-do/BuildSection";
import { Calculator, Factory, PencilRuler } from "lucide-react";
import { ContactButton } from "@/components/contact-button";

const HOMEPAGE_FAQS = [
  {
    question: "What files do you need?",
    answer: "Your structural and architectural drawings in DWG or PDF.",
  },
  {
    question: "What format is the model?",
    answer: "IFC for Tekla Structures, and KSS for Tekla PowerFab.",
  },
  {
    question: "When do I pay?",
    answer: "Only after you have reviewed and approved the preview.",
  },
  {
    question: "What if I need changes?",
    answer:
      "Minor revisions are included. Larger changes are priced by the tonnage affected, and we confirm the cost with you first.",
  },
];

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "700"],
  variable: "--font-space-grotesk",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "700"],
  variable: "--font-inter",
});

const ModelViewer = dynamic(() => import("@/components/landing/ModelViewer"), {
  ssr: false,
});
const LoadingAnimation = dynamic(
  () => import("@/components/landing/LoadingAnimation"),
  { ssr: false },
);

export default function LandingPage() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`${spaceGrotesk.variable} ${inter.variable} min-h-screen`}
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[999] flex items-center justify-center bg-white"
          >
            <LoadingAnimation />
          </motion.div>
        )}
      </AnimatePresence>

      <HeroNav />

      <main>
        {/* HERO */}
        <section
          className="relative overflow-hidden bg-[#fcf9f8]"
          style={{
            minHeight: "calc(100svh - 64px)",
            backgroundImage:
              "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoaded ? 1 : 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="absolute inset-0 w-full h-full"
            style={{ zIndex: 5 }}
          >
            <ModelViewer />
          </motion.div>
          <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-8 flex flex-col justify-center min-h-[calc(100svh-64px)] py-20 -mt-[45px]">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-[#904D00] italic text-lg md:text-xl mb-5"
            >
              Define. Detail. Deliver.
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="font-bold uppercase tracking-tight leading-[0.9] text-stone-900 mb-6"
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "clamp(2.6rem, 7vw, 6.5rem)",
              }}
            >
              DRAWING TO
              <br />
              STICK MODEL
              <br />
              IN&nbsp;24&nbsp;HOURS
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="text-stone-600 text-lg md:text-[1.35rem] leading-relaxed italic mb-10 max-w-2xl"
            >
              Convert your drawings into constructible wireframes with 100%
              accuracy and a 24-hour turnaround.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <ContactButton />
              <Link
                href="/login"
                className="bg-stone-900 text-white px-8 py-4 font-bold uppercase text-sm tracking-widest hover:bg-stone-800 transition-colors text-center"
              >
                REQUEST ACCESS
              </Link>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoaded ? 1 : 0 }}
            transition={{ delay: 2.0, duration: 0.8 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          >
            <span className="text-[10px] text-stone-400 tracking-widest uppercase">
              Scroll
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-5 h-5 text-stone-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12l7 7 7-7" />
              </svg>
            </motion.div>
          </motion.div>
        </section>

        {/* HOW IT WORKS: scroll-driven 3D build */}
        <BuildSection />

        {/* WHAT YOU GET */}
        <section className="bg-white py-20 md:py-28">
          <div className="max-w-[1440px] mx-auto px-6 md:px-8">
            <div className="border-l-4 border-[#E67E00] pl-6 mb-12 md:mb-16">
              <span className="text-[#904D00] font-bold uppercase tracking-[0.2em] text-xs">
                What You Receive
              </span>
              <h2
                className="font-bold mt-3 leading-tight text-stone-900"
                style={{
                  fontFamily: "var(--font-space-grotesk)",
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                }}
              >
                Your Delivery Package
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  ext: "IFC",
                  title: "3D Wireframe Model",
                  desc: "Your structural members in 3D.",
                  target: "Tekla Structures",
                },
                {
                  ext: "KSS",
                  title: "KSS File",
                  desc: "Material data, ready to go.",
                  target: "Tekla PowerFab",
                },
                {
                  ext: "BOM",
                  title: "Advanced Bill of Materials",
                  desc: "Detailed material quantities and specifications.",
                  optional: true,
                },
              ].map((item) => (
                <div
                  key={item.ext}
                  className={`group relative p-8 border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-200 ${
                    item.optional
                      ? "border-dashed border-stone-300 bg-stone-50 hover:border-[#E67E00]"
                      : "border-stone-200 bg-white hover:border-[#E67E00]"
                  }`}
                >
                  {/* file glyph */}
                  <div className="relative w-16 h-20 mb-8">
                    <div
                      className="absolute inset-0 bg-stone-900 group-hover:bg-[#E67E00] transition-colors duration-300"
                      style={{ clipPath: "polygon(0 0, 70% 0, 100% 22%, 100% 100%, 0 100%)" }}
                    />
                    <div
                      className="absolute top-0 right-0 w-[30%] h-[22%] bg-stone-500"
                      style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
                    />
                    <span
                      className="absolute bottom-2 left-2 text-white text-xs font-bold tracking-wider"
                      style={{ fontFamily: "var(--font-space-grotesk)" }}
                    >
                      {item.ext}
                    </span>
                  </div>

                  <h3
                    className="font-bold text-stone-900 mb-2"
                    style={{ fontFamily: "var(--font-space-grotesk)", fontSize: "1.25rem" }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-stone-500 text-sm leading-relaxed mb-8">
                    {item.desc}
                  </p>

                  <div className="pt-5 border-t border-stone-200 text-xs font-bold uppercase tracking-widest">
                    {item.optional ? (
                      <span className="text-[#904D00]">Optional add-on</span>
                    ) : (
                      <span className="text-stone-500">
                        Imports into{" "}
                        <span className="text-stone-900">{item.target}</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-stone-900 px-8 py-7">
              <p
                className="text-white font-bold text-lg md:text-xl"
                style={{ fontFamily: "var(--font-space-grotesk)" }}
              >
                Have drawings ready? Let&apos;s talk about your project.
              </p>
              <ContactButton className="shrink-0" href="/login">Request Access</ContactButton>
            </div>
          </div>
        </section>

        {/* EFFICIENCY TABLE */}
        <section className="bg-zinc-950 text-white py-24 md:py-32">
          <div className="max-w-[1440px] mx-auto px-6 md:px-8">
            <div className="mb-14 grid grid-cols-1 lg:grid-cols-2 gap-6 items-end">
              <div>
                <span className="text-[#E67E00] font-bold uppercase tracking-[0.2em] text-xs">
                  Benchmarking Performance
                </span>
                <h2
                  className="font-bold mt-3"
                  style={{
                    fontFamily: "var(--font-space-grotesk)",
                    color: "#ffffff",
                    fontSize: "clamp(1.5rem, 4.5vw, 5.5rem)",
                    lineHeight: "1.1",
                  }}
                >
                  Proven Efficiency Gains
                </h2>
              </div>
              <p className="text-zinc-400 italic text-base md:text-lg lg:text-right">
                Our technology facilitates faster delivery across all project
                scales, allowing you to move to fabrication sooner.
              </p>
            </div>
            <div className="overflow-x-auto -mx-6 md:mx-0 px-6 md:px-0">
              <table className="w-full border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b-2 border-zinc-800">
                    {[
                      { label: "Project Size", hi: false },
                      { label: "Manual Process", hi: false },
                      { label: "StickModel Delivery", hi: true },
                      { label: "Time Saved", hi: false },
                    ].map((col) => (
                      <th
                        key={col.label}
                        className={`text-left py-5 px-4 uppercase tracking-widest text-xs ${col.hi ? "text-[#E67E00]" : "text-zinc-500"}`}
                        style={{ fontFamily: "var(--font-space-grotesk)" }}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Small (~500 MT)", "5 Days", "1 Day", "4 Days"],
                    ["Medium (~1000 MT)", "10 Days", "1 Day", "9 Days"],
                    ["Large (~2000 MT)", "20 Days", "1 Day", "19 Days"],
                  ].map((row) => (
                    <tr
                      key={row[0]}
                      className="border-b border-zinc-800 hover:bg-zinc-900 transition-colors"
                    >
                      <td className="py-7 px-4 font-bold">{row[0]}</td>
                      <td className="py-7 px-4 text-zinc-400">{row[1]}</td>
                      <td className="py-7 px-4 font-bold text-[#E67E00]">
                        {row[2]}
                      </td>
                      <td className="py-7 px-4 text-zinc-300">{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-10 flex items-start gap-3 text-[#E67E00]">
              <svg
                className="w-5 h-5 shrink-0 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
              <p
                className="font-bold text-base md:text-lg uppercase tracking-wider"
                style={{ fontFamily: "var(--font-space-grotesk)" }}
              >
                Our in-house systems enable 3.0x faster delivery for core
                wireframe modeling tasks. StickModel delivery is always 24
                hours, regardless of project size.
              </p>
            </div>
          </div>
        </section>

        {/* WHO IT'S FOR */}
        <section className="bg-[#fcf9f8] py-24 md:py-32">
          <div className="max-w-[1440px] mx-auto px-6 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div className="lg:col-span-4">
                <span className="text-[#904D00] font-bold uppercase tracking-[0.2em] text-xs">
                  Why Speed Matters
                </span>
                <h2
                  className="font-bold mt-3 leading-tight text-stone-900"
                  style={{
                    fontFamily: "var(--font-space-grotesk)",
                    fontSize: "clamp(2rem, 4vw, 3rem)",
                  }}
                >
                  Built for teams that work with steel
                </h2>
                <p className="text-stone-500 mt-5 text-base md:text-lg">
                  The sooner you have the geometry, the sooner the work downstream can start.
                </p>
                <ContactButton className="mt-8" href="/login">Request Access</ContactButton>
              </div>

              <div className="lg:col-span-8 divide-y divide-stone-200 border-y border-stone-200">
                {[
                  {
                    Icon: Factory,
                    who: "Steel Fabricators",
                    desc: "Get geometry early and move to bidding, material procurement and fabrication sooner.",
                  },
                  {
                    Icon: Calculator,
                    who: "Estimators",
                    desc: "Work out quantities from a model instead of measuring and counting from drawings by hand.",
                  },
                  {
                    Icon: PencilRuler,
                    who: "Detailing Firms",
                    desc: "Start detailing with the 3D geometry already in place.",
                  },
                ].map(({ Icon, who, desc }) => (
                  <div
                    key={who}
                    className="group grid grid-cols-[auto_1fr] md:grid-cols-[auto_14rem_1fr] gap-x-6 gap-y-2 items-center py-8 md:py-10"
                  >
                    <div className="row-span-2 md:row-span-1 w-14 h-14 bg-stone-900 group-hover:bg-[#E67E00] text-white flex items-center justify-center transition-colors duration-300">
                      <Icon className="w-6 h-6" strokeWidth={1.75} />
                    </div>
                    <h3
                      className="font-bold text-stone-900"
                      style={{ fontFamily: "var(--font-space-grotesk)", fontSize: "1.375rem" }}
                    >
                      {who}
                    </h3>
                    <p className="text-stone-500 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <FaqSection
          faqs={HOMEPAGE_FAQS}
          heading="Frequently Asked Questions"
          description="Quick answers before you get started. See the full FAQ page for more."
          />

        {/* CTA */}
        <section className="bg-[#E67E00] py-20 md:py-28">
          <div className="max-w-[1440px] mx-auto px-6 md:px-8 text-center text-white">
            <h2
              className="font-bold mb-6 tracking-tighter uppercase"
              style={{
                fontFamily: "var(--font-space-grotesk)",
                fontSize: "clamp(3.5rem, 6vw, 9rem)",
                lineHeight: "0.92",
                color: "#ffffff",
              }}
            >
              Construct Your Future
            </h2>
            <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto italic opacity-90">
              Ready to transform your structural workflow? Start your first
              precision model project today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <ContactButton className="bg-zinc-900 hover:bg-black px-12 py-5 tracking-[0.2em] hover:shadow-black/30" />
              <Link
                href="/login"
                className="inline-block border-2 border-white text-white px-12 py-5 font-bold uppercase text-sm tracking-[0.2em] hover:bg-white hover:text-[#E67E00] transition-colors text-center"
              >
                Request Access
              </Link>
            </div>
          </div>
        </section>
      </main>

      <FaqJsonLd faqs={HOMEPAGE_FAQS} />

      <SiteFooter dark />
    </div>
  );
}
