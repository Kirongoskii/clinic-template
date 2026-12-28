"use client";

import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { openConcierge } from "@/lib/clinic-data";

const NAV = [
  { href: "#treatments", label: "Treatments" },
  { href: "#explorer", label: "Departments" },
  { href: "#specialists", label: "Doctors" },
  { href: "#estimator", label: "Insurance" },
  { href: "#visit", label: "Visit us" },
];

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-3" aria-label="Lavington Dental & Medical home">
      <span className={`relative flex h-9 w-9 items-center justify-center rounded-full border ${dark ? "border-[#F0B49A]/70" : "border-[#163E39]/30"}`}>
        <span className={`font-editorial text-[17px] leading-none ${dark ? "text-[#FBF7F0]" : "text-[#163E39]"}`}>L</span>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-editorial text-[19px] tracking-[-0.01em] ${dark ? "text-[#FBF7F0]" : "text-[#163E39]"}`}>Lavington</span>
        <span className={`mt-1 text-[11px] font-medium ${dark ? "text-[#FBF7F0]/60" : "text-[#4F625C]"}`}>Dental &amp; Medical</span>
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
        scrolled || menu ? "border-b border-[#163E39]/10 bg-[#FBF7F0]" : "border-b border-[#163E39]/10 bg-[#FBF7F0]"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="group relative text-[14px] font-medium text-[#163E39]/80 transition hover:text-[#163E39]">
              {n.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#F0B49A] transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#book" className="hidden items-center rounded-full bg-[#163E39] px-5 py-2.5 text-[14px] font-medium text-[#FBF7F0] transition hover:bg-[#2F6B5F] sm:inline-flex">
            Book a visit
          </a>
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label="Menu" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#163E39]/20 lg:hidden">
            {menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {menu && (
        <div className="animate-rise border-t border-[#163E39]/10 bg-[#FBF7F0] px-5 pb-6 pt-3 lg:hidden">
          <div className="flex flex-col divide-y divide-[#163E39]/10">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setMenu(false)} className="flex items-center justify-between py-3.5">
                <span className="font-editorial text-2xl">{n.label}</span>
              </a>
            ))}
            <a href="#book" onClick={() => setMenu(false)} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#163E39] py-3.5 text-[14px] font-medium text-[#FBF7F0]">
              Book a visit
            </a>
            <button type="button" onClick={() => { setMenu(false); openConcierge(); }} className="mt-2 flex items-center justify-center rounded-full border border-[#163E39]/20 py-3 text-[14px] font-medium text-[#163E39]">
              Ask a question
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
