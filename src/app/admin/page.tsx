"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, RefreshCw, Search, Trash2 } from "lucide-react";
import { APPOINTMENT_STATUSES, formatKsh, type Appointment, type AppointmentStatus } from "@/lib/clinic-data";

const STATUS_STYLE: Record<AppointmentStatus, string> = {
  Scheduled: "border-[#C5A46D]/60 bg-[#C5A46D]/15 text-[#7a5f2e]",
  Confirmed: "border-[#4A6B5D]/50 bg-[#4A6B5D]/12 text-[#2f4a3e]",
  "Checked In": "border-[#132622] bg-[#132622] text-[#FAFBF9]",
  Completed: "border-[#132622]/20 bg-[#F1F3EF] text-[#3d4d47]",
  Cancelled: "border-[#9b4a3a]/40 bg-[#9b4a3a]/10 text-[#9b4a3a]",
};

function nairobiToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function csvEscape(v: unknown) {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function AdminPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<string>("All");
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load");
      setAppointments(json.appointments || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const today = nairobiToday();

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return appointments.filter((a) => {
      if (status !== "All" && a.status !== status) return false;
      if (!needle) return true;
      return [a.patient_name, a.phone, a.email, a.ref_code, a.department, a.specialist, a.insurance_provider]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle));
    });
  }, [appointments, status, q]);

  const kpis = useMemo(() => {
    const active = appointments.filter((a) => a.status !== "Cancelled");
    return {
      total: appointments.length,
      today: appointments.filter((a) => a.appointment_date === today && a.status !== "Cancelled").length,
      confirmed: appointments.filter((a) => a.status === "Confirmed" || a.status === "Checked In").length,
      revenue: active.reduce((sum, a) => sum + (a.estimated_ksh || 0), 0),
    };
  }, [appointments, today]);

  async function updateStatus(id: string, next: AppointmentStatus) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setAppointments((list) => list.map((a) => (a.id === id ? { ...a, status: next } : a)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string, ref: string) {
    if (!window.confirm(`Delete appointment ${ref}?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setAppointments((list) => list.filter((a) => a.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  }

  function exportCsv() {
    const header = ["ref_code", "patient_name", "phone", "email", "department", "specialist", "appointment_date", "time_slot", "insurance_provider", "estimated_ksh", "status", "notes", "created_at"];
    const rows = filtered.map((a) => header.map((h) => csvEscape((a as unknown as Record<string, unknown>)[h])).join(","));
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lavington-appointments-${today}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const StatusSelect = ({ a }: { a: Appointment }) => (
    <select
      value={a.status}
      disabled={busyId === a.id}
      onChange={(e) => void updateStatus(a.id, e.target.value as AppointmentStatus)}
      aria-label={`Status for ${a.ref_code}`}
      className={`w-full border px-2 py-1.5 font-tabular text-[11px] uppercase tracking-[0.08em] outline-none ${STATUS_STYLE[a.status]}`}
    >
      {APPOINTMENT_STATUSES.map((s) => (
        <option key={s} value={s} className="bg-white text-[#132622]">
          {s}
        </option>
      ))}
    </select>
  );

  return (
    <div className="min-h-screen bg-[#F1F3EF] text-[#132622]">
      <header className="border-b border-[#FAFBF9]/10 bg-[#132622] text-[#FAFBF9]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-10">
          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex h-9 w-9 items-center justify-center border border-[#FAFBF9]/20 transition hover:border-[#C5A46D]" aria-label="Back to website">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="font-tabular text-[10px] uppercase tracking-[0.24em] text-[#C5A46D]">Lavington Dental &amp; Medical</p>
              <h1 className="font-editorial text-[28px] leading-none md:text-[34px]">Patient Bookings &amp; Clinic Desk</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void load()} className="inline-flex items-center gap-2 border border-[#FAFBF9]/20 px-3.5 py-2 text-[12px] transition hover:border-[#C5A46D]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 bg-[#C5A46D] px-3.5 py-2 text-[12px] font-semibold text-[#132622] transition hover:bg-[#DCC493]">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 md:px-10">
        <section className="grid grid-cols-2 gap-px border border-[#132622]/12 bg-[#132622]/12 lg:grid-cols-4">
          {[
            ["Total Appointments", String(kpis.total), "All bookings on record"],
            ["Today's Visits", String(kpis.today), today],
            ["Confirmed Patients", String(kpis.confirmed), "Confirmed + checked in"],
            ["Estimated Revenue", formatKsh(kpis.revenue), "Excludes cancelled"],
          ].map(([label, value, sub]) => (
            <div key={label} className="min-w-0 bg-[#FAFBF9] p-4 md:p-6">
              <p className="font-tabular text-[9.5px] uppercase tracking-[0.2em] text-[#55635d] md:text-[10.5px]">{label}</p>
              <p className="mt-3 truncate font-editorial text-[30px] leading-none md:text-[44px]">{value}</p>
              <p className="mt-2 truncate font-tabular text-[10.5px] text-[#55635d]">{sub}</p>
            </div>
          ))}
        </section>

        <section className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {["All", ...APPOINTMENT_STATUSES].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`shrink-0 border px-3.5 py-2 text-[12px] font-medium transition ${status === s ? "border-[#132622] bg-[#132622] text-[#FAFBF9]" : "border-[#132622]/15 bg-white hover:border-[#C5A46D]"}`}
              >
                {s}
                <span className="ml-2 font-tabular text-[10px] opacity-70">{s === "All" ? appointments.length : appointments.filter((a) => a.status === s).length}</span>
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 border border-[#132622]/15 bg-white px-3 py-2 md:w-80">
            <Search className="h-4 w-4 text-[#55635d]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient, ref, specialist…" className="w-full bg-transparent text-[13px] outline-none" />
          </label>
        </section>

        {error && <p className="mt-4 border-l-2 border-[#9b4a3a] bg-white px-4 py-2 text-[13px]">{error}</p>}

        {/* Desktop table */}
        <section className="mt-5 hidden overflow-hidden border border-[#132622]/12 bg-white md:block">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#132622] text-[#FAFBF9]">
              <tr className="font-tabular text-[10px] uppercase tracking-[0.16em]">
                <th className="px-4 py-3 font-medium">Ref</th>
                <th className="px-4 py-3 font-medium">Patient</th>
                <th className="px-4 py-3 font-medium">Department / Specialist</th>
                <th className="px-4 py-3 font-medium">Date · Slot</th>
                <th className="px-4 py-3 font-medium">Cover</th>
                <th className="px-4 py-3 text-right font-medium">Est. KSh</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-2 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#132622]/8">
              {filtered.map((a) => (
                <tr key={a.id} className="align-middle transition hover:bg-[#FAFBF9]">
                  <td className="whitespace-nowrap px-4 py-3 font-tabular text-[12px] text-[#4A6B5D]">{a.ref_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{a.patient_name}</p>
                    <p className="font-tabular text-[11px] text-[#55635d]">{a.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{a.department}</p>
                    <p className="text-[11.5px] text-[#55635d]">{a.specialist}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-tabular text-[12px]">
                    {a.appointment_date}
                    <span className="block text-[#55635d]">{a.time_slot}</span>
                  </td>
                  <td className="px-4 py-3 text-[12px]">{a.insurance_provider}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-tabular text-[12px]">{formatKsh(a.estimated_ksh || 0)}</td>
                  <td className="w-[150px] px-4 py-3">
                    <StatusSelect a={a} />
                  </td>
                  <td className="px-2 py-3">
                    <button type="button" onClick={() => void remove(a.id, a.ref_code)} aria-label={`Delete ${a.ref_code}`} className="p-2 text-[#55635d] transition hover:text-[#9b4a3a]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#55635d]">
                    No appointments match this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {/* Mobile cards */}
        <section className="mt-5 space-y-3 md:hidden">
          {filtered.map((a) => (
            <article key={a.id} className="border border-[#132622]/12 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-tabular text-[11px] text-[#4A6B5D]">{a.ref_code}</p>
                  <p className="mt-1 font-editorial text-[24px] leading-none">{a.patient_name}</p>
                  <p className="mt-1 font-tabular text-[11.5px] text-[#55635d]">{a.phone}</p>
                </div>
                <button type="button" onClick={() => void remove(a.id, a.ref_code)} aria-label={`Delete ${a.ref_code}`} className="p-1.5 text-[#55635d]">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#132622]/8 pt-3 text-[12.5px]">
                <div className="col-span-2">
                  <dt className="font-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#55635d]">Department</dt>
                  <dd>{a.department} · {a.specialist}</dd>
                </div>
                <div>
                  <dt className="font-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#55635d]">When</dt>
                  <dd className="font-tabular">{a.appointment_date} · {a.time_slot}</dd>
                </div>
                <div>
                  <dt className="font-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#55635d]">Est. / Cover</dt>
                  <dd><span className="font-tabular">{formatKsh(a.estimated_ksh || 0)}</span> · {a.insurance_provider}</dd>
                </div>
              </dl>
              <div className="mt-3">
                <StatusSelect a={a} />
              </div>
            </article>
          ))}
          {!loading && filtered.length === 0 && <p className="border border-[#132622]/12 bg-white px-4 py-8 text-center text-[13px] text-[#55635d]">No appointments match this view.</p>}
        </section>
      </main>
    </div>
  );
}
