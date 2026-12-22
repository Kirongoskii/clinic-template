"use client";

import React, { useEffect, useState } from "react";
import { Menu, X, Sparkles, ArrowUpRight } from "lucide-react";
import { openConcierge } from "@/lib/clinic-data";

const NAV = [
  { href: "#treatments", label: "Treatments" },
  { href: "#explorer", label: "Care Explorer" },
  { href: "#specialists", label: "Specialists" },
  { href: "#estimator", label: "Estimator" },
  { href: "#visit", label: "Visit" },
];

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-3" aria-label="Lavington Dental & Medical home">
      <span className={`relative flex h-9 w-9 items-center justify-center rounded-full border ${dark ? "border-[#C5A46D]/70" : "border-[#132622]/30"}`}>
        <span className="absolute inset-[5px] rounded-full border border-[#C5A46D]/60 [transform:rotate(60deg)_scaleX(0.55)]" />
        <span className={`font-editorial text-[17px] leading-none ${dark ? "text-[#FAFBF9]" : "text-[#132622]"}`}>L</span>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-editorial text-[19px] tracking-[-0.01em] ${dark ? "text-[#FAFBF9]" : "text-[#132622]"}`}>Lavington</span>
        <span className={`mt-1 font-tabular text-[9px] uppercase tracking-[0.24em] ${dark ? "text-[#FAFBF9]/60" : "text-[#55635d]"}`}>Dental &amp; Medical</span>
      </span>
    </a>
  );
}

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || menu ? "border-b border-[#132622]/10 bg-[#FAFBF9]/92 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="group relative text-[13px] font-medium text-[#132622]/80 transition hover:text-[#132622]">
              {n.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#C5A46D] transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openConcierge()}
            className="hidden items-center gap-2 border border-[#132622]/20 px-3.5 py-2 text-[12px] font-medium text-[#132622] transition hover:border-[#C5A46D] sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
            AI Concierge
          </button>
          <a href="#book" className="hidden items-center gap-1.5 bg-[#132622] px-4 py-2 text-[12px] font-medium text-[#FAFBF9] transition hover:bg-[#4A6B5D] sm:inline-flex">
            Book Visit <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => openConcierge()}
            aria-label="Open AI Concierge"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#132622]/20 sm:hidden"
          >
            <Sparkles className="h-4 w-4 text-[#C5A46D]" />
          </button>
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label="Menu" className="inline-flex h-9 w-9 items-center justify-center border border-[#132622]/20 lg:hidden">
            {menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {menu && (
        <div className="animate-rise border-t border-[#132622]/10 bg-[#FAFBF9] px-5 pb-6 pt-3 lg:hidden">
          <div className="flex flex-col divide-y divide-[#132622]/10">
            {NAV.map((n, i) => (
              <a key={n.href} href={n.href} onClick={() => setMenu(false)} className="flex items-center justify-between py-3.5">
                <span className="font-editorial text-2xl">{n.label}</span>
                <span className="font-tabular text-[11px] text-[#55635d]">0{i + 1}</span>
              </a>
            ))}
            <a href="#book" onClick={() => setMenu(false)} className="mt-4 flex items-center justify-center gap-2 bg-[#132622] py-3.5 text-[13px] font-medium text-[#FAFBF9]">
              Book a Visit <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
