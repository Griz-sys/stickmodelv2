"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function HeroNav({ dark: alwaysDark = false }: { dark?: boolean }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);

  // Go dark while a section marked data-nav-dark is behind the nav (e.g. the 3D build section).
  useEffect(() => {
    const check = () => {
      const y = 32; // vertical middle of the 64px nav
      setOverDark(
        Array.from(document.querySelectorAll("[data-nav-dark]")).some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= y && r.bottom >= y;
        }),
      );
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const dark = alwaysDark || overDark;
  const header = dark
    ? "bg-zinc-950/60 backdrop-blur-md border-b border-white/10"
    : "bg-white border-b border-stone-100 shadow-sm";
  const link = dark ? "text-zinc-300 hover:text-white" : "text-stone-500 hover:text-stone-900";
  const mobileLink = dark ? "text-zinc-300" : "text-stone-600";
  const bar = dark ? "bg-white" : "bg-stone-800";
  const menu = dark ? "bg-zinc-950/95 border-white/10" : "bg-white border-stone-100";

  return (
    <header className={`${header} sticky top-0 z-[100] transition-colors duration-300`}>
      <nav className="max-w-[1440px] mx-auto px-6 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center shrink-0">
          <img src="/horizontal.svg" alt="StickModel" className="h-8 w-auto" />
        </Link>
        <div className="hidden md:flex items-center gap-10">
          {/* What We Do page disabled
          <Link
            href="/what-we-do"
            className={`${link} font-medium text-[13px] tracking-widest uppercase transition-colors`}
          >
            What We Do
          </Link>
          */}
          <Link
            href="/about"
            className={`${link} font-medium text-[13px] tracking-widest uppercase transition-colors`}
          >
            About
          </Link>
          <Link
            href="/pricing"
            className={`${link} font-medium text-[13px] tracking-widest uppercase transition-colors`}
          >
            Pricing
          </Link>
          <Link
            href="/blog"
            className={`${link} font-medium text-[13px] tracking-widest uppercase transition-colors`}
          >
            Blog
          </Link>
          <Link
            href="/faq"
            className={`${link} font-medium text-[13px] tracking-widest uppercase transition-colors`}
          >
            FAQ
          </Link>
          <Link
            href="/contact"
            className={`${link} font-medium text-[13px] tracking-widest uppercase transition-colors`}
          >
            Contact
          </Link>
          <Link
            href="/login"
            className="bg-[#E67E00] text-white px-6 py-2.5 font-bold text-[13px] tracking-widest uppercase hover:bg-[#d66c00] transition-colors"
          >
            Sign In
          </Link>
        </div>
        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span
            className={`block w-6 h-0.5 ${bar} transition-transform duration-200 ${
              mobileMenuOpen ? "rotate-45 translate-y-2" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 ${bar} transition-opacity duration-200 ${
              mobileMenuOpen ? "opacity-0" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 ${bar} transition-transform duration-200 ${
              mobileMenuOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </button>
      </nav>
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`md:hidden ${menu} border-t overflow-hidden`}
          >
            <div className="flex flex-col px-6 py-4 gap-4">
              {/* What We Do page disabled
              <Link
                href="/what-we-do"
                className={`${mobileLink} font-medium text-sm uppercase tracking-widest py-2`}
                onClick={() => setMobileMenuOpen(false)}
              >
                What We Do
              </Link>
              */}
              <Link
                href="/about"
                className={`${mobileLink} font-medium text-sm uppercase tracking-widest py-2`}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/pricing"
                className={`${mobileLink} font-medium text-sm uppercase tracking-widest py-2`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Pricing
              </Link>
              <Link
                href="/blog"
                className={`${mobileLink} font-medium text-sm uppercase tracking-widest py-2`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </Link>
              <Link
                href="/faq"
                className={`${mobileLink} font-medium text-sm uppercase tracking-widest py-2`}
                onClick={() => setMobileMenuOpen(false)}
              >
                FAQ
              </Link>
              <Link
                href="/contact"
                className={`${mobileLink} font-medium text-sm uppercase tracking-widest py-2`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </Link>
              <Link
                href="/login"
                className="bg-[#E67E00] text-white px-6 py-3 font-bold text-[13px] tracking-widest uppercase text-center hover:bg-[#d66c00] transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
