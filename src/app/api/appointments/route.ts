import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";
import {
  APPOINTMENT_STATUSES,
  COVER_TIERS,
  TIME_SLOTS,
  TREATMENTS,
  departmentByName,
  estimateOutOfPocket,
  specialistForDepartment,
  type CoverTierId,
} from "@/lib/clinic-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabaseServer();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim().toLowerCase();

    let query = supabase
      .from("clinic_appointments")
      .select("*")
      .order("appointment_date", { ascending: true })
      .order("created_at", { ascending: false });

    if (status && status !== "All" && (APPOINTMENT_STATUSES as readonly string[]).includes(status)) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    let appointments = data ?? [];
    if (q) {
      appointments = appointments.filter((a) =>
        [a.patient_name, a.phone, a.email, a.ref_code, a.department, a.specialist, a.insurance_provider]
          .filter(Boolean)
          .some((v: string) => v.toLowerCase().includes(q))
      );
    }
    return NextResponse.json({ appointments });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load appointments" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const patient_name = String(body.patient_name || "").trim().slice(0, 120);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const email = String(body.email || "").trim().slice(0, 160);
    const notes = String(body.notes || "").trim().slice(0, 1000);

    if (!patient_name || !phone) {
      return NextResponse.json({ error: "Patient name and phone number are required." }, { status: 400 });
    }
    if (phone.replace(/\D/g, "").length < 9) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }

    const dept = departmentByName(String(body.department || "")) ?? departmentByName("cosmetic")!;
    const specialist = String(body.specialist || "").trim() || specialistForDepartment(dept.id).name;

    const appointment_date = String(body.appointment_date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date)) {
      return NextResponse.json({ error: "Please choose a preferred appointment date." }, { status: 400 });
    }

    const rawSlot = String(body.time_slot || "").replace(/\s*EAT\s*$/i, "").trim();
    const time_slot = TIME_SLOTS.includes(rawSlot) ? rawSlot + " EAT" : rawSlot ? rawSlot : TIME_SLOTS[1] + " EAT";

    const insurance_provider = String(body.insurance_provider || "Cash / M-Pesa").trim().slice(0, 80);

    let estimated_ksh: number;
    if (typeof body.estimated_ksh === "number" && body.estimated_ksh >= 0) {
      estimated_ksh = Math.round(body.estimated_ksh);
    } else {
      const treatment = TREATMENTS.find((t) => t.id === body.treatment_id);
      const tier = (COVER_TIERS.find((c) => c.providerValue === insurance_provider)?.id ??
        (insurance_provider.includes("SHA") ? "shif" : insurance_provider === "Cash / M-Pesa" ? "cash" : "comprehensive")) as CoverTierId;
      estimated_ksh = treatment
        ? estimateOutOfPocket(treatment.priceKsh, tier, treatment.department).outOfPocket
        : dept.consultFee;
    }

    const supabase = getSupabaseServer();

    // Sequential booking reference, e.g. LDM-3041
    let nextNumber = 3041;
    const { data: latest } = await supabase
      .from("clinic_appointments")
      .select("ref_code")
      .like("ref_code", "LDM-%")
      .order("ref_code", { ascending: false })
      .limit(50);
    for (const row of latest ?? []) {
      const n = parseInt(String(row.ref_code).replace("LDM-", ""), 10);
      if (!Number.isNaN(n) && n >= nextNumber) nextNumber = n + 1;
    }

    let inserted = null;
    let lastError = "";
    for (let attempt = 0; attempt < 5 && !inserted; attempt++) {
      const ref_code = "LDM-" + String(nextNumber + attempt).padStart(4, "0");
      const { data, error } = await supabase
        .from("clinic_appointments")
        .insert({
          ref_code,
          patient_name,
          phone,
          email: email || null,
          department: dept.name,
          specialist,
          appointment_date,
          time_slot,
          insurance_provider,
          estimated_ksh,
          notes: notes || null,
          status: "Scheduled",
        })
        .select()
        .single();
      if (!error) inserted = data;
      else lastError = error.message;
    }

    if (!inserted) {
      return NextResponse.json({ error: lastError || "Could not save appointment." }, { status: 500 });
    }

    // Upsert patient record (non-blocking failure)
    try {
      await supabase.from("clinic_patients").upsert(
        {
          patient_name,
          phone,
          email: email || null,
          insurance_provider,
          last_visit: appointment_date,
        },
        { onConflict: "phone" }
      );
    } catch {
      // Patient registry is secondary to the appointment itself
    }

    // Non-blocking n8n webhook notification (4s timeout)
    const webhookUrl = process.env.N8N_CLINIC_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "clinic_appointment_created",
            appointment: inserted,
            source: "lavington-dental-medical-web",
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
      } catch {
        // Non-blocking: appointment is already persisted in Supabase
      }
    }

    const whatsappText = encodeURIComponent(
      `Hello Lavington Dental & Medical, I just booked an appointment (${inserted.ref_code}) for ${patient_name} — ${dept.name} with ${specialist} on ${appointment_date} at ${time_slot}.`
    );
    const whatsappUrl = `https://wa.me/254113196070?text=${whatsappText}`;

    return NextResponse.json({ appointment: inserted, ref_code: inserted.ref_code, whatsappUrl }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit appointment" },
      { status: 500 }
    );
  }
}
