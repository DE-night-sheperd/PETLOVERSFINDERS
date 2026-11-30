"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  FileText,
  Users,
  Coins,
  Stethoscope,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  ArrowRight,
  Filter,
  Search,
  Lock,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Heart,
  AlertTriangle,
  FileCheck,
  Check,
  MessageSquare,
  Send,
  Paperclip,
  Dog,
} from "lucide-react";
import { usePLFStore } from "@/lib/store";

export default function AdminPage() {
  const {
    currentUser,
    dogs,
    applications,
    escrows,
    clearances,
    vaccineIncentives,
    donationPoolStats,
    conversations,
    updateDogStatus,
    updateApplicationStatus,
    releaseEscrow,
    verifyVetClearance,
    reviewVaccineIncentive,
    adminReplyMessage,
    markConversationRead,
    addToast,
    resetToDefaults,
  } = usePLFStore();

  const [activeTab, setActiveTab] = useState<
    "listings" | "applications" | "escrow" | "clearances" | "incentives" | "conversations"
  >("listings");
  const [adminSearch, setAdminSearch] = useState("");
  const [selectedAdminConvId, setSelectedAdminConvId] = useState<string>("");
  const [adminReplyText, setAdminReplyText] = useState("");
  const [convStatusFilter, setConvStatusFilter] = useState<"all" | "waiting_admin" | "waiting_user" | "resolved">("all");

  // Strict Admin Role Guard
  if (currentUser.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4 border border-rose-200">
          <Lock className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Restricted Operations Area</h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
          The PLF Operations Command Center is strictly restricted to authorized welfare personnel. Normal member profiles do not have clearance to view this portal.
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white shadow-xs"
          >
            <span>Return to User Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  // Derived statistics
  const pendingReviewDogs = dogs.filter((d) => d.status === "pending_review");
  const pendingApps = applications.filter((a) => a.status === "pending_admin");
  const pendingClearances = clearances.filter((c) => !c.verified);
  const pendingIncentives = vaccineIncentives.filter((i) => i.status === "pending_review");
  const pendingInquiries = conversations.filter((c) => c.status === "waiting_admin" || c.unread_by_admin > 0);
  const escrowHeldTotal = escrows
    .filter((e) => e.status === "held_in_escrow")
    .reduce((sum, e) => sum + e.amount_zar, 0);
  const releasedTotal = escrows
    .filter((e) => e.status === "released_to_rehomer")
    .reduce((sum, e) => sum + e.rehomer_payout_zar, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-700">
            <ShieldCheck className="h-4 w-4" />
            <span>PLF Operations & Risk Governance</span>
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Operations Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review listings, vet applications, oversee escrow trust, and verify strict SAVC vaccine subsidy claims.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={resetToDefaults}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo State</span>
          </button>

          <Link
            href="/dogs"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-slate-800"
          >
            View Live Marketplace →
          </Link>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          {
            label: "Pending Listings",
            val: pendingReviewDogs.length,
            tab: "listings",
            tone: "text-amber-700 bg-amber-50 border-amber-200",
          },
          {
            label: "Adoptions Queue",
            val: pendingApps.length,
            tab: "applications",
            tone: "text-blue-700 bg-blue-50 border-blue-200",
          },
          {
            label: "SAVC Clearances",
            val: pendingClearances.length,
            tab: "clearances",
            tone: "text-purple-700 bg-purple-50 border-purple-200",
          },
          {
            label: "Vaccine Grants Queue",
            val: pendingIncentives.length,
            tab: "incentives",
            tone: "text-rose-700 bg-rose-50 border-rose-200",
          },
          {
            label: "Escrow in Trust",
            val: `R ${escrowHeldTotal.toLocaleString("en-ZA")}`,
            tab: "escrow",
            tone: "text-emerald-700 bg-emerald-50 border-emerald-200",
          },
          {
            label: "Bark Back Fund",
            val: `R ${donationPoolStats.total_donated_zar.toLocaleString("en-ZA")}`,
            tab: "incentives",
            tone: "text-amber-800 bg-amber-100/70 border-amber-300",
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            onClick={() => setActiveTab(kpi.tab as any)}
            className={`rounded-2xl border p-4 text-left shadow-xs transition hover:scale-[1.02] ${kpi.tone}`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 block truncate">
              {kpi.label}
            </span>
            <span className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight block truncate">
              {kpi.val}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "listings", label: "Listings Queue", count: pendingReviewDogs.length, icon: FileText },
            { id: "applications", label: "Adoptions Queue", count: pendingApps.length, icon: Users },
            { id: "escrow", label: "Escrow & Payouts", count: escrows.length, icon: Coins },
            { id: "clearances", label: "Vet Clearances", count: pendingClearances.length, icon: Stethoscope },
            {
              id: "incentives",
              label: "Vaccine Grants (Anti-Fraud)",
              count: pendingIncentives.length,
              icon: Heart,
            },
            {
              id: "conversations",
              label: "Inquiries & Chat Desk",
              count: pendingInquiries.length,
              icon: MessageSquare,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                      isActive ? "bg-amber-400 text-slate-950" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Admin Quick Search */}
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search records / SA ID..."
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* Tab Content Panels */}
      <div className="mt-6">
        {/* TAB 1: LISTINGS QUEUE */}
        {activeTab === "listings" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Dog Listings Review & Oversight</h2>
              <span className="text-xs text-slate-500">{dogs.length} total listings</span>
            </div>

            <div className="divide-y divide-slate-100">
              {dogs
                .filter((d) =>
                  adminSearch
                    ? d.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
                      d.breed.toLowerCase().includes(adminSearch.toLowerCase())
                    : true
                )
                .map((dog) => (
                  <div
                    key={dog.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={dog.primary_image}
                        alt={dog.name}
                        className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{dog.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              dog.status === "active"
                                ? "bg-emerald-50 text-emerald-700"
                                : dog.status === "pending_review"
                                ? "bg-amber-100 text-amber-800"
                                : dog.status === "adopted"
                                ? "bg-slate-100 text-slate-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {dog.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {dog.breed} • {dog.location} • Fee: R{" "}
                          {dog.listing_price_zar.toLocaleString("en-ZA")}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Rehomer: {dog.rehomer_name || "Community Foster"} (
                          {dog.rehomer_email || "N/A"})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Link
                        href={`/dogs/${dog.id}`}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Preview
                      </Link>

                      {dog.status === "pending_review" ? (
                        <>
                          <button
                            onClick={() => updateDogStatus(dog.id, "active")}
                            className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                          >
                            Approve & Publish
                          </button>
                          <button
                            onClick={() => updateDogStatus(dog.id, "rejected")}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            Decline
                          </button>
                        </>
                      ) : dog.status === "active" ? (
                        <button
                          onClick={() => updateDogStatus(dog.id, "pending_review")}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Unpublish
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 2: APPLICATIONS QUEUE */}
        {activeTab === "applications" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Adoption Applications Queue</h2>
              <span className="text-xs text-slate-500">{applications.length} applications</span>
            </div>

            <div className="divide-y divide-slate-100">
              {applications.map((app) => (
                <div key={app.id} className="py-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 font-bold text-xs">
                        APP
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900">{app.id}</span>
                          <span className="text-sm font-bold text-slate-900">
                            for {app.dog_name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              app.status === "deposit_paid"
                                ? "bg-purple-100 text-purple-800"
                                : app.status === "approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : app.status === "completed"
                                ? "bg-slate-900 text-white"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Applicant: {app.applicant_name} ({app.applicant_email}) • {app.applicant_phone} • {app.city}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {app.status === "pending_admin" && (
                        <>
                          <button
                            onClick={() => updateApplicationStatus(app.id, "approved")}
                            className="rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                          >
                            Approve for Escrow
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(app.id, "rejected")}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            Decline
                          </button>
                        </>
                      )}

                      {app.status === "approved" && (
                        <Link
                          href={`/checkout/${app.id}`}
                          className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                        >
                          Open Checkout Gateway
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/70 text-xs text-slate-600 space-y-1.5">
                    <div>
                      <strong>Housing: </strong> {app.housing_type} • Yard fenced:{" "}
                      {app.yard_fenced ? "✅ Yes" : "❌ No"}
                    </div>
                    <div>
                      <strong>Other Pets: </strong> {app.pet_details || "None reported"}
                    </div>
                    <div>
                      <strong>Care Notes: </strong> {app.experience_notes}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ESCROW & PAYOUTS */}
        {activeTab === "escrow" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">PLF Central Escrow Trust Vault</h2>
              <span className="text-xs font-mono text-emerald-600 font-bold">
                Held: R {escrowHeldTotal.toLocaleString("en-ZA")}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {escrows.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{tx.dog_name}'s Adoption Deposit</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            tx.status === "held_in_escrow"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {tx.status === "held_in_escrow" ? "Locked in Escrow" : "Disbursed to Rehomer"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Ref: {tx.transaction_ref} • Gateway: {tx.payment_method}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Total: R {tx.amount_zar.toLocaleString("en-ZA")} (Rehomer 90%: R{" "}
                        {tx.rehomer_payout_zar.toLocaleString("en-ZA")} | PLF 10%: R {tx.platform_fee_zar})
                      </div>
                    </div>
                  </div>

                  <div>
                    {tx.status === "held_in_escrow" ? (
                      <button
                        onClick={() => releaseEscrow(tx.id)}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                      >
                        Authorize Rehomer Payout (90%)
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">
                        Paid out on {new Date(tx.released_at || "").toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SAVC CLEARANCES */}
        {activeTab === "clearances" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">SAVC Veterinary Clearances Queue</h2>
              <span className="text-xs text-slate-500">{clearances.length} records</span>
            </div>

            <div className="divide-y divide-slate-100">
              {clearances.map((clr) => (
                <div
                  key={clr.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{clr.dog_name}</span>
                        <span className="text-xs text-slate-600">• {clr.clinic_name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            clr.verified
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {clr.verified ? "SAVC Verified" : "Pending Check"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Examined by: {clr.vet_name} (Reg: {clr.savc_reg_number}) on {clr.examination_date}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 italic">
                        "{clr.notes}"
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={clr.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View Document
                    </a>

                    {!clr.verified && (
                      <button
                        onClick={() => verifyVetClearance(clr.id)}
                        className="rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                      >
                        Verify & Clear Handover
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: VACCINE SUBSIDY GRANTS & ANTI-FRAUD QUEUE */}
        {activeTab === "incentives" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-rose-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Bark Back Community Vaccine Grants (Anti-Fraud Vetting)
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Strictly review SASSA proof, income documentation, and South African ID Luhn checks.
                  Direct non-cash clinic vouchers are issued upon approval.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800 border border-amber-300">
                  Pool: R {donationPoolStats.total_donated_zar.toLocaleString("en-ZA")}
                </span>
                <Link
                  href="/donate"
                  className="rounded-xl bg-amber-500 px-3 py-1 text-xs font-bold text-white hover:bg-amber-600 shadow-xs"
                >
                  View Donor Wall
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              {vaccineIncentives
                .filter((app) =>
                  adminSearch
                    ? app.applicant_name.toLowerCase().includes(adminSearch.toLowerCase()) ||
                      app.sa_id_number.includes(adminSearch) ||
                      app.pet_name.toLowerCase().includes(adminSearch.toLowerCase())
                    : true
                )
                .map((grant) => (
                  <div
                    key={grant.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900">{grant.id}</span>
                          <span className="font-bold text-slate-900">
                            {grant.pet_name} ({grant.pet_breed})
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              grant.status === "voucher_issued" || grant.status === "approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : grant.status === "declined"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {grant.status === "voucher_issued" ? "Voucher Issued" : grant.status}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 mt-1">
                          Applicant: <strong>{grant.applicant_name}</strong> • SA ID:{" "}
                          <span className="font-mono font-bold text-slate-800">{grant.sa_id_number}</span> •{" "}
                          {grant.city} ({grant.residential_address})
                        </div>

                        <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-2 items-center">
                          <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                            Category: {grant.income_bracket.replace(/_/g, " ").toUpperCase()}
                          </span>
                          <span>•</span>
                          <span>Assigned Clinic: <strong>{grant.preferred_partner_clinic}</strong></span>
                        </div>
                      </div>

                      {/* Review Buttons */}
                      <div className="flex flex-wrap items-center gap-2 self-start">
                        {grant.status === "pending_review" ? (
                          <>
                            <button
                              onClick={() => reviewVaccineIncentive(grant.id, "voucher_issued")}
                              className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                            >
                              Approve & Issue SAVC Voucher (R 350)
                            </button>
                            <button
                              onClick={() => reviewVaccineIncentive(grant.id, "declined", "Declined: Insufficient means verification.")}
                              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                            >
                              Flag Fraud / Decline
                            </button>
                          </>
                        ) : grant.voucher_code ? (
                          <Link
                            href={`/vaccine-incentive/voucher/${grant.id}`}
                            className="rounded-xl bg-purple-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-purple-800 flex items-center gap-1"
                          >
                            <span>View Non-Cash Voucher</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        ) : null}
                      </div>
                    </div>

                    {/* Hardship note & Document Inspection */}
                    <div className="rounded-xl bg-white p-3.5 border border-slate-200 text-xs text-slate-600 space-y-2">
                      <p className="italic text-slate-700">"{grant.hardship_reason}"</p>
                      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-2 text-[11px]">
                        <span className="text-slate-400">Attached Proofs:</span>
                        <span className="flex items-center gap-1 text-brand-700 font-semibold underline">
                          <FileText className="h-3 w-3" /> {grant.proof_of_income_doc}
                        </span>
                        <span className="flex items-center gap-1 text-brand-700 font-semibold underline">
                          <FileCheck className="h-3 w-3" /> {grant.proof_of_residence_doc}
                        </span>
                        <span className="flex items-center gap-1 text-emerald-700 font-bold ml-auto">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Anti-Fraud Sworn Declaration Signed
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* DIRECT USER INQUIRIES & CHAT DESK */}
        {activeTab === "conversations" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden animate-in fade-in duration-150">
            {/* Header */}
            <div className="border-b border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-50/50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">
                    User Inquiries & Direct Support Desk
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Direct communication desk with registered adopters and rehomers. Review fence photos, clarify requirements, and coordinate meet-and-greets.
                </p>
              </div>

              {/* Status Filters */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "waiting_admin", label: "Needs Admin Reply" },
                  { id: "waiting_user", label: "Waiting for User" },
                  { id: "resolved", label: "Resolved" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setConvStatusFilter(f.id as any)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      convStatusFilter === f.id
                        ? "bg-purple-700 text-white shadow-xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Split Screen Desk */}
            <div className="grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
              {/* Left Column: Inquiry Threads */}
              <div className="md:col-span-5 lg:col-span-4 border-r border-slate-100 bg-stone-50/30 flex flex-col">
                <div className="p-3 border-b border-slate-100 bg-white flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Inquiry Queue ({conversations.length})
                  </span>
                  {pendingInquiries.length > 0 && (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                      {pendingInquiries.length} action required
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[560px]">
                  {(() => {
                    const filtered = conversations.filter((c) => {
                      if (convStatusFilter !== "all" && c.status !== convStatusFilter) return false;
                      if (adminSearch.trim()) {
                        const q = adminSearch.toLowerCase();
                        return (
                          c.user_name.toLowerCase().includes(q) ||
                          c.user_email.toLowerCase().includes(q) ||
                          (c.dog_name && c.dog_name.toLowerCase().includes(q)) ||
                          c.subject.toLowerCase().includes(q)
                        );
                      }
                      return true;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="p-8 text-center text-slate-400">
                          <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" />
                          <p className="text-xs">No inquiries match criteria.</p>
                        </div>
                      );
                    }

                    const activeId = selectedAdminConvId || filtered[0]?.id;

                    return filtered.map((conv) => {
                      const isSelected = activeId === conv.id;

                      return (
                        <button
                          key={conv.id}
                          onClick={() => {
                            setSelectedAdminConvId(conv.id);
                            markConversationRead(conv.id);
                          }}
                          className={`w-full text-left p-4 transition flex items-start gap-3 ${
                            isSelected
                              ? "bg-white border-l-4 border-l-purple-700 shadow-xs"
                              : "hover:bg-white/80"
                          }`}
                        >
                          {conv.dog_image ? (
                            <img
                              src={conv.dog_image}
                              alt={conv.dog_name || "Dog"}
                              className="h-11 w-11 rounded-xl object-cover shrink-0 border border-slate-200"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 font-bold shrink-0 border border-purple-100">
                              <Dog className="h-5 w-5" />
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="text-xs font-bold text-slate-900 truncate">
                                {conv.user_name}
                              </h4>
                              <span
                                className={`rounded px-1.5 py-0.2 text-[9px] uppercase font-bold ${
                                  conv.user_role === "adopter"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-blue-50 text-blue-700 border border-blue-200"
                                }`}
                              >
                                {conv.user_role}
                              </span>
                            </div>

                            <p className="text-[11px] font-semibold text-slate-700 truncate mt-0.5">
                              {conv.dog_name ? `About ${conv.dog_name}: ` : ""}
                              {conv.subject}
                            </p>

                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {conv.last_message}
                            </p>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                  conv.status === "waiting_admin"
                                    ? "bg-amber-100 text-amber-800"
                                    : conv.status === "waiting_user"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {conv.status === "waiting_admin"
                                  ? "Needs Reply"
                                  : conv.status === "waiting_user"
                                  ? "Waiting on User"
                                  : conv.status}
                              </span>

                              <span className="text-[10px] text-slate-400">
                                {new Date(conv.last_message_at).toLocaleDateString("en-ZA", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Right Column: Chat History & Admin Action Panel */}
              <div className="md:col-span-7 lg:col-span-8 flex flex-col bg-white">
                {(() => {
                  const currentConv =
                    conversations.find((c) => c.id === selectedAdminConvId) || conversations[0];

                  if (!currentConv) {
                    return (
                      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                        <MessageSquare className="h-12 w-12 text-slate-300 mb-3" />
                        <h3 className="text-sm font-bold text-slate-700">No conversation selected</h3>
                        <p className="text-xs text-slate-500 max-w-sm mt-1">
                          Select an inquiry from the queue to review details and respond.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="flex-1 flex flex-col h-full">
                      {/* Active Inquiry Header */}
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-stone-50/50">
                        <div className="flex items-center gap-3 min-w-0">
                          {currentConv.dog_image ? (
                            <img
                              src={currentConv.dog_image}
                              alt={currentConv.dog_name || "Dog"}
                              className="h-11 w-11 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 font-bold shrink-0 border border-purple-100">
                              <Dog className="h-5 w-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-900 truncate">
                                {currentConv.subject}
                              </h3>
                              <span className="rounded-md bg-purple-100 px-2 py-0.2 text-[10px] font-bold text-purple-800">
                                {currentConv.user_role.toUpperCase()}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                              <span>User: <strong>{currentConv.user_name}</strong> ({currentConv.user_email})</span>
                              {currentConv.dog_name && (
                                <>
                                  <span>•</span>
                                  <span>Dog: <strong>{currentConv.dog_name}</strong></span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {currentConv.dog_id && (
                          <Link
                            href={`/dogs/${currentConv.dog_id}`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 shrink-0"
                          >
                            View Dog Profile
                          </Link>
                        )}
                      </div>

                      {/* Chat Messages Log */}
                      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 max-h-[380px]">
                        {currentConv.messages.map((msg) => {
                          const isFromAdmin = msg.is_admin;
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isFromAdmin ? "items-end" : "items-start"}`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[11px] font-bold text-slate-700">
                                  {msg.sender_name}
                                </span>
                                {isFromAdmin && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-purple-50 px-2 py-0.2 text-[9px] font-bold text-purple-700 border border-purple-200">
                                    <ShieldCheck className="h-2.5 w-2.5" />
                                    PLF Operations
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-400">
                                  {new Date(msg.created_at).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>

                              <div
                                className={`rounded-2xl px-4 py-3 max-w-[85%] text-xs leading-relaxed shadow-xs ${
                                  isFromAdmin
                                    ? "bg-purple-700 text-white rounded-br-xs"
                                    : "bg-stone-100 text-stone-900 rounded-bl-xs border border-stone-200/60"
                                }`}
                              >
                                {msg.message}

                                {msg.attachment_name && (
                                  <div
                                    className={`mt-2.5 flex items-center gap-2 rounded-xl p-2 text-[11px] font-medium ${
                                      isFromAdmin
                                        ? "bg-purple-800/80 border border-white/20 text-white"
                                        : "bg-white border border-stone-200 text-stone-800"
                                    }`}
                                  >
                                    <Paperclip className="h-3.5 w-3.5 shrink-0 text-purple-600" />
                                    <span className="truncate">{msg.attachment_name}</span>
                                    <span className="ml-auto text-[10px] font-semibold text-emerald-600">
                                      Verified Compliant
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Admin Canned Quick Responses */}
                      <div className="px-4 py-2 bg-stone-50 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Quick Admin Templates:
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAdminReplyText(
                              "We have inspected your perimeter fence photos and confirmed compliance with our 1.8m animal containment requirement. You are approved for the next stage."
                            )
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-700 hover:bg-slate-100 transition"
                        >
                          🏡 Fence & Yard Compliant
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAdminReplyText(
                              "We are happy to coordinate an official introductory home meet-and-greet with the dog. Our field welfare volunteer will attend to supervise. Does this Saturday at 11:00 AM suit you?"
                            )
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-700 hover:bg-slate-100 transition"
                        >
                          🗓️ Meet & Greet Scheduled
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAdminReplyText(
                              "Your SAVC veterinary clearance voucher has been issued directly to your profile. Please present the voucher code to your participating clinic prior to checkup."
                            )
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-700 hover:bg-slate-100 transition"
                        >
                          🩺 SAVC Voucher Confirmed
                        </button>
                      </div>

                      {/* Admin Reply Input */}
                      <div className="p-4 border-t border-slate-100 bg-white">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!adminReplyText.trim()) return;
                            adminReplyMessage(currentConv.id, adminReplyText);
                            setAdminReplyText("");
                          }}
                          className="space-y-3"
                        >
                          <textarea
                            rows={3}
                            value={adminReplyText}
                            onChange={(e) => setAdminReplyText(e.target.value)}
                            placeholder="Type official administrative reply to user..."
                            className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:outline-none focus:border-purple-600 bg-stone-50/30"
                          />

                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-400">
                              Replying as <strong>PLF Admin Desk (Sister Lerato / Officer Mokoena)</strong>
                            </span>

                            <button
                              type="submit"
                              className="rounded-xl bg-purple-700 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-800 flex items-center gap-1.5 transition"
                            >
                              <span>Send Official Reply</span>
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
