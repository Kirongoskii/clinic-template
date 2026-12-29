"use client";

import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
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
} from "lucide-react";
import SiteHeader, { Logo } from "@/components/SiteHeader";
import AiConcierge from "@/components/AiConcierge";
import { MobileStickyCta } from "@/components/MobileStickyCta";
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

const CARE_PHOTOS: Record<DepartmentId, { src: string; alt: string; pos: string }> = {
  cosmetic: { src: "/images/care-cosmetic.webp", alt: "Smiling patient seated in a dental chair", pos: "30% 40%" },
  ortho: { src: "/images/care-ortho.webp", alt: "Patient holding a clear aligner", pos: "50% 40%" },
  executive: { src: "/images/care-executive.webp", alt: "Doctor checking a patient's blood pressure", pos: "50% 40%" },
  derma: { src: "/images/care-derma.webp", alt: "A clinician giving a patient a facial treatment", pos: "50% 50%" },
};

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
    <section id="top" className="relative border-b border-[#163E39]/10 bg-[#F7FAF9] pt-24 pb-14 text-[#0B2D26] md:pt-30 md:pb-20">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[13.5px] font-semibold uppercase tracking-[0.12em] text-[#226155]">
              James Gichuru Road, Lavington · Open Mon–Sat
            </p>
            <h1 className="animate-rise mt-4 font-editorial text-[clamp(2.9rem,5.5vw,4.9rem)] leading-[0.96] tracking-[-0.035em] text-[#0B2D26]">
              Private dental and family medicine in Lavington.
            </h1>
            <p className="animate-rise-1 mt-6 max-w-lg text-[16.5px] leading-relaxed text-[#2F4B44]">
              Upfront KSh fees, same-day appointments, and direct billing for SHA/SHIF and major insurers.
            </p>
            <div className="animate-rise-2 mt-9">
              <button
                type="button"
                onClick={() => requestBooking({ department: dept, specialist, date: day || undefined })}
                className="group inline-flex items-center gap-3 rounded-xl bg-[#0B2D26] px-8 py-4 text-[15.5px] font-semibold text-[#FBF7F0] transition hover:bg-[#1E594E] cursor-pointer shadow-[0_14px_30px_-14px_rgba(11,45,38,0.45)]"
              >
                Book an appointment
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <p className="mt-4 text-[13.5px] text-[#456058]">
                Consultations from KSh 3,000 · Jubilee, AAR, Britam &amp; SHA/SHIF accepted
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#E7EEE8] shadow-[0_24px_54px_-24px_rgba(11,45,38,0.22)]">
              <Image
                src="/images/care-consult.webp"
                alt="A doctor talking with a patient during a consultation at Lavington Dental and Medical"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-[55%_35%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Treatments                                                           */
/* ------------------------------------------------------------------ */
function Treatments() {
  const [filter, setFilter] = useState<DepartmentId | "all">("all");
  const list = TREATMENTS.filter((t) => filter === "all" || t.department === filter);

  return (
    <section id="treatments" className="bg-[#FBF7F0] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid gap-8 border-b border-[#163E39]/15 pb-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.05] tracking-[-0.03em]">
              Clear prices for every treatment.
            </h2>
          </div>
          <div className="md:col-span-5">
            <p className="max-w-md text-[15px] leading-relaxed text-[#34504A]">
              Every fee is published before you sit down. Your specialist confirms a written treatment plan, and our front desk checks your insurance or SHA/SHIF benefits in advance.
            </p>
            <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-[#4F625C]">
              <span className="font-medium text-[#163E39]">Insurance accepted:</span> {INSURERS.join(", ")}
            </p>
          </div>
        </div>

        <div className="reveal mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-[#163E39]/15" role="tablist" aria-label="Filter treatments by department">
          {[{ id: "all" as const, short: "All Care", index: "00" }, ...DEPARTMENTS].map((d) => {
            const active = filter === d.id;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(d.id)}
                className={`-mb-px cursor-pointer border-b-2 pb-3.5 text-[15px] font-semibold transition-colors ${
                  active
                    ? "border-[#0B2D26] text-[#0B2D26]"
                    : "border-transparent text-[#4F625C] hover:text-[#0B2D26]"
                }`}
              >
                {d.short}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="overflow-hidden border border-[#163E39]/14 bg-white lg:col-span-8">
            <div className="grid grid-cols-[1fr_auto] border-b border-[#163E39]/14 bg-[#F2F7F5] px-4 py-3 font-tabular text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2F6B5F] md:px-6">
              <span>Treatment &amp; duration</span>
              <span>Published fee</span>
            </div>
          <ol className="divide-y divide-[#163E39]/10 px-4 md:px-6">
            {list.map((t) => {
              const d = departmentById(t.department);
              return (
                <li key={t.id} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-white md:gap-6 md:px-3">
                  <div className="min-w-0">
                    <p className="font-editorial text-[19px] leading-tight text-[#163E39] md:text-[22px]">{t.name}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#4F625C]">
                      <span>{d.short}</span>
                      <span className="h-1 w-1 rounded-full bg-[#F0B49A]" />
                      <span className="inline-flex items-center gap-1 font-tabular">
                        <Clock className="h-3 w-3" /> {t.duration}
                      </span>
                      <span className="hidden sm:inline">· {t.note}</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="font-tabular text-[13px] text-[#163E39] md:text-[15px]">
                      {t.fromPrice && <span className="text-[#4F625C]">from </span>}
                      {formatKsh(t.priceKsh)}
                    </span>
                    <button
                      type="button"
                      onClick={() => requestBooking({ department: t.department, treatmentId: t.id, notes: `Interested in: ${t.name}` })}
                      className="inline-flex items-center gap-1 font-tabular text-[13px] text-[#2F6B5F] transition hover:text-[#163E39] font-medium"
                    >
                      Book <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
          </div>

          <aside className="reveal lg:col-span-4">
            <div className="group relative aspect-[4/3] overflow-hidden lg:aspect-[4/5]">
              <Image src="/images/dental-suite.webp" alt="Minimalist dental treatment suite with walnut cabinetry" fill sizes="(max-width: 1024px) 100vw, 33vw" className="img-zoom object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#163E39]/80 to-transparent p-5 text-[#FBF7F0]">
                                <p className="mt-1 font-editorial text-2xl">Our dental suite</p>
              </div>
            </div>
            <div className="border border-t-0 border-[#163E39]/10 bg-white p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2F6B5F]" />
                <p className="text-[13px] leading-relaxed text-[#34504A]">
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
    <section id="explorer" className="relative overflow-hidden bg-[#E7EEE8] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.05] tracking-[-0.03em]">
              Four kinds of care under one roof.
            </h2>
          </div>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-[#34504A]">
            Choose a department to see what to expect, who you&apos;ll see and what a consultation costs.
          </p>
        </div>

        <div className="reveal mt-10 grid border border-[#163E39]/12 bg-[#FBF7F0] lg:grid-cols-12">
          <div className="relative h-[340px] overflow-hidden sm:h-[440px] lg:col-span-7 lg:h-auto lg:min-h-[600px]">
            {DEPARTMENTS.map((dep) => (
              <Image
                key={dep.id}
                src={CARE_PHOTOS[dep.id].src}
                alt={active === dep.id ? CARE_PHOTOS[dep.id].alt : ""}
                aria-hidden={active !== dep.id}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                style={{ objectPosition: CARE_PHOTOS[dep.id].pos }}
                className={`object-cover transition-[opacity,transform] duration-700 ease-out ${active === dep.id ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
              />
            ))}
          </div>

          <div className="flex flex-col lg:col-span-5">
            <div className="grid grid-cols-2 border-b border-[#163E39]/10">
              {DEPARTMENTS.map((dep, i) => (
                <button
                  key={dep.id}
                  type="button"
                  onClick={() => setActive(dep.id)}
                  className={`flex items-start gap-3 border-[#163E39]/10 px-4 py-4 text-left transition md:px-6 ${i % 2 === 0 ? "border-r" : ""} ${
                    i < 2 ? "border-b" : ""
                  } ${active === dep.id ? "bg-[#163E39] text-[#FBF7F0]" : "hover:bg-white"}`}
                >
                  <span className="text-[13px] font-medium leading-snug">{dep.short}</span>
                </button>
              ))}
            </div>

            <div key={active} className="animate-rise flex flex-1 flex-col justify-between p-6 md:p-8">
              <div>
                <h3 className="font-editorial text-[30px] leading-[1.08] tracking-[-0.02em] md:text-[36px]">{d.name}</h3>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#34504A]">{d.description}</p>
                <dl className="mt-6 divide-y divide-[#163E39]/10 border-y border-[#163E39]/10">
                  {[
                    ["Typical visit", d.duration],
                    ["Lead specialist", s.name],
                    ["Consultation", formatKsh(d.consultFee)],
                    ["Clinic days", s.days],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between py-3">
                      <dt className="font-tabular text-[13px] text-[#4F625C] font-medium">{k}</dt>
                      <dd className={`text-[14px] font-medium ${k === "Consultation" ? "font-tabular" : ""}`}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => requestBooking({ department: d.id, specialist: s.name })}
                  className="rounded-full group inline-flex items-center gap-2 bg-[#163E39] px-5 py-3 text-[13px] font-medium text-[#FBF7F0] transition hover:bg-[#2F6B5F]"
                >
                  Book {d.short} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button type="button" onClick={() => openConcierge(`Tell me about ${d.name}`)} className="rounded-full inline-flex items-center gap-2 border border-[#163E39]/20 px-5 py-3 text-[13px] font-medium">
                  <MessageCircle className="h-3.5 w-3.5" /> Ask a question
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
    <section id="specialists" className="bg-eucalyptus-grid py-20 text-[#FBF7F0] md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.05] tracking-[-0.03em]">
              Meet our doctors.
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[#FBF7F0]/70">
              Four Kenyan specialists, each leading one discipline — so you see the same clinician from consultation to follow-up.
            </p>
            <div className="group relative mt-8 hidden aspect-[4/3] overflow-hidden lg:block">
              <Image src="/images/care-team.webp" alt="A dentist chatting with a patient" fill sizes="33vw" className="img-zoom object-cover" />
            </div>
          </div>

          <div className="lg:col-span-8">
            <ul className="border-t border-[#FBF7F0]/15">
              {SPECIALISTS.map((s) => {
                const d = departmentById(s.department);
                return (
                  <li key={s.id} className="reveal group grid grid-cols-[auto_1fr] gap-5 border-b border-[#FBF7F0]/15 py-7 transition-colors hover:bg-[#FBF7F0]/[0.03] md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:px-3">
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#F0B49A]/50 md:h-20 md:w-20">
                      <span className="font-editorial text-[26px] text-[#F0B49A]">{s.initials}</span>
                    </div>
                    <div>
                      <p className="font-tabular text-[13px] text-[#FBF7F0]/50 font-medium">{d.short}</p>
                      <h3 className="mt-1.5 font-editorial text-[26px] leading-tight md:whitespace-nowrap md:text-[28px] lg:text-[30px]">{s.name}</h3>
                      <p className="mt-2 text-[12.5px] text-[#FBF7F0]/60">{s.credentials}</p>
                      <p className="mt-3 text-[14px] text-[#FBF7F0]/85">{s.focus}</p>
                      <p className="mt-1.5 font-tabular text-[13px] text-[#F0B49A] font-medium">
                        {s.days} · {s.years} experience
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => requestBooking({ department: s.department, specialist: s.name })}
                      className="rounded-full col-span-2 inline-flex items-center justify-center gap-2 whitespace-nowrap border border-[#FBF7F0]/25 px-4 py-2.5 text-[12px] font-medium transition hover:border-[#F0B49A] hover:bg-[#F0B49A] hover:text-[#163E39] md:col-span-1"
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
    <section id="estimator" className="bg-[#FBF7F0] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.05] tracking-[-0.03em]">
              See what you&apos;ll pay before you arrive.
            </h2>
          </div>
          <p className="text-[14px] leading-relaxed text-[#4F625C] md:col-span-4">
            Illustrative cover rates for this template. Final benefits are confirmed with your insurer or SHA/SHIF before treatment.
          </p>
        </div>

        <div className="reveal mt-10 grid border border-[#163E39]/12 lg:grid-cols-12">
          <div className="space-y-8 p-6 md:p-10 lg:col-span-7">
            <div>
              <p className="font-tabular text-[13px] text-[#4F625C] font-medium">Choose a treatment</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {TREATMENTS.filter((t) => t.id !== "t01" && t.id !== "t09").map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTreatmentId(t.id)}
                    className={`flex items-center justify-between gap-3 border px-4 py-3 text-left transition ${
                      treatmentId === t.id ? "border-[#163E39] bg-[#163E39] text-[#FBF7F0]" : "border-[#163E39]/12 bg-white hover:border-[#F0B49A]"
                    }`}
                  >
                    <span className="text-[13px] font-medium leading-snug">{t.name}</span>
                    <span className={`shrink-0 font-tabular text-[11px] ${treatmentId === t.id ? "text-[#F0B49A]" : "text-[#4F625C]"}`}>{formatKsh(t.priceKsh)}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-tabular text-[13px] text-[#4F625C] font-medium">Choose your cover</p>
              <div className="mt-4 grid gap-2 md:grid-cols-3">
                {COVER_TIERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setTier(c.id)}
                    className={`border p-4 text-left transition ${tier === c.id ? "border-[#F0B49A] bg-[#E7EEE8]" : "border-[#163E39]/12 bg-white hover:border-[#F0B49A]/60"}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold leading-snug">{c.label}</span>
                      {tier === c.id && <Check className="h-4 w-4 shrink-0 text-[#2F6B5F]" />}
                    </span>
                    <span className="mt-2 block text-[11.5px] leading-snug text-[#4F625C]">{c.note}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-[#163E39] p-6 text-[#FBF7F0] md:p-10 lg:col-span-5">
            <div>
              <p className="font-tabular text-[13px] text-[#F0B49A] font-medium">Your estimate</p>
              <p className="mt-4 font-editorial text-[28px] leading-tight">{treatment.name}</p>
              <p className="mt-1 text-[13px] text-[#FBF7F0]/60">
                {dept.short} · {treatment.duration}
              </p>

              <dl className="mt-8 divide-y divide-[#FBF7F0]/12 border-y border-[#FBF7F0]/12">
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[13px] text-[#FBF7F0]/70">Clinic fee</dt>
                  <dd className="font-tabular text-[15px]">{formatKsh(treatment.priceKsh)}</dd>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <dt className="text-[13px] text-[#FBF7F0]/70">Cover · {tierInfo.label}</dt>
                  <dd className="font-tabular text-[15px] text-[#F0B49A]">
                    − {formatKsh(est.covered)} <span className="text-[#FBF7F0]/50">({Math.round(est.rate * 100)}%)</span>
                  </dd>
                </div>
              </dl>

              <div className="mt-6 h-1.5 w-full bg-[#FBF7F0]/10">
                <div key={`${treatmentId}-${tier}`} className="animate-bar h-full bg-[#F0B49A]" style={{ width: `${Math.max(4, (est.outOfPocket / treatment.priceKsh) * 100)}%` }} />
              </div>

              <p className="mt-6 font-tabular text-[13px] text-[#FBF7F0]/55 font-medium">You pay about</p>
              <p key={`v-${treatmentId}-${tier}`} className="animate-rise mt-2 font-editorial text-[44px] leading-none tracking-[-0.03em] md:text-[54px]">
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
              className="rounded-full group mt-8 inline-flex items-center justify-center gap-3 bg-[#F0B49A] px-6 py-4 text-[13px] font-semibold text-[#163E39] transition hover:bg-[#F6CBB6]"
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
  const [bookStep, setBookStep] = useState<1 | 2>(1);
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

  const bookStep1Ref = useRef<HTMLDivElement>(null);

  const validateBookStep1 = (): boolean => {
    const container = bookStep1Ref.current;
    if (!container) return true;
    const controls = Array.from(
      container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")
    );
    for (const el of controls) {
      if (!el.checkValidity()) {
        el.reportValidity();
        el.focus();
        return false;
      }
    }
    return true;
  };

  const advanceBookStep = () => {
    if (validateBookStep1()) setBookStep(2);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (bookStep === 1) {
      advanceBookStep();
      return;
    }
    if (!validateBookStep1()) {
      setBookStep(1);
      setTimeout(() => validateBookStep1(), 0);
      return;
    }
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

  const field = "mt-2 w-full border border-[#163E39]/15 bg-white px-3.5 py-3 text-[14px] text-[#163E39] outline-none transition focus:border-[#2F6B5F]";
  const label = "font-tabular text-[13px] text-[#4F625C] font-medium";

  return (
    <section id="book" className="bg-[#E7EEE8] py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="reveal grid border border-[#163E39]/12 bg-[#FBF7F0] lg:grid-cols-12">
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#163E39] p-6 text-[#FBF7F0] md:p-10 lg:col-span-4">
            <div>
              <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.05] tracking-[-0.03em]">
                Book your visit.
              </h2>
              <p className="mt-5 text-[14.5px] leading-relaxed text-[#FBF7F0]/70">
                Instant booking reference and WhatsApp confirmation. Our care desk confirms insurance details before your appointment.
              </p>
            </div>
            <div className="mt-8 space-y-4 border-t border-[#FBF7F0]/15 pt-6 text-[13.5px]">
              <p className="flex items-center gap-3"><MapPin className="h-4 w-4 text-[#F0B49A]" /> {CLINIC.address}</p>
              <p className="flex items-center gap-3"><Clock className="h-4 w-4 text-[#F0B49A]" /> {CLINIC.hours}</p>
              <a href={`tel:+${CLINIC.whatsapp}`} className="flex items-center gap-3"><Phone className="h-4 w-4 text-[#F0B49A]" /> {CLINIC.phone}</a>
              <div className="mt-4 border border-[#F0B49A]/40 p-4">
                <p className="font-tabular text-[13px] text-[#F0B49A] font-medium">Department you were viewing</p>
                <p className="mt-1.5 font-editorial text-2xl">{syncedDept.short}</p>
                <button
                  type="button"
                  onClick={() => {
                    setDepartment(explorerDept);
                    setSpecialist(specialistForDepartment(explorerDept).name);
                    setTreatmentId(undefined);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 font-tabular text-[13px] text-[#FBF7F0]/80 hover:text-[#F0B49A] font-medium"
                >
                  Book this department <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-10 lg:col-span-8">
            {result ? (
              <div className="animate-rise flex h-full flex-col justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2F6B5F] text-[#FBF7F0]">
                  <Check className="h-6 w-6" />
                </span>
                <p className="mt-6 font-tabular text-[13px] text-[#4F625C] font-medium">Appointment requested</p>
                <p className="mt-2 font-editorial text-[56px] leading-none tracking-[-0.02em] md:text-[72px]">{result.ref_code}</p>
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#34504A]">
                  You&rsquo;re all set, {name}. Your visit for <strong>{result.appointment.department}</strong> with {result.appointment.specialist} is requested for{" "}
                  <span className="font-tabular">{result.appointment.appointment_date}</span> at <span className="font-tabular">{result.appointment.time_slot}</span>.
                </p>
                <div className="mt-5 max-w-lg rounded-xl border border-[#163E39]/12 bg-[#F4F8F5] p-4 text-[13.5px] leading-relaxed text-[#34504A]">
                  <p className="font-semibold text-[#163E39]">What happens next</p>
                  <ul className="mt-1.5 space-y-1">
                    <li>1. Keep reference <strong className="font-tabular text-[#163E39]">{result.ref_code}</strong> for reception check-in.</li>
                    <li>2. Confirm your slot or share insurance details directly with our reception desk on WhatsApp below.</li>
                  </ul>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="rounded-full inline-flex items-center gap-2 bg-[#163E39] px-6 py-3.5 text-[13px] font-medium text-[#FBF7F0] transition-all hover:bg-[#2F6B5F] active:scale-[0.98]">
                    <MessageCircle className="h-4 w-4" /> Confirm on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setBookStep(1);
                      setName("");
                      setPhone("");
                      setEmail("");
                      setNotes("");
                    }}
                    className="cursor-pointer border border-[#163E39]/20 px-6 py-3.5 text-[13px] font-medium transition-all hover:border-[#163E39] active:scale-[0.98]"
                  >
                    Book another visit
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={submit}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && bookStep === 1 && (e.target as HTMLElement).tagName !== "TEXTAREA" && (e.target as HTMLElement).tagName !== "BUTTON") {
                    e.preventDefault();
                    advanceBookStep();
                  }
                }}
                onInvalidCapture={(e) => {
                  if (bookStep === 2 && bookStep1Ref.current?.contains(e.target as Node)) {
                    e.preventDefault();
                    const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
                    setBookStep(1);
                    setTimeout(() => { target.reportValidity(); target.focus(); }, 0);
                  }
                }}
                className="space-y-6"
              >
                <div>
                  <div className="flex items-center justify-between text-[12.5px] font-medium text-[#4F625C]">
                    <span>Step {bookStep} of 2 · {bookStep === 1 ? "Choose department, day & time" : "Your contact details"}</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E7EEE8]" role="progressbar" aria-valuenow={bookStep} aria-valuemin={1} aria-valuemax={2} aria-valuetext={`Step ${bookStep} of 2`}>
                    <div className="h-full bg-[#163E39] transition-all duration-300" style={{ width: bookStep === 1 ? "35%" : "80%" }} />
                  </div>
                </div>
                <div ref={bookStep1Ref} className={bookStep === 1 ? "space-y-6" : "hidden"}>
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
                              ? "border-[#163E39] bg-[#163E39] text-[#FBF7F0]"
                              : taken
                                ? "cursor-not-allowed border-[#163E39]/10 bg-[#E7EEE8] text-[#4F625C]/50 line-through"
                                : "border-[#163E39]/15 bg-white text-[#163E39] hover:border-[#F0B49A]"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#163E39]/10 pt-5">
                  <div>
                    <p className={label}>{treatment ? `Estimated · ${treatment.name}` : "Consultation fee"}</p>
                    <p className="mt-0.5 font-tabular text-[18px]">{formatKsh(estimate)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={advanceBookStep}
                    data-step-next
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#163E39] px-7 py-3.5 text-[14px] font-semibold text-[#FBF7F0] transition-all hover:bg-[#2F6B5F] active:scale-[0.98] cursor-pointer"
                  >
                    Continue to patient details <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                </div>
                <div className={bookStep === 2 ? "space-y-6" : "hidden"}>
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

                {error && <p className="rounded-lg border border-[#F0B49A] bg-[#E7EEE8] px-4 py-2 text-[13px]">{error}</p>}

                <div className="flex flex-col gap-4 border-t border-[#163E39]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className={label}>{treatment ? `Estimated · ${treatment.name}` : "Consultation fee"}</p>
                    <p className="mt-1 font-tabular text-[20px]">{formatKsh(estimate)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => setBookStep(1)} className="min-h-[48px] rounded-xl border border-[#163E39]/25 px-4 text-[14px] font-medium text-[#163E39] hover:border-[#163E39] cursor-pointer">
                      ← Back
                    </button>
                    <button type="submit" disabled={submitting} className="rounded-xl group inline-flex min-h-[48px] items-center justify-center gap-3 bg-[#163E39] px-8 py-3.5 text-[14px] font-semibold text-[#FBF7F0] transition-all hover:bg-[#2F6B5F] active:scale-[0.98] disabled:opacity-60 cursor-pointer">
                      {submitting ? "Reserving…" : "Confirm Appointment"}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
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
        <div className="absolute inset-0 bg-gradient-to-r from-[#163E39]/90 via-[#163E39]/70 to-[#163E39]/30" />
        <div className="relative mx-auto flex min-h-[560px] max-w-[1440px] items-center px-5 py-20 md:min-h-[640px] md:px-10">
          <div className="reveal max-w-xl text-[#FBF7F0]">
            <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.05] tracking-[-0.03em]">
              Visit us in Lavington.
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#FBF7F0]/80">
              Every visit ends in our garden-facing recovery lounge. Unhurried, private, and designed so leaving the dentist feels like leaving a retreat.
            </p>
            <div className="mt-8 grid gap-4 border-t border-[#FBF7F0]/20 pt-6 text-[14px] sm:grid-cols-2">
              <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B49A]" /> {CLINIC.address}</p>
              <p className="flex items-start gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B49A]" /> {CLINIC.hours}</p>
              <a href={`mailto:${CLINIC.email}`} className="flex items-start gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B49A]" /> {CLINIC.email}</a>
              <a href={`https://wa.me/${CLINIC.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B49A]" /> WhatsApp {CLINIC.phone}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#163E39] text-[#FBF7F0]">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-16 md:px-10 md:pt-20">
        <div className="grid gap-10 border-b border-[#FBF7F0]/12 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo dark />
            <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-[#FBF7F0]/65">
              A private specialist dental, aesthetics and family medical studio in Lavington, Nairobi.
            </p>
            <button type="button" onClick={() => openConcierge()} className="rounded-full mt-6 inline-flex items-center gap-2 border border-[#F0B49A]/60 px-4 py-2.5 text-[12.5px] font-medium text-[#FBF7F0] transition hover:bg-[#F0B49A] hover:text-[#163E39]">
              <MessageCircle className="h-3.5 w-3.5" /> Ask us a question
            </button>
          </div>
          <div className="md:col-span-3">
            <p className="font-tabular text-[13px] text-[#F0B49A] font-medium">Explore</p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#FBF7F0]/75">
              <li><a href="#treatments" className="hover:text-[#F0B49A]">Treatments</a></li>
              <li><a href="#explorer" className="hover:text-[#F0B49A]">Departments</a></li>
              <li><a href="#specialists" className="hover:text-[#F0B49A]">Doctors</a></li>
              <li><a href="#estimator" className="hover:text-[#F0B49A]">Insurance estimate</a></li>
              <li><a href="#book" className="hover:text-[#F0B49A]">Book a visit</a></li>
            </ul>
          </div>
          <div className="md:col-span-4">
            <p className="font-tabular text-[13px] text-[#F0B49A] font-medium">Clinic</p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#FBF7F0]/75">
              <li>{CLINIC.address}</li>
              <li>{CLINIC.hours}</li>
              <li><a href={`tel:+${CLINIC.whatsapp}`} className="font-tabular hover:text-[#F0B49A]">{CLINIC.phone}</a></li>
              <li><a href={`mailto:${CLINIC.email}`} className="hover:text-[#F0B49A]">{CLINIC.email}</a></li>
              <li><a href="/admin" className="inline-flex items-center gap-1 hover:text-[#F0B49A]">Clinic Desk <ArrowUpRight className="h-3 w-3" /></a></li>
            </ul>
          </div>
        </div>
        <p className="select-none pt-10 font-editorial text-[clamp(3rem,11vw,10rem)] leading-[0.9] tracking-[-0.04em] text-[#FBF7F0]">
          Lavington
        </p>
        <div className="mt-8 flex flex-col gap-3 border-t border-[#FBF7F0]/12 pt-6 font-tabular text-[13px] text-[#FBF7F0]/50 sm:flex-row sm:items-center sm:justify-between font-medium">
          <span>© 2026 Lavington Dental &amp; Medical · Demo template</span>
          <span>Website by Origin Technologies</span>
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
      <div id="scroll-progress" className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left scale-x-0 bg-[#F0B49A]" />
      <SiteHeader />
      <main>
        <Hero />
        <Treatments />
        <Explorer active={explorerDept} setActive={setExplorerDept} />
        <Specialists />
        <Estimator onTier={onTier} />
        <Booking explorerDept={explorerDept} />
        <Visit />
      </main>
      <Footer />
      <MobileStickyCta />
      <AiConcierge />
    </>
  );
}

