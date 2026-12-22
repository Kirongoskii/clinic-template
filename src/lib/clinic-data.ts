export type DepartmentId = "cosmetic" | "ortho" | "executive" | "derma";

export interface Department {
  id: DepartmentId;
  name: string;
  short: string;
  index: string;
  tagline: string;
  duration: string;
  specialist: string;
  consultFee: number;
  description: string;
}

export interface Treatment {
  id: string;
  department: DepartmentId;
  name: string;
  priceKsh: number;
  fromPrice?: boolean;
  duration: string;
  note: string;
}

export interface Specialist {
  id: string;
  name: string;
  credentials: string;
  department: DepartmentId;
  focus: string;
  days: string;
  initials: string;
  years: string;
}

export const CLINIC = {
  name: "Lavington Dental & Medical",
  address: "James Gichuru Road, Lavington, Nairobi",
  phone: "+254 113 196 070",
  whatsapp: "254113196070",
  email: "care@lavingtonclinic.co.ke",
  hours: "Mon–Sat · 8:00 AM – 6:00 PM EAT",
};

export const DEPARTMENTS: Department[] = [
  {
    id: "cosmetic",
    name: "Cosmetic & Restorative Dentistry",
    short: "Cosmetic Dentistry",
    index: "01",
    tagline: "Veneers, whitening, implants & gentle restorative care",
    duration: "45–60 min",
    specialist: "Dr. Amina Hassan",
    consultFee: 3500,
    description:
      "Smile design, porcelain veneers, implants and restorative dentistry delivered in a calm, light-filled suite.",
  },
  {
    id: "ortho",
    name: "Orthodontics & Clear Aligners",
    short: "Orthodontics",
    index: "02",
    tagline: "Clear aligners, braces & bite correction for teens and adults",
    duration: "30–45 min",
    specialist: "Dr. Kevin Mwangi",
    consultFee: 3000,
    description:
      "Digital 3D scans, discreet clear aligners and modern orthodontics planned around your lifestyle.",
  },
  {
    id: "executive",
    name: "Executive Health & Diagnostics",
    short: "Executive Health",
    index: "03",
    tagline: "Annual health screens, labs, cardiac & family medicine",
    duration: "90–120 min",
    specialist: "Dr. Njeri Wairimu",
    consultFee: 5000,
    description:
      "Comprehensive preventive health checks with same-day laboratory diagnostics and a physician-led review.",
  },
  {
    id: "derma",
    name: "Dermatology & Aesthetics",
    short: "Dermatology",
    index: "04",
    tagline: "Medical dermatology, skin analysis & refined aesthetics",
    duration: "30–60 min",
    specialist: "Dr. Zawadi Njoki",
    consultFee: 4500,
    description:
      "Evidence-based dermatology and subtle aesthetic treatments tailored to melanin-rich skin.",
  },
];

export const TREATMENTS: Treatment[] = [
  { id: "t01", department: "cosmetic", name: "Comprehensive Dental Examination", priceKsh: 3500, duration: "45 min", note: "Includes digital X-rays and treatment plan" },
  { id: "t02", department: "cosmetic", name: "Professional Scaling & Polish", priceKsh: 6500, duration: "45 min", note: "Ultrasonic cleaning with fluoride polish" },
  { id: "t03", department: "cosmetic", name: "In-Chair Teeth Whitening", priceKsh: 22000, duration: "60 min", note: "LED-activated whitening, up to 6 shades" },
  { id: "t04", department: "cosmetic", name: "Porcelain Veneer (per tooth)", priceKsh: 45000, fromPrice: true, duration: "2 visits", note: "Digital smile preview included" },
  { id: "t05", department: "cosmetic", name: "Dental Implant (single)", priceKsh: 145000, fromPrice: true, duration: "Multi-visit", note: "3D-guided placement, crown extra" },
  { id: "t06", department: "ortho", name: "Orthodontic Consultation & 3D Scan", priceKsh: 3000, duration: "40 min", note: "Intraoral scan with outcome simulation" },
  { id: "t07", department: "ortho", name: "Clear Aligner Programme", priceKsh: 180000, fromPrice: true, duration: "6–18 months", note: "Full set, refinements & retainers" },
  { id: "t08", department: "ortho", name: "Ceramic Braces (both arches)", priceKsh: 150000, fromPrice: true, duration: "12–24 months", note: "Includes monthly adjustments" },
  { id: "t09", department: "ortho", name: "Teen Orthodontic Assessment", priceKsh: 2500, duration: "30 min", note: "Growth and bite evaluation" },
  { id: "t10", department: "executive", name: "Executive Health Screen", priceKsh: 24000, duration: "2 hrs", note: "Bloods, ECG, BMI, vision & physician review" },
  { id: "t11", department: "executive", name: "Family GP Consultation", priceKsh: 5000, duration: "30 min", note: "Adults and children welcome" },
  { id: "t12", department: "executive", name: "Cardiac Risk Assessment", priceKsh: 16500, duration: "75 min", note: "ECG, lipid profile & cardiology review" },
  { id: "t13", department: "executive", name: "Women's Wellness Check", priceKsh: 18500, duration: "90 min", note: "Hormonal panel, breast & cervical screening" },
  { id: "t14", department: "derma", name: "Dermatology Consultation & Skin Analysis", priceKsh: 4500, duration: "30 min", note: "Digital skin imaging included" },
  { id: "t15", department: "derma", name: "Medical-Grade Chemical Peel", priceKsh: 12000, duration: "45 min", note: "Tailored for melanin-rich skin" },
  { id: "t16", department: "derma", name: "Hydrating Facial & LED Therapy", priceKsh: 8500, duration: "60 min", note: "Calm recovery lounge access" },
  { id: "t17", department: "derma", name: "Acne & Scar Treatment Plan", priceKsh: 6500, duration: "45 min", note: "Assessment plus personalised regimen" },
];

export const SPECIALISTS: Specialist[] = [
  { id: "s1", name: "Dr. Amina Hassan", credentials: "BDS (UoN), MSc Restorative Dentistry (London)", department: "cosmetic", focus: "Smile design, veneers & implant restorations", days: "Mon · Wed · Fri · Sat", initials: "AH", years: "14 yrs" },
  { id: "s2", name: "Dr. Kevin Mwangi", credentials: "BDS, MDS Orthodontics (Wits)", department: "ortho", focus: "Clear aligners & adult orthodontics", days: "Tue · Thu · Sat", initials: "KM", years: "11 yrs" },
  { id: "s3", name: "Dr. Njeri Wairimu", credentials: "MBChB (UoN), MMed Family Medicine", department: "executive", focus: "Preventive & executive health, family medicine", days: "Mon – Sat", initials: "NW", years: "16 yrs" },
  { id: "s4", name: "Dr. Zawadi Njoki", credentials: "MBChB, MMed Dermatology", department: "derma", focus: "Medical dermatology & skin of colour aesthetics", days: "Tue · Wed · Fri", initials: "ZN", years: "9 yrs" },
];

export const INSURERS = ["SHA / SHIF", "AAR", "Jubilee", "Britam", "CIC", "APA", "M-Pesa"];

export type CoverTierId = "cash" | "comprehensive" | "shif";

export interface CoverTier {
  id: CoverTierId;
  label: string;
  providerValue: string;
  note: string;
}

export const COVER_TIERS: CoverTier[] = [
  { id: "cash", label: "Cash / M-Pesa", providerValue: "Cash / M-Pesa", note: "Pay at the studio by M-Pesa, card or cash" },
  { id: "comprehensive", label: "Jubilee / AAR / Britam Comprehensive", providerValue: "Jubilee / AAR / Britam Comprehensive", note: "Private medical cover with dental & outpatient benefits" },
  { id: "shif", label: "SHA / SHIF Co-Pay", providerValue: "SHA / SHIF", note: "Social Health Insurance Fund benefits with a studio co-pay" },
];

/** Share of the fee covered by each tier, per department (illustrative template rates). */
export const COVER_RATES: Record<CoverTierId, Record<DepartmentId, number>> = {
  cash: { cosmetic: 0, ortho: 0, executive: 0, derma: 0 },
  comprehensive: { cosmetic: 0.7, ortho: 0.5, executive: 0.9, derma: 0.6 },
  shif: { cosmetic: 0.3, ortho: 0.15, executive: 0.6, derma: 0.25 },
};

export const TIME_SLOTS = ["8:30 AM", "10:00 AM", "11:30 AM", "2:00 PM", "3:30 PM", "5:00 PM"];

export const APPOINTMENT_STATUSES = ["Scheduled", "Confirmed", "Checked In", "Completed", "Cancelled"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface Appointment {
  id: string;
  ref_code: string;
  patient_name: string;
  phone: string;
  email: string | null;
  department: string;
  specialist: string | null;
  appointment_date: string;
  time_slot: string;
  insurance_provider: string | null;
  estimated_ksh: number | null;
  notes: string | null;
  status: AppointmentStatus;
  created_at: string;
}

export function formatKsh(n: number): string {
  return "KSh " + Math.round(n).toLocaleString("en-KE");
}

export function departmentById(id: string | null | undefined): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0];
}

export function departmentByName(name: string | null | undefined): Department | undefined {
  if (!name) return undefined;
  const n = name.toLowerCase();
  return DEPARTMENTS.find((d) => d.name.toLowerCase() === n || d.short.toLowerCase() === n || d.id === n);
}

export function estimateOutOfPocket(priceKsh: number, tier: CoverTierId, dept: DepartmentId) {
  const covered = Math.round(priceKsh * COVER_RATES[tier][dept]);
  return { covered, outOfPocket: priceKsh - covered, rate: COVER_RATES[tier][dept] };
}

export function specialistForDepartment(dept: DepartmentId): Specialist {
  return SPECIALISTS.find((s) => s.department === dept) ?? SPECIALISTS[0];
}

/** Cross-component event used to pre-fill the appointment scheduler. */
export interface BookingPrefill {
  department?: DepartmentId;
  specialist?: string;
  treatmentId?: string;
  cover?: CoverTierId;
  date?: string;
  slot?: string;
  notes?: string;
}
export const PREFILL_EVENT = "ldm:prefill-booking";

export function requestBooking(detail: BookingPrefill) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<BookingPrefill>(PREFILL_EVENT, { detail }));
  const el = document.getElementById("book");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export const CONCIERGE_EVENT = "ldm:open-concierge";
export function openConcierge(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONCIERGE_EVENT, { detail: { prompt } }));
}
