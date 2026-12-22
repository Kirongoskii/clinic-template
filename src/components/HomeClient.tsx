"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import SiteHeader, { Logo } from "@/components/SiteHeader";
import AiConcierge from "@/components/AiConcierge";
import {
  CLINIC,
  COVER_TIERS,
  DEPARTMENTS,
  INSURERS,
  PREFILL_EVENT,
  SPECIALISTS,
  TIME_SLOTS,
  TREATMENTS,
  departmentById,
  estimateOutOfPocket,
  formatKsh,
  openConcierge,
  requestBooking,
  specialistForDepartment,
  type BookingPrefill,
  type CoverTierId,
  type DepartmentId,
} from "@/lib/clinic-data";

const CareExplorer3D = dynamic(() => import("@/components/CareExplorer3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-48 w-48 rounded-full border border-[#C5A46D]/60 animate-spin-slow" />
    </div>
  ),
});

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const tz = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return tz.toISOString().slice(0, 10);
}

function nextOpenDay() {
  // Sunday closed → Monday
  const d = new Date();
  return d.getDay() === 0 ? todayISO(1) : todayISO(0);
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`flex items-center gap-3 font-tabular text-[10.5px] uppercase tracking-[0.26em] ${dark ? "text-[#C5A46D]" : "text-[#4A6B5D]"}`}>
      <span className="inline-block h-px w-8 bg-[#C5A46D]" />
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                 */
/* ------------------------------------------------------------------ */
function Hero() {
  const [dept, setDept] = useState<DepartmentId>("cosmetic");
  const [specialist, setSpecialist] = useState(specialistForDepartment("cosmetic").name);
  const [day, setDay] = useState("");

  useEffect(() => {
    setDay(nextOpenDay());
  }, []);

  const onDept = (id: DepartmentId) => {
    setDept(id);
    setSpecialist(specialistForDepartment(id).name);
  };

  return (
    <section id="top" className="relative flex flex-col bg-[#FAFBF9] pt-16 lg:h-[100svh] lg:min-h-[540px]">
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-12">
        {/* Copy */}
        <div className="relative order-2 flex flex-col justify-between px-5 pb-6 pt-7 md:px-10 lg:order-1 lg:col-span-6 lg:min-h-0 lg:pb-5 lg:pt-6">
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-px bg-[#132622]/10 lg:block" />
          <div className="animate-rise flex flex-nowrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 whitespace-nowrap border border-[#132622]/15 bg-white px-3 py-1.5 font-tabular text-[10px] uppercase tracking-[0.14em] text-[#132622] sm:text-[10.5px]">
              <span className="relative flex h-2 w-2">
                <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-[#4A6B5D]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4A6B5D]" />
              </span>
              Open Today · Same-Day Slots Available
            </span>
            <span className="hidden whitespace-nowrap font-tabular text-[10.5px] uppercase tracking-[0.2em] text-[#55635d] xl:inline">Lavington · Nairobi</span>
          </div>

          <div className="py-6 lg:py-3">
            <div className="animate-rise-1">
              <Eyebrow>Private Specialist Studio · Est. Nairobi</Eyebrow>
            </div>
            <h1 className="animate-rise-2 mt-4 font-editorial text-[clamp(3rem,7.4vw,6.6rem)] leading-[0.9] tracking-[-0.025em] text-[#132622] lg:text-[clamp(3rem,min(6.2vw,11.5svh),6.2rem)]">
              Considered care,
              <br />
              <span className="italic text-[#4A6B5D]">precisely</span> delivered.
            </h1>
            <p className="animate-rise-3 mt-5 max-w-lg text-[15px] leading-relaxed text-[#3d4d47] md:text-base">
              Specialist dentistry, clear aligners, executive health diagnostics and dermatology — in a calm, sunlit studio on James Gichuru Road, with transparent KSh fees and SHA/SHIF &amp; private insurance.
            </p>
            <div className="animate-rise-3 mt-6 flex flex-wrap items-center gap-3 max-sm:[&>a]:flex-1 max-sm:[&>a]:justify-center max-sm:[&>a]:whitespace-nowrap max-sm:[&>a]:px-3">
              <a href="#book" className="group inline-flex items-center gap-3 bg-[#132622] px-6 py-3.5 text-[13px] font-medium text-[#FAFBF9] transition hover:bg-[#4A6B5D]">
                Book an Appointment
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#explorer" className="inline-flex items-center gap-2 border border-[#132622]/25 px-5 py-3.5 text-[13px] font-medium text-[#132622] transition hover:border-[#C5A46D]">
                Explore Care in 3D
              </a>
            </div>
          </div>

          <dl className="animate-rise-3 grid grid-cols-3 divide-x divide-[#132622]/10 border-y border-[#132622]/10">
            {[
              ["4", "Specialist departments"],
              ["KSh 3,000", "Consultations from"],
              ["SHA · 6", "Insurers accepted"],
            ].map(([v, l]) => (
              <div key={l} className="px-3 py-3 first:pl-0">
                <dt className="font-editorial text-[26px] leading-none text-[#132622] md:text-[30px]">{v}</dt>
                <dd className="mt-1.5 font-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#55635d]">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Photography */}
        <div className="relative order-1 h-[34svh] min-h-[250px] overflow-hidden lg:order-2 lg:col-span-6 lg:h-auto lg:min-h-0">
          <Image
            src="/images/hero-clinic.webp"
            alt="Sunlit reception lounge at Lavington Dental & Medical with a curved travertine desk and garden windows"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="animate-kenburns object-cover object-[62%_50%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#132622]/55 via-transparent to-transparent lg:from-[#132622]/35" />
          <div className="absolute left-5 top-5 hidden border border-[#FAFBF9]/40 bg-[#FAFBF9]/10 px-3 py-1.5 font-tabular text-[10px] uppercase tracking-[0.22em] text-[#FAFBF9] backdrop-blur-md md:block">
            Fig. 01 — Reception Lounge
          </div>
          <div className="animate-float absolute bottom-4 right-4 w-[190px] border border-[#FAFBF9]/30 bg-[#132622]/70 p-4 text-[#FAFBF9] backdrop-blur-md md:bottom-8 md:right-8 md:w-[240px]">
            <p className="font-tabular text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">Next available</p>
            <p className="mt-1 font-editorial text-[24px] leading-none md:text-[28px]">Today · 2:00 PM</p>
            <p className="mt-2 text-[12px] text-[#FAFBF9]/75">Dr. Amina Hassan · Restorative Dentistry</p>
          </div>
        </div>
      </div>

      {/* Instant appointment strip */}
      <div className="relative z-10 bg-[#132622] text-[#FAFBF9]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 md:grid-cols-[auto_1fr_1fr_1fr_auto] md:items-stretch">
          <div className="col-span-2 flex items-center gap-3 border-b border-[#FAFBF9]/10 px-5 py-3 md:col-span-1 md:border-b-0 md:border-r md:px-8 md:py-0">
            <CalendarCheck className="h-4 w-4 text-[#C5A46D]" />
            <span className="font-tabular text-[10.5px] uppercase tracking-[0.22em]">Instant Appointment</span>
          </div>
          <label className="flex flex-col justify-center border-b border-r border-[#FAFBF9]/10 px-5 py-3 md:border-b-0 md:px-6">
            <span className="font-tabular text-[9.5px] uppercase tracking-[0.2em] text-[#FAFBF9]/55">Department</span>
            <select
              value={dept}
              onChange={(e) => onDept(e.target.value as DepartmentId)}
              className="mt-1 w-full appearance-none bg-transparent text-[14px] text-[#FAFBF9] outline-none [&>option]:text-[#132622]"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.short}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col justify-center border-b border-[#FAFBF9]/10 px-5 py-3 md:border-b-0 md:border-r md:px-6">
            <span className="font-tabular text-[9.5px] uppercase tracking-[0.2em] text-[#FAFBF9]/55">Specialist</span>
            <select
              value={specialist}
              onChange={(e) => setSpecialist(e.target.value)}
              className="mt-1 w-full appearance-none bg-transparent text-[14px] text-[#FAFBF9] outline-none [&>option]:text-[#132622]"
            >
              {SPECIALISTS.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="col-span-2 flex flex-col justify-center border-b border-[#FAFBF9]/10 px-5 py-3 md:col-span-1 md:border-b-0 md:border-r md:px-6">
            <span className="font-tabular text-[9.5px] uppercase tracking-[0.2em] text-[#FAFBF9]/55">Preferred Day</span>
            <input
              type="date"
              value={day}
              min={todayISO(0)}
              onChange={(e) => setDay(e.target.value)}
              className="mt-1 w-full bg-transparent font-tabular text-[14px] text-[#FAFBF9] outline-none [color-scheme:dark]"
            />
          </label>
          <button
            type="button"
            onClick={() => requestBooking({ department: dept, specialist, date: day || undefined })}
            className="group col-span-2 flex items-center justify-center gap-3 bg-[#C5A46D] px-8 py-4 text-[13px] font-semibold text-[#132622] transition hover:bg-[#DCC493] md:col-span-1"
          >
            Book Visit
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Marquee                                                              */
/* ------------------------------------------------------------------ */
function Marquee() {
  const items = [
    "Cosmetic & Restorative Dentistry",
    "Clear Aligners",
    "Executive Health Screens",
    "Dermatology & Aesthetics",
    "Same-Day Emergency Slots",
    "SHA / SHIF Accepted",
    "Family Medicine",
  ];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-b border-[#132622]/10 bg-[#FAFBF9] py-5">
      <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className={`font-editorial text-[30px] leading-none md:text-[40px] ${i % 2 ? "italic text-[#4A6B5D]" : "text-[#132622]"}`}>{t}</span>
            <span className="h-2 w-2 rotate-45 bg-[#C5A46D]" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Treatments                                                           */
/* ------------------------------------------------------------------ */
function Treatments() {
  const [filter, setFilter] = useState<DepartmentId | "all">("all");
  const list = TREATMENTS.filter((t) => filter === "all" || t.department === filter);

  return (
    <section id="treatments" className="bg-porcelain-grid bg-[#FAFBF9] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid gap-8 border-b border-[#132622]/15 pb-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow>01 — Treatment Menu</Eyebrow>
            <h2 className="mt-5 font-editorial text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95] tracking-[-0.02em]">
              Transparent care,
              <br />
              <span className="italic text-[#4A6B5D]">priced in KSh.</span>
            </h2>
          </div>
          <div className="md:col-span-5">
            <p className="max-w-md text-[15px] leading-relaxed text-[#3d4d47]">
              Every fee is published before you sit down. Your specialist confirms a written treatment plan, and our front desk checks your insurance or SHA/SHIF benefits in advance.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {INSURERS.map((i) => (
                <span key={i} className="border border-[#132622]/15 bg-white px-2.5 py-1 font-tabular text-[10px] uppercase tracking-[0.14em] text-[#132622]">
                  {i}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="no-scrollbar reveal mt-8 flex gap-2 overflow-x-auto pb-1">
          {[{ id: "all" as const, short: "All Treatments", index: "00" }, ...DEPARTMENTS].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setFilter(d.id)}
              className={`flex shrink-0 items-center gap-2 border px-4 py-2.5 text-[12.5px] font-medium transition ${
                filter === d.id ? "border-[#132622] bg-[#132622] text-[#FAFBF9]" : "border-[#132622]/15 bg-white text-[#132622] hover:border-[#C5A46D]"
              }`}
            >
              <span className={`font-tabular text-[10px] ${filter === d.id ? "text-[#C5A46D]" : "text-[#55635d]"}`}>{d.index}</span>
              {d.short}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <ol className="divide-y divide-[#132622]/10 border-y border-[#132622]/15 lg:col-span-8">
            {list.map((t, i) => {
              const d = departmentById(t.department);
              return (
                <li key={t.id} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-white md:gap-6 md:px-3">
                  <span className="font-tabular text-[11px] text-[#C5A46D]">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <p className="font-editorial text-[22px] leading-tight text-[#132622] md:text-[26px]">{t.name}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#55635d]">
                      <span>{d.short}</span>
                      <span className="h-1 w-1 rounded-full bg-[#C5A46D]" />
                      <span className="inline-flex items-center gap-1 font-tabular">
                        <Clock className="h-3 w-3" /> {t.duration}
                      </span>
                      <span className="hidden sm:inline">· {t.note}</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="font-tabular text-[13px] text-[#132622] md:text-[15px]">
                      {t.fromPrice && <span className="text-[#55635d]">from </span>}
                      {formatKsh(t.priceKsh)}
                    </span>
                    <button
                      type="button"
                      onClick={() => requestBooking({ department: t.department, treatmentId: t.id, notes: `Interested in: ${t.name}` })}
                      className="inline-flex items-center gap-1 font-tabular text-[10px] uppercase tracking-[0.16em] text-[#4A6B5D] transition hover:text-[#132622]"
                    >
                      Book <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <aside className="reveal lg:col-span-4">
            <div className="group relative aspect-[4/3] overflow-hidden lg:aspect-[4/5]">
              <Image src="/images/dental-suite.webp" alt="Minimalist dental treatment suite with walnut cabinetry" fill sizes="(max-width: 1024px) 100vw, 33vw" className="img-zoom object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#132622]/80 to-transparent p-5 text-[#FAFBF9]">
                <p className="font-tabular text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">Suite 02</p>
                <p className="mt-1 font-editorial text-2xl">Walnut &amp; daylight dental suite</p>
              </div>
            </div>
            <div className="border border-t-0 border-[#132622]/10 bg-white p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4A6B5D]" />
                <p className="text-[13px] leading-relaxed text-[#3d4d47]">
                  Sterilisation to international standards, digital low-dose imaging, and unhurried appointments — never double-booked.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3D Care Explorer                                                     */
/* ------------------------------------------------------------------ */
function Explorer({ active, setActive }: { active: DepartmentId; setActive: (d: DepartmentId) => void }) {
  const d = departmentById(active);
  const s = specialistForDepartment(active);
  return (
    <section id="explorer" className="relative overflow-hidden bg-[#F1F3EF] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>02 — 3D Care Explorer</Eyebrow>
            <h2 className="mt-5 font-editorial text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95] tracking-[-0.02em]">
              Four disciplines.
              <br />
              <span className="italic text-[#4A6B5D]">One studio.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-[#3d4d47]">
            Select an orbiting care node — or drag to rotate the sculpture. Your choice syncs straight into the appointment scheduler.
          </p>
        </div>

        <div className="reveal mt-10 grid border border-[#132622]/12 bg-[#FAFBF9] lg:grid-cols-12">
          <div className="relative h-[380px] border-b border-[#132622]/10 sm:h-[460px] lg:col-span-7 lg:h-[600px] lg:border-b-0 lg:border-r">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(197,164,109,0.16),transparent_60%)]" />
            <div className="pointer-events-none absolute left-5 top-5 font-tabular text-[10px] uppercase tracking-[0.22em] text-[#55635d]">Care Orbit · Interactive</div>
            <div className="pointer-events-none absolute bottom-5 left-5 font-tabular text-[10px] uppercase tracking-[0.22em] text-[#55635d]">Drag to rotate</div>
            <CareExplorer3D activeId={active} onSelect={setActive} />
          </div>

          <div className="flex flex-col lg:col-span-5">
            <div className="grid grid-cols-2 border-b border-[#132622]/10">
              {DEPARTMENTS.map((dep, i) => (
                <button
                  key={dep.id}
                  type="button"
                  onClick={() => setActive(dep.id)}
                  className={`flex items-start gap-3 border-[#132622]/10 px-4 py-4 text-left transition md:px-6 ${i % 2 === 0 ? "border-r" : ""} ${
                    i < 2 ? "border-b" : ""
                  } ${active === dep.id ? "bg-[#132622] text-[#FAFBF9]" : "hover:bg-white"}`}
                >
                  <span className={`font-tabular text-[11px] ${active === dep.id ? "text-[#C5A46D]" : "text-[#55635d]"}`}>{dep.index}</span>
                  <span className="text-[13px] font-medium leading-snug">{dep.short}</span>
                </button>
              ))}
            </div>

            <div key={active} className="animate-rise flex flex-1 flex-col justify-between p-6 md:p-8">
              <div>
                <p className="font-tabular text-[10.5px] uppercase tracking-[0.24em] text-[#C5A46D]">Discipline {d.index}</p>
                <h3 className="mt-3 font-editorial text-[34px] leading-[1] tracking-[-0.01em] md:text-[42px]">{d.name}</h3>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#3d4d47]">{d.description}</p>
                <dl className="mt-6 divide-y divide-[#132622]/10 border-y border-[#132622]/10">
                  {[
                    ["Typical visit", d.duration],
                    ["Lead specialist", s.name],
                    ["Consultation", formatKsh(d.consultFee)],
                    ["Clinic days", s.days],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between py-3">
                      <dt className="font-tabular text-[10.5px] uppercase tracking-[0.18em] text-[#55635d]">{k}</dt>
                      <dd className={`text-[14px] font-medium ${k === "Consultation" ? "font-tabular" : ""}`}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => requestBooking({ department: d.id, specialist: s.name })}
                  className="group inline-flex items-center gap-2 bg-[#132622] px-5 py-3 text-[13px] font-medium text-[#FAFBF9] transition hover:bg-[#4A6B5D]"
                >
                  Book {d.short} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button type="button" onClick={() => openConcierge(`Tell me about ${d.name}`)} className="inline-flex items-center gap-2 border border-[#132622]/20 px-5 py-3 text-[13px] font-medium">
                  <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" /> Ask Concierge
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Specialists (dark chapter)                                           */
/* ------------------------------------------------------------------ */
function Specialists() {
  return (
    <section id="specialists" className="bg-eucalyptus-grid py-20 text-[#FAFBF9] md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow dark>03 — Specialist Directory</Eyebrow>
            <h2 className="mt-5 font-editorial text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.95] tracking-[-0.02em]">
              The clinicians
              <br />
              <span className="italic text-[#C5A46D]">who know you.</span>
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[#FAFBF9]/70">
              Four Kenyan specialists, each leading one discipline — so you see the same clinician from consultation to follow-up.
            </p>
            <div className="group relative mt-8 hidden aspect-[4/3] overflow-hidden lg:block">
              <Image src="/images/consultation-room.webp" alt="Specialist doctor consulting calmly with a patient" fill sizes="33vw" className="img-zoom object-cover" />
            </div>
          </div>

          <div className="lg:col-span-8">
            <ul className="border-t border-[#FAFBF9]/15">
              {SPECIALISTS.map((s, i) => {
                const d = departmentById(s.department);
                return (
                  <li key={s.id} className="reveal group grid grid-cols-[auto_1fr] gap-5 border-b border-[#FAFBF9]/15 py-7 transition-colors hover:bg-[#FAFBF9]/[0.03] md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:px-3">
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#C5A46D]/50 md:h-20 md:w-20">
                      <span className="absolute inset-[6px] rounded-full border border-[#FAFBF9]/10 transition-transform duration-700 group-hover:rotate-45" />
                      <span className="font-editorial text-[26px] text-[#C5A46D]">{s.initials}</span>
                    </div>
                    <div>
                      <p className="font-tabular text-[10px] uppercase tracking-[0.2em] text-[#FAFBF9]/50">0{i + 1} · {d.short}</p>
                      <h3 className="mt-1.5 font-editorial text-[30px] leading-none md:whitespace-nowrap md:text-[32px] lg:text-[36px]">{s.name}</h3>
                      <p className="mt-2 text-[12.5px] text-[#FAFBF9]/60">{s.credentials}</p>
                      <p className="mt-3 text-[14px] text-[#FAFBF9]/85">{s.focus}</p>
                      <p className="mt-1.5 font-tabular text-[11px] uppercase tracking-[0.14em] text-[#C5A46D]">
                        {s.days} · {s.years}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => requestBooking({ department: s.department, specialist: s.name })}
                      className="col-span-2 inline-flex items-center justify-center gap-2 whitespace-nowrap border border-[#FAFBF9]/25 px-4 py-2.5 text-[12px] font-medium transition hover:border-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#132622] md:col-span-1"
                    >
                      Book with {s.name.split(" ")[1]} {s.name.split(" ")[2]} <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Estimator                                                            */
/* ------------------------------------------------------------------ */
function Estimator({ onTier }: { onTier: (t: CoverTierId) => void }) {
  const [treatmentId, setTreatmentId] = useState("t07");
  const [tier, setTier] = useState<CoverTierId>("comprehensive");
  const treatment = TREATMENTS.find((t) => t.id === treatmentId) ?? TREATMENTS[0];
  const dept = departmentById(treatment.department);
  const est = estimateOutOfPocket(treatment.priceKsh, tier, treatment.department);
  const tierInfo = COVER_TIERS.find((c) => c.id === tier)!;

  useEffect(() => onTier(tier), [tier, onTier]);

  return (
    <section id="estimator" className="bg-[#FAFBF9] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Eyebrow>04 — Treatment &amp; Insurance Estimator</Eyebrow>
            <h2 className="mt-5 font-editorial text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.95] tracking-[-0.02em]">
              Know your out-of-pocket
              <br />
              <span className="italic text-[#4A6B5D]">before you arrive.</span>
            </h2>
          </div>
          <p className="text-[14px] leading-relaxed text-[#55635d] md:col-span-4">
            Illustrative cover rates for this template. Final benefits are confirmed with your insurer or SHA/SHIF before treatment.
          </p>
        </div>

        <div className="reveal mt-10 grid border border-[#132622]/12 lg:grid-cols-12">
          <div className="space-y-8 p-6 md:p-10 lg:col-span-7">
            <div>
              <p className="font-tabular text-[10.5px] uppercase tracking-[0.22em] text-[#55635d]">Step 1 · Choose treatment</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {TREATMENTS.filter((t) => t.id !== "t01" && t.id !== "t09").map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTreatmentId(t.id)}
                    className={`flex items-center justify-between gap-3 border px-4 py-3 text-left transition ${
                      treatmentId === t.id ? "border-[#132622] bg-[#132622] text-[#FAFBF9]" : "border-[#132622]/12 bg-white hover:border-[#C5A46D]"
                    }`}
                  >
                    <span className="text-[13px] font-medium leading-snug">{t.name}</span>
                    <span className={`shrink-0 font-tabular text-[11px] ${treatmentId === t.id ? "text-[#C5A46D]" : "text-[#55635d]"}`}>{formatKsh(t.priceKsh)}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-tabular text-[10.5px] uppercase tracking-[0.22em] text-[#55635d]">Step 2 · Insurance cover</p>
              <div className="mt-4 grid gap-2 md:grid-cols-3">
                {COVER_TIERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setTier(c.id)}
                    className={`border p-4 text-left transition ${tier === c.id ? "border-[#C5A46D] bg-[#F1F3EF]" : "border-[#132622]/12 bg-white hover:border-[#C5A46D]/60"}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold leading-snug">{c.label}</span>
                      {tier === c.id && <Check className="h-4 w-4 shrink-0 text-[#4A6B5D]" />}
                    </span>
                    <span className="mt-2 block text-[11.5px] leading-snug text-[#55635d]">{c.note}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-[#132622] p-6 text-[#FAFBF9] md:p-10 lg:col-span-5">
            <div>
              <p className="font-tabular text-[10.5px] uppercase tracking-[0.22em] text-[#C5A46D]">Your estimate</p>
              <p className="mt-4 font-editorial text-[28px] leading-tight">{treatment.name}</p>
              <p className="mt-1 text-[13px] text-[#FAFBF9]/60">
                {dept.short} · {treatment.duration}
              </p>

              <dl className="mt-8 divide-y divide-[#FAFBF9]/12 border-y border-[#FAFBF9]/12">
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[13px] text-[#FAFBF9]/70">Studio fee</dt>
                  <dd className="font-tabular text-[15px]">{formatKsh(treatment.priceKsh)}</dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[13px] text-[#FAFBF9]/70">Cover · {tierInfo.label}</dt>
                  <dd className="font-tabular text-[15px] text-[#C5A46D]">
                    − {formatKsh(est.covered)} <span className="text-[#FAFBF9]/50">({Math.round(est.rate * 100)}%)</span>
                  </dd>
                </div>
              </dl>

              <div className="mt-6 h-1.5 w-full bg-[#FAFBF9]/10">
                <div key={`${treatmentId}-${tier}`} className="animate-bar h-full bg-[#C5A46D]" style={{ width: `${Math.max(4, (est.outOfPocket / treatment.priceKsh) * 100)}%` }} />
              </div>

              <p className="mt-6 font-tabular text-[10.5px] uppercase tracking-[0.22em] text-[#FAFBF9]/55">Estimated out-of-pocket</p>
              <p key={`v-${treatmentId}-${tier}`} className="animate-rise mt-2 font-editorial text-[56px] leading-none tracking-[-0.02em] md:text-[68px]">
                {formatKsh(est.outOfPocket)}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                requestBooking({
                  department: treatment.department,
                  treatmentId: treatment.id,
                  cover: tier,
                  specialist: specialistForDepartment(treatment.department).name,
                  notes: `Estimate: ${treatment.name} · ${tierInfo.label} · out-of-pocket ${formatKsh(est.outOfPocket)}`,
                })
              }
              className="group mt-8 inline-flex items-center justify-center gap-3 bg-[#C5A46D] px-6 py-4 text-[13px] font-semibold text-[#132622] transition hover:bg-[#DCC493]"
            >
              Book with this estimate <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Booking                                                              */
/* ------------------------------------------------------------------ */
interface BookingResult {
  ref_code: string;
  whatsappUrl: string;
  appointment: { department: string; specialist: string | null; appointment_date: string; time_slot: string };
}

function Booking({ explorerDept }: { explorerDept: DepartmentId }) {
  const [department, setDepartment] = useState<DepartmentId>("cosmetic");
  const [specialist, setSpecialist] = useState(specialistForDepartment("cosmetic").name);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("10:00 AM");
  const [cover, setCover] = useState("Cash / M-Pesa");
  const [treatmentId, setTreatmentId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BookingResult | null>(null);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const syncedDept = departmentById(explorerDept);

  useEffect(() => {
    setDate(nextOpenDay());
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const p = (e as CustomEvent<BookingPrefill>).detail || {};
      if (p.department) {
        setDepartment(p.department);
        setSpecialist(p.specialist || specialistForDepartment(p.department).name);
      } else if (p.specialist) {
        setSpecialist(p.specialist);
      }
      if (p.date) setDate(p.date);
      if (p.slot) setSlot(p.slot);
      if (p.cover) {
        const tier = COVER_TIERS.find((c) => c.id === p.cover);
        if (tier) setCover(tier.providerValue);
      }
      if (p.treatmentId) setTreatmentId(p.treatmentId);
      if (p.notes) setNotes(p.notes);
      setResult(null);
    };
    window.addEventListener(PREFILL_EVENT, handler);
    return () => window.removeEventListener(PREFILL_EVENT, handler);
  }, []);

  // Live slot availability for the chosen date
  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    fetch("/api/appointments")
      .then((r) => r.json())
      .then((j) => {
        if (cancelled) return;
        const taken = (j.appointments || [])
          .filter((a: { appointment_date: string; specialist: string; status: string }) => a.appointment_date === date && a.specialist === specialist && a.status !== "Cancelled")
          .map((a: { time_slot: string }) => a.time_slot.replace(/\s*EAT$/, ""));
        setBookedSlots(taken);
      })
      .catch(() => setBookedSlots([]));
    return () => {
      cancelled = true;
    };
  }, [date, specialist, result]);

  const treatment = TREATMENTS.find((t) => t.id === treatmentId);
  const estimate = useMemo(() => {
    if (!treatment) return departmentById(department).consultFee;
    const tier: CoverTierId = cover.includes("SHA") ? "shif" : cover === "Cash / M-Pesa" ? "cash" : "comprehensive";
    return estimateOutOfPocket(treatment.priceKsh, tier, treatment.department).outOfPocket;
  }, [treatment, cover, department]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !phone.trim()) {
      setError("Please enter your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: name,
          phone,
          email,
          department: departmentById(department).name,
          specialist,
          appointment_date: date,
          time_slot: slot,
          insurance_provider: cover,
          estimated_ksh: estimate,
          treatment_id: treatmentId,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not book your appointment.");
      setResult(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book your appointment.");
    } finally {
      setSubmitting(false);
    }
  }

  const field = "mt-2 w-full border border-[#132622]/15 bg-white px-3.5 py-3 text-[14px] text-[#132622] outline-none transition focus:border-[#4A6B5D]";
  const label = "font-tabular text-[10px] uppercase tracking-[0.2em] text-[#55635d]";

  return (
    <section id="book" className="bg-[#F1F3EF] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid border border-[#132622]/12 bg-[#FAFBF9] lg:grid-cols-12">
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#132622] p-6 text-[#FAFBF9] md:p-10 lg:col-span-4">
            <div>
              <Eyebrow dark>05 — Appointment Scheduler</Eyebrow>
              <h2 className="mt-5 font-editorial text-[clamp(2.5rem,4.4vw,4.2rem)] leading-[0.95] tracking-[-0.02em]">
                Reserve your
                <br />
                <span className="italic text-[#C5A46D]">visit.</span>
              </h2>
              <p className="mt-5 text-[14.5px] leading-relaxed text-[#FAFBF9]/70">
                Instant booking reference and WhatsApp confirmation. Our care desk confirms insurance details before your appointment.
              </p>
            </div>
            <div className="mt-8 space-y-4 border-t border-[#FAFBF9]/15 pt-6 text-[13.5px]">
              <p className="flex items-center gap-3"><MapPin className="h-4 w-4 text-[#C5A46D]" /> {CLINIC.address}</p>
              <p className="flex items-center gap-3"><Clock className="h-4 w-4 text-[#C5A46D]" /> {CLINIC.hours}</p>
              <a href={`tel:+${CLINIC.whatsapp}`} className="flex items-center gap-3"><Phone className="h-4 w-4 text-[#C5A46D]" /> {CLINIC.phone}</a>
              <div className="mt-4 border border-[#C5A46D]/40 p-4">
                <p className="font-tabular text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">Synced from 3D Care Explorer</p>
                <p className="mt-1.5 font-editorial text-2xl">{syncedDept.short}</p>
                <button
                  type="button"
                  onClick={() => {
                    setDepartment(explorerDept);
                    setSpecialist(specialistForDepartment(explorerDept).name);
                    setTreatmentId(undefined);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 font-tabular text-[10.5px] uppercase tracking-[0.16em] text-[#FAFBF9]/80 hover:text-[#C5A46D]"
                >
                  Use this discipline <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-10 lg:col-span-8">
            {result ? (
              <div className="animate-rise flex h-full flex-col justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#4A6B5D] text-[#FAFBF9]">
                  <Check className="h-6 w-6" />
                </span>
                <p className="mt-6 font-tabular text-[10.5px] uppercase tracking-[0.22em] text-[#55635d]">Appointment requested</p>
                <p className="mt-2 font-editorial text-[56px] leading-none tracking-[-0.02em] md:text-[72px]">{result.ref_code}</p>
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#3d4d47]">
                  Thank you, {name}. Your visit for <strong>{result.appointment.department}</strong> with {result.appointment.specialist} is requested for{" "}
                  <span className="font-tabular">{result.appointment.appointment_date}</span> at <span className="font-tabular">{result.appointment.time_slot}</span>.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#132622] px-6 py-3.5 text-[13px] font-medium text-[#FAFBF9] transition hover:bg-[#4A6B5D]">
                    <MessageCircle className="h-4 w-4" /> Confirm on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setName("");
                      setPhone("");
                      setEmail("");
                      setNotes("");
                    }}
                    className="border border-[#132622]/20 px-6 py-3.5 text-[13px] font-medium"
                  >
                    Book another visit
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-6">
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="block">
                    <span className={label}>Department</span>
                    <select
                      value={department}
                      onChange={(e) => {
                        const id = e.target.value as DepartmentId;
                        setDepartment(id);
                        setSpecialist(specialistForDepartment(id).name);
                        setTreatmentId(undefined);
                      }}
                      className={field + " pr-9"}
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.short}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className={label}>Specialist</span>
                    <select value={specialist} onChange={(e) => setSpecialist(e.target.value)} className={field + " pr-9"}>
                      {SPECIALISTS.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className={label}>Preferred Date</span>
                    <input type="date" required value={date} min={todayISO(0)} onChange={(e) => setDate(e.target.value)} className={`${field} font-tabular`} />
                  </label>
                  <label className="block">
                    <span className={label}>Insurance / Payment</span>
                    <select value={cover} onChange={(e) => setCover(e.target.value)} className={field + " pr-9"}>
                      {["Cash / M-Pesa", "SHA / SHIF", "AAR Insurance", "Jubilee Insurance", "Britam", "CIC Insurance", "APA Insurance", "Jubilee / AAR / Britam Comprehensive"].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div>
                  <span className={label}>Time Slot · EAT</span>
                  <div className="mt-2 grid grid-cols-3 gap-2 md:grid-cols-6">
                    {TIME_SLOTS.map((s) => {
                      const taken = bookedSlots.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={taken}
                          onClick={() => setSlot(s)}
                          className={`border py-3 font-tabular text-[12.5px] transition ${
                            slot === s
                              ? "border-[#132622] bg-[#132622] text-[#FAFBF9]"
                              : taken
                                ? "cursor-not-allowed border-[#132622]/10 bg-[#F1F3EF] text-[#55635d]/50 line-through"
                                : "border-[#132622]/15 bg-white text-[#132622] hover:border-[#C5A46D]"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  <label className="block">
                    <span className={label}>Full Name</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Achieng Otieno" className={field + " pr-9"} />
                  </label>
                  <label className="block">
                    <span className={label}>Phone / WhatsApp</span>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+254 7XX XXX XXX" className={`${field} font-tabular`} />
                  </label>
                  <label className="block">
                    <span className={label}>Email (optional)</span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field + " pr-9"} />
                  </label>
                </div>

                <label className="block">
                  <span className={label}>Notes for your clinician (optional)</span>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Symptoms, preferences or questions" className={`${field} resize-none`} />
                </label>

                {error && <p className="border-l-2 border-[#C5A46D] bg-[#F1F3EF] px-4 py-2 text-[13px]">{error}</p>}

                <div className="flex flex-col gap-4 border-t border-[#132622]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className={label}>{treatment ? `Estimated · ${treatment.name}` : "Consultation fee"}</p>
                    <p className="mt-1 font-tabular text-[20px]">{formatKsh(estimate)}</p>
                  </div>
                  <button type="submit" disabled={submitting} className="group inline-flex items-center justify-center gap-3 bg-[#132622] px-8 py-4 text-[13px] font-medium text-[#FAFBF9] transition hover:bg-[#4A6B5D] disabled:opacity-60">
                    {submitting ? "Reserving…" : "Confirm Appointment"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Visit + Footer                                                       */
/* ------------------------------------------------------------------ */
function Visit() {
  return (
    <section id="visit" className="relative overflow-hidden">
      <div className="relative min-h-[560px] md:min-h-[640px]">
        <Image src="/images/wellness-lounge.webp" alt="Calm patient recovery and herbal tea lounge" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#132622]/85 via-[#132622]/55 to-[#132622]/10" />
        <div className="relative mx-auto flex min-h-[560px] max-w-[1440px] items-center px-5 py-20 md:min-h-[640px] md:px-10">
          <div className="reveal max-w-xl text-[#FAFBF9]">
            <Eyebrow dark>06 — Visit the Studio</Eyebrow>
            <h2 className="mt-5 font-editorial text-[clamp(2.8rem,5.6vw,5.4rem)] leading-[0.92] tracking-[-0.02em]">
              Recover slowly,
              <br />
              <span className="italic text-[#C5A46D]">with herbal tea.</span>
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#FAFBF9]/80">
              Every visit ends in our garden-facing recovery lounge. Unhurried, private, and designed so leaving the dentist feels like leaving a retreat.
            </p>
            <div className="mt-8 grid gap-4 border-t border-[#FAFBF9]/20 pt-6 text-[14px] sm:grid-cols-2">
              <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" /> {CLINIC.address}</p>
              <p className="flex items-start gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" /> {CLINIC.hours}</p>
              <a href={`mailto:${CLINIC.email}`} className="flex items-start gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" /> {CLINIC.email}</a>
              <a href={`https://wa.me/${CLINIC.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" /> WhatsApp {CLINIC.phone}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#132622] text-[#FAFBF9]">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-16 md:px-10 md:pt-20">
        <div className="grid gap-10 border-b border-[#FAFBF9]/12 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo dark />
            <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-[#FAFBF9]/65">
              A private specialist dental, aesthetics and family medical studio in Lavington, Nairobi.
            </p>
            <button type="button" onClick={() => openConcierge()} className="mt-6 inline-flex items-center gap-2 border border-[#C5A46D]/60 px-4 py-2.5 text-[12.5px] font-medium text-[#FAFBF9] transition hover:bg-[#C5A46D] hover:text-[#132622]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" /> Chat with the AI Patient Concierge
            </button>
          </div>
          <div className="md:col-span-3">
            <p className="font-tabular text-[10px] uppercase tracking-[0.22em] text-[#C5A46D]">Explore</p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#FAFBF9]/75">
              <li><a href="#treatments" className="hover:text-[#C5A46D]">Treatment Menu</a></li>
              <li><a href="#explorer" className="hover:text-[#C5A46D]">3D Care Explorer</a></li>
              <li><a href="#specialists" className="hover:text-[#C5A46D]">Specialists</a></li>
              <li><a href="#estimator" className="hover:text-[#C5A46D]">Insurance Estimator</a></li>
              <li><a href="#book" className="hover:text-[#C5A46D]">Book a Visit</a></li>
            </ul>
          </div>
          <div className="md:col-span-4">
            <p className="font-tabular text-[10px] uppercase tracking-[0.22em] text-[#C5A46D]">Studio</p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#FAFBF9]/75">
              <li>{CLINIC.address}</li>
              <li>{CLINIC.hours}</li>
              <li><a href={`tel:+${CLINIC.whatsapp}`} className="font-tabular hover:text-[#C5A46D]">{CLINIC.phone}</a></li>
              <li><a href={`mailto:${CLINIC.email}`} className="hover:text-[#C5A46D]">{CLINIC.email}</a></li>
              <li><a href="/admin" className="inline-flex items-center gap-1 hover:text-[#C5A46D]">Clinic Desk <ArrowUpRight className="h-3 w-3" /></a></li>
            </ul>
          </div>
        </div>
        <p className="select-none pt-10 font-editorial text-[clamp(3.2rem,13.5vw,12.5rem)] leading-[0.82] tracking-[-0.04em] text-[#FAFBF9]">
          Lavington<span className="italic text-[#C5A46D]">.</span>
        </p>
        <div className="mt-8 flex flex-col gap-3 border-t border-[#FAFBF9]/12 pt-6 font-tabular text-[10.5px] uppercase tracking-[0.16em] text-[#FAFBF9]/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Lavington Dental &amp; Medical · Demo template</span>
          <span>Flagship template by Origin Technologies</span>
        </div>
      </div>
    </footer>
  );
}

export default function HomeClient() {
  const [explorerDept, setExplorerDept] = useState<DepartmentId>("cosmetic");
  const [, setTier] = useState<CoverTierId>("comprehensive");
  const onTier = useCallback((t: CoverTierId) => setTier(t), []);

  // Scroll progress + reveal on scroll
  useEffect(() => {
    const bar = document.getElementById("scroll-progress");
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      if (bar) bar.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <div id="scroll-progress" className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left scale-x-0 bg-[#C5A46D]" />
      <SiteHeader />
      <main>
        <Hero />
        <Marquee />
        <Treatments />
        <Explorer active={explorerDept} setActive={setExplorerDept} />
        <Specialists />
        <Estimator onTier={onTier} />
        <Booking explorerDept={explorerDept} />
        <Visit />
      </main>
      <Footer />
      <AiConcierge />
    </>
  );
}

