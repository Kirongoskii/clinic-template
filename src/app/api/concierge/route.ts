import { NextRequest, NextResponse } from "next/server";
import { DEPARTMENTS, SPECIALISTS, TREATMENTS, formatKsh, type DepartmentId } from "@/lib/clinic-data";

interface ConciergeResponse {
  reply: string;
  department?: DepartmentId;
  specialist?: string;
  suggestedAction?: "book" | "estimator" | "treatments" | "call";
  urgent?: boolean;
  source?: "gemini" | "studio";
}

const DISCLAIMER =
  "If this is a medical emergency — severe swelling, difficulty breathing or swallowing, uncontrolled bleeding, chest pain, or facial trauma — call 999 / 112 or go to the nearest emergency department immediately.";

function deptReply(id: DepartmentId): ConciergeResponse {
  const d = DEPARTMENTS.find((x) => x.id === id)!;
  const s = SPECIALISTS.find((x) => x.department === id)!;
  const list = TREATMENTS.filter((t) => t.department === id)
    .slice(0, 4)
    .map((t) => `${t.name} ${t.fromPrice ? "from " : ""}${formatKsh(t.priceKsh)}`)
    .join("; ");
  return {
    reply: `${d.name} is led by ${s.name} (${s.credentials}). ${d.description} A consultation is ${formatKsh(d.consultFee)} and typically takes ${d.duration}. Popular treatments: ${list}. ${s.name} sees patients ${s.days}. Shall I pre-fill an appointment for you?`,
    department: id,
    specialist: s.name,
    suggestedAction: "book",
  };
}

function structuredConcierge(message: string): ConciergeResponse {
  const q = message.toLowerCase();

  if (/emergency|severe swell|swelling|can't breathe|cannot breathe|breathing|bleeding|trauma|knocked out|knocked-out|chest pain|faint/.test(q)) {
    return {
      reply: `${DISCLAIMER} For urgent but non-life-threatening dental pain, we keep same-day emergency slots on weekdays — call or WhatsApp +254 113 196 070 and our front desk will triage you within minutes.`,
      urgent: true,
      suggestedAction: "call",
    };
  }

  if (/toothache|tooth ache|pain|sensitiv|abscess|broken tooth|chipped|urgent|same[- ]day|today/.test(q)) {
    return {
      reply: `I'm sorry you're in discomfort. We reserve same-day emergency slots for toothache and dental pain with Dr. Amina Hassan (Cosmetic & Restorative Dentistry); a pain assessment is KSh 3,500. Rinse with warm salt water and avoid very hot, cold or sweet food meanwhile. ${DISCLAIMER} Shall I pre-fill a same-day visit?`,
      department: "cosmetic",
      specialist: "Dr. Amina Hassan",
      suggestedAction: "book",
    };
  }

  if (/aligner|braces|ortho|crooked|bite|invisalign/.test(q)) return deptReply("ortho");
  if (/skin|acne|derma|facial|peel|aesthetic|botox|pigment|rash|eczema/.test(q)) return deptReply("derma");
  if (/executive|health screen|check[- ]?up|checkup|blood|lab|cardiac|medical|doctor|family gp|gp|wellness check/.test(q)) return deptReply("executive");
  if (/veneer|whiten|implant|dentist|dental|tooth|teeth|clean|scaling|cavity|filling|root canal|smile|crown/.test(q)) return deptReply("cosmetic");

  if (/sha|shif|nhif|insur|aar|jubilee|britam|cic|apa|cover|co-pay|copay/.test(q)) {
    return {
      reply:
        "We accept SHA / SHIF, AAR, Jubilee, Britam, CIC and APA, plus M-Pesa, card and cash. As a guide, comprehensive private cover (Jubilee / AAR / Britam) typically covers about 70% of restorative dentistry, 50% of orthodontics, 90% of executive health screens and 60% of dermatology, while SHA / SHIF co-pay covers roughly 30%, 15%, 60% and 25%. Benefits vary by policy, so our front desk confirms your exact cover before treatment. Use the Treatment & Insurance Estimator for an instant KSh out-of-pocket figure.",
      suggestedAction: "estimator",
    };
  }

  if (/price|cost|fee|ksh|how much|charge|pay|m-pesa|mpesa/.test(q)) {
    const lines = DEPARTMENTS.map((d) => `${d.short} consultation ${formatKsh(d.consultFee)}`).join(", ");
    return {
      reply: `Our consultation fees are transparent: ${lines}. Examples: scaling & polish KSh 6,500, in-chair whitening KSh 22,000, clear aligner programme from KSh 180,000, executive health screen KSh 24,000, and a dermatology consultation with skin analysis KSh 4,500. You can model insurance cover in the Treatment & Insurance Estimator.`,
      suggestedAction: "estimator",
    };
  }

  if (/hour|open|time|location|where|address|direction|parking|whatsapp|contact|phone/.test(q)) {
    return {
      reply:
        "Lavington Dental & Medical is on James Gichuru Road, Lavington, Nairobi, open Monday to Saturday, 8:00 AM – 6:00 PM EAT, with secure parking on site. Reach us on WhatsApp or phone at +254 113 196 070 or care@lavingtonclinic.co.ke.",
      suggestedAction: "book",
    };
  }

  if (/book|appointment|schedule|slot|reserve/.test(q)) {
    return {
      reply:
        "Happy to help you book. Choose a department, specialist, day and one of our slots — 8:30 AM, 10:00 AM, 11:30 AM, 2:00 PM, 3:30 PM or 5:00 PM EAT — and you'll receive an instant booking reference (e.g. LDM-3041) plus a WhatsApp confirmation.",
      suggestedAction: "book",
    };
  }

  return {
    reply:
      "Welcome to Lavington Dental & Medical, James Gichuru Road, Lavington. I can help you choose the right specialist across Cosmetic & Restorative Dentistry, Orthodontics & Clear Aligners, Executive Health & Diagnostics, and Dermatology & Aesthetics — and explain KSh fees, SHA/SHIF and insurance cover, or same-day toothache slots. What brings you in today?",
    suggestedAction: "treatments",
  };
}

const SYSTEM_PROMPT = `You are the warm, precise Patient Concierge for Lavington Dental & Medical, a private dental, aesthetics and family medical studio at James Gichuru Road, Lavington, Nairobi (WhatsApp +254 113 196 070, care@lavingtonclinic.co.ke, Mon–Sat 8:00 AM–6:00 PM EAT).
Departments and lead specialists: Cosmetic & Restorative Dentistry — Dr. Amina Hassan (consult KSh 3,500); Orthodontics & Clear Aligners — Dr. Kevin Mwangi (KSh 3,000); Executive Health & Diagnostics — Dr. Njeri Wairimu (KSh 5,000); Dermatology & Aesthetics — Dr. Zawadi Njoki (KSh 4,500).
Sample prices: scaling & polish KSh 6,500; whitening KSh 22,000; veneer from KSh 45,000/tooth; implant from KSh 145,000; clear aligners from KSh 180,000; executive health screen KSh 24,000; dermatology consult KSh 4,500.
Insurance: SHA/SHIF, AAR, Jubilee, Britam, CIC, APA, M-Pesa. Slots: 8:30 AM, 10:00 AM, 11:30 AM, 2:00 PM, 3:30 PM, 5:00 PM EAT.
Rules: reply in 2–4 sentences, plain text, no markdown. Never diagnose; for emergencies advise calling 999/112. Encourage booking when appropriate. Do not invent prices beyond those listed.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const message = String(body.message || "").slice(0, 800);
    const fallback = structuredConcierge(message);
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && message && !fallback.urgent) {
      try {
        const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
        const contents = [
          ...history
            .filter((h: { role?: string; text?: string }) => h && typeof h.text === "string")
            .map((h: { role?: string; text: string }) => ({
              role: h.role === "assistant" ? "model" : "user",
              parts: [{ text: String(h.text).slice(0, 800) }],
            })),
          { role: "user", parts: [{ text: message }] },
        ];
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 9000);
        const res = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents,
              generationConfig: { temperature: 0.5, maxOutputTokens: 320 },
            }),
            signal: controller.signal,
          }
        );
        clearTimeout(timeout);
        if (res.ok) {
          const json = await res.json();
          const text: string | undefined = json?.candidates?.[0]?.content?.parts
            ?.map((p: { text?: string }) => p.text || "")
            .join("");
          if (text && text.trim()) {
            return NextResponse.json({ ...fallback, reply: text.trim(), source: "gemini" });
          }
        }
      } catch {
        // Fall through to the structured studio concierge
      }
    }

    return NextResponse.json({ ...fallback, source: "studio" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Concierge error" },
      { status: 500 }
    );
  }
}
