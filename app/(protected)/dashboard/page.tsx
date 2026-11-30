"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Dog,
  FileText,
  Heart,
  PlusCircle,
  ShieldCheck,
  Lock,
  ArrowRight,
  Clock,
  CheckCircle2,
  Stethoscope,
  ChevronRight,
  User,
  Settings,
  Sparkles,
  MessageSquare,
  Send,
  Paperclip,
  Check,
} from "lucide-react";
import { usePLFStore } from "@/lib/store";
import { DogCard } from "@/components/DogCard";

function DashboardContent() {
  const searchParams = useSearchParams();
  const {
    currentUser,
    switchPersona,
    dogs,
    applications,
    favorites,
    escrows,
    conversations,
    sendMessage,
    startConversation,
    markConversationRead,
  } = usePLFStore();

  const [activeTab, setActiveTab] = useState<
    "overview" | "applications" | "listings" | "favorites" | "messages"
  >("overview");
  const [selectedConvId, setSelectedConvId] = useState<string>("");
  const [chatInputText, setChatInputText] = useState("");
  const [chatAttachment, setChatAttachment] = useState<string>("");
  const [showNewInquiryModal, setShowNewInquiryModal] = useState(false);
  const [newInquiryDogId, setNewInquiryDogId] = useState("");
  const [newInquirySubject, setNewInquirySubject] = useState("");
  const [newInquiryMessage, setNewInquiryMessage] = useState("");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "favorites" || tab === "applications" || tab === "listings" || tab === "messages") {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Derived user specific items
  const myApplications = applications.filter(
    (app) => app.applicant_email === currentUser.email || currentUser.role === "admin"
  );
  const myListings = dogs.filter(
    (d) =>
      d.rehomer_email === currentUser.email ||
      (currentUser.role === "rehomer" && !d.rehomer_email) ||
      currentUser.role === "admin"
  );
  const myFavorites = dogs.filter((d) => favorites.includes(d.id));
  const myConversations = conversations.filter(
    (c) =>
      c.user_email === currentUser.email ||
      currentUser.role === "admin"
  );
  const unreadMessagesCount = myConversations.reduce(
    (sum, c) => (currentUser.role === "admin" ? sum + c.unread_by_admin : sum + c.unread_by_user),
    0
  );

  // Auto-select first conversation if none selected
  useEffect(() => {
    if (activeTab === "messages") {
      if (!selectedConvId && myConversations.length > 0) {
        setSelectedConvId(myConversations[0].id);
        markConversationRead(myConversations[0].id);
      } else if (selectedConvId) {
        markConversationRead(selectedConvId);
      }
    }
  }, [activeTab, selectedConvId, myConversations, markConversationRead]);

  const getApplicationProgress = (status: string) => {
    switch (status) {
      case "pending_admin":
        return { step: 1, label: "Admin Vetting in Progress" };
      case "approved":
        return { step: 2, label: "Approved • Deposit Escrow Required" };
      case "deposit_paid":
        return { step: 3, label: "Escrow Secured • Vet Voucher Issued" };
      case "vet_clearing":
        return { step: 4, label: "SAVC Health Check Complete" };
      case "ready_handover":
        return { step: 5, label: "Ready for Safe Handover" };
      case "completed":
        return { step: 6, label: "Adoption Finalized 🎉" };
      default:
        return { step: 1, label: status };
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Greeting Header */}
      <div className="rounded-[2.5rem] border border-slate-200/90 bg-white p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-3xl object-cover border-2 border-brand-200 shadow-xs shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Welcome back, {currentUser.name}! 👋
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                    currentUser.role === "admin"
                      ? "bg-purple-100 text-purple-800"
                      : currentUser.role === "rehomer"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {currentUser.role}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {currentUser.location} • {currentUser.email}
              </p>
            </div>
          </div>

          {/* Persona View Indicator */}
          <div className="flex flex-col items-start md:items-end gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Member Role:
            </span>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
              {(["adopter", "rehomer"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => switchPersona(r)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold capitalize transition ${
                    currentUser.role === r
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {r}
                </button>
              ))}
              {currentUser.role === "admin" && (
                <Link
                  href="/admin"
                  className="rounded-lg px-3 py-1 text-xs font-bold bg-purple-600 text-white shadow-xs hover:bg-purple-700 transition"
                >
                  Admin Operations →
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
          {[
            { id: "overview", label: "Overview", count: undefined },
            { id: "applications", label: "My Applications", count: myApplications.length },
            { id: "listings", label: "My Dog Listings", count: myListings.length },
            { id: "favorites", label: "Saved Favorites", count: myFavorites.length },
            { id: "messages", label: "Care Team Inquiries", count: unreadMessagesCount > 0 ? unreadMessagesCount : undefined },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isActive
                    ? "bg-brand-600 text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Panels */}
      <div className="mt-8">
        {/* OVERVIEW PANEL */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-150">
            {/* Quick Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div
                onClick={() => setActiveTab("applications")}
                className="group cursor-pointer rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-brand-300 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 text-xl">
                    📬
                  </div>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {myApplications.length}
                  </span>
                </div>
                <h3 className="mt-4 font-bold text-slate-900 text-sm">Active Applications</h3>
                <p className="mt-1 text-xs text-slate-500">Track vetting, escrow & handover progress</p>
                <div className="mt-3 flex items-center text-xs font-bold text-brand-600">
                  <span>View applications</span>
                  <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab("listings")}
                className="group cursor-pointer rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-brand-300 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                    <Dog className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {myListings.length}
                  </span>
                </div>
                <h3 className="mt-4 font-bold text-slate-900 text-sm">My Dog Listings</h3>
                <p className="mt-1 text-xs text-slate-500">Manage companion profiles & vet vouchers</p>
                <div className="mt-3 flex items-center text-xs font-bold text-brand-600">
                  <span>Manage listings</span>
                  <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab("favorites")}
                className="group cursor-pointer rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-brand-300 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 text-xl">
                    ❤️
                  </div>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {myFavorites.length}
                  </span>
                </div>
                <h3 className="mt-4 font-bold text-slate-900 text-sm">Saved Wishlist</h3>
                <p className="mt-1 text-xs text-slate-500">Dogs you have saved for later review</p>
                <div className="mt-3 flex items-center text-xs font-bold text-brand-600">
                  <span>View saved dogs</span>
                  <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab("messages")}
                className="group cursor-pointer rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-brand-300 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {myConversations.length}
                  </span>
                </div>
                <h3 className="mt-4 font-bold text-slate-900 text-sm">Care Team Desk</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {unreadMessagesCount > 0
                    ? `${unreadMessagesCount} unread message${unreadMessagesCount > 1 ? "s" : ""}`
                    : "Direct inquiries & meet-and-greets"}
                </p>
                <div className="mt-3 flex items-center text-xs font-bold text-brand-600">
                  <span>Open messages</span>
                  <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition" />
                </div>
              </div>
            </div>

            {/* Recent Application Tracker Highlight */}
            {myApplications.length > 0 && (
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-brand-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      Latest Application Progress
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveTab("applications")}
                    className="text-xs font-bold text-brand-600 hover:text-brand-700"
                  >
                    View all ({myApplications.length})
                  </button>
                </div>

                <div className="mt-6 space-y-6">
                  {myApplications.slice(0, 2).map((app) => {
                    const progress = getApplicationProgress(app.status);
                    return (
                      <div
                        key={app.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={app.dog_image}
                              alt={app.dog_name}
                              className="h-12 w-12 rounded-xl object-cover border border-slate-200"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{app.dog_name}</span>
                                <span className="font-mono text-xs text-slate-400">({app.id})</span>
                              </div>
                              <div className="text-xs font-semibold text-brand-700 mt-0.5">
                                {progress.label}
                              </div>
                            </div>
                          </div>

                          {/* Quick action buttons per status */}
                          <div className="flex items-center gap-2 self-start sm:self-center">
                            {app.status === "approved" && (
                              <Link
                                href={`/checkout/${app.id}`}
                                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                              >
                                Pay Escrow Deposit →
                              </Link>
                            )}
                            {app.status === "deposit_paid" && (
                              <Link
                                href={`/rehomer/voucher/${app.dog_id}`}
                                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
                              >
                                View 15% Vet Voucher →
                              </Link>
                            )}
                            <Link
                              href={`/dogs/${app.dog_id}`}
                              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Dog Profile
                            </Link>
                          </div>
                        </div>

                        {/* Progress Step Bar */}
                        <div className="grid grid-cols-5 gap-2 pt-2">
                          {[
                            { num: 1, label: "Applied" },
                            { num: 2, label: "Approved" },
                            { num: 3, label: "Escrow Paid" },
                            { num: 4, label: "SAVC Vet Cleared" },
                            { num: 5, label: "Handover Complete" },
                          ].map((s) => (
                            <div key={s.num} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  progress.step >= s.num ? "bg-emerald-500" : "bg-slate-200"
                                }`}
                              />
                              <span
                                className={`text-[10px] block truncate font-medium ${
                                  progress.step >= s.num ? "text-emerald-700" : "text-slate-400"
                                }`}
                              >
                                {s.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MY APPLICATIONS PANEL */}
        {activeTab === "applications" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">My Adoption Applications</h2>
                <p className="text-xs text-slate-500">Track and manage your applications in real-time.</p>
              </div>
              <Link
                href="/dogs"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xs"
              >
                Find More Dogs
              </Link>
            </div>

            {myApplications.length > 0 ? (
              <div className="space-y-4">
                {myApplications.map((app) => {
                  const progress = getApplicationProgress(app.status);
                  return (
                    <div
                      key={app.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.dog_image}
                            alt={app.dog_name}
                            className="h-14 w-14 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-base">{app.dog_name}</span>
                              <span className="font-mono text-xs text-slate-400">({app.id})</span>
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                {app.status}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Submitted: {new Date(app.submitted_at).toLocaleDateString()} • Escrow Status:{" "}
                              {currentUser.role === "admin"
                                ? `R ${app.escrow_deposit_zar.toLocaleString("en-ZA")} (Admin)`
                                : "PLF Protected Trust"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {app.status === "approved" && (
                            <Link
                              href={`/checkout/${app.id}`}
                              className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                            >
                              Pay Escrow Deposit →
                            </Link>
                          )}
                          {app.status === "deposit_paid" && (
                            <Link
                              href={`/rehomer/voucher/${app.dog_id}`}
                              className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
                            >
                              View Vet Voucher
                            </Link>
                          )}
                          <Link
                            href={`/dogs/${app.dog_id}`}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            View Dog
                          </Link>
                        </div>
                      </div>

                      {app.admin_notes && (
                        <div className="rounded-xl bg-white p-3 border border-slate-200 text-xs text-slate-600">
                          <span className="font-bold text-slate-800">PLF Ops Note: </span>
                          {app.admin_notes}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                <p className="text-sm">You haven't submitted any adoption applications yet.</p>
                <Link
                  href="/dogs"
                  className="mt-4 inline-flex rounded-xl bg-brand-600 px-6 py-2.5 text-xs font-bold text-white"
                >
                  Browse Available Dogs
                </Link>
              </div>
            )}
          </div>
        )}

        {/* MY LISTINGS PANEL */}
        {activeTab === "listings" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">My Dog Listings</h2>
                <p className="text-xs text-slate-500">
                  Manage your listings, vet discount vouchers, and clearance documents.
                </p>
              </div>
              <Link
                href="/rehomer/new-dog"
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
              >
                + List a New Dog
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {myListings.map((dog) => (
                <div
                  key={dog.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={dog.primary_image}
                      alt={dog.name}
                      className="h-44 w-full object-cover"
                    />
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{dog.name}</h3>
                          <p className="text-xs text-slate-500">{dog.breed}</p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {dog.status}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Placement Escrow:</span>
                        {currentUser.role === "admin" ? (
                          <span className="font-bold text-purple-700 font-mono">
                            R {dog.listing_price_zar.toLocaleString("en-ZA")} (Admin)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <ShieldCheck className="h-3 w-3" />
                            PLF Protected
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex gap-2">
                    <Link
                      href={`/rehomer/voucher/${dog.id}`}
                      className="flex-1 text-center rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Vet Voucher
                    </Link>
                    <Link
                      href={`/rehomer/upload-clearance/${dog.id}`}
                      className="flex-1 text-center rounded-xl bg-brand-600 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                    >
                      Clearance
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SAVED FAVORITES PANEL */}
        {activeTab === "favorites" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Saved Wishlist Dogs</h2>
                <p className="text-xs text-slate-500">Companions you've saved for future adoption.</p>
              </div>
              <span className="text-xs font-bold text-rose-600">
                {myFavorites.length} dogs bookmarked
              </span>
            </div>

            {myFavorites.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {myFavorites.map((dog) => (
                  <DogCard key={dog.id} dog={dog} />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                <Heart className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm">You haven't added any dogs to your wishlist yet.</p>
                <Link
                  href="/dogs"
                  className="mt-4 inline-flex rounded-xl bg-brand-600 px-6 py-2.5 text-xs font-bold text-white shadow-xs"
                >
                  Explore Dogs
                </Link>
              </div>
            )}
          </div>
        )}

        {/* DIRECT CARE TEAM INQUIRIES & CHAT PANEL */}
        {activeTab === "messages" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden animate-in fade-in duration-150">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 p-6 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">
                    Direct Care Team Communications
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Private channel with PLF Operations & Welfare Officers. Ask companion questions, submit perimeter fence photos, or coordinate home visits.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowNewInquiryModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-brand-700 shrink-0"
              >
                <PlusCircle className="h-4 w-4" />
                <span>New Inquiry</span>
              </button>
            </div>

            {/* Safety Intermediary Protocol Notice */}
            <div className="bg-amber-50/90 border-b border-amber-200/90 px-6 py-2.5 flex items-center gap-2.5 text-xs text-amber-950">
              <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                <strong>100% Admin Intermediary Protocol:</strong> All messages are routed exclusively through PLF Operations. Direct communication between adopters and rehomers is strictly prohibited for security, welfare verification, and fraud prevention.
              </span>
            </div>

            {/* Split Screen Layout */}
            <div className="grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
              {/* Left Column: Conversation List */}
              <div className="md:col-span-5 lg:col-span-4 border-r border-slate-100 bg-stone-50/50 flex flex-col">
                <div className="p-3 border-b border-slate-100 bg-white">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block px-2 py-1">
                    Your Inquiries ({myConversations.length})
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                  {myConversations.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" />
                      <p className="text-xs">No active inquiries yet.</p>
                    </div>
                  ) : (
                    myConversations.map((conv) => {
                      const isSelected = selectedConvId === conv.id;
                      const hasUnread =
                        currentUser.role === "admin"
                          ? conv.unread_by_admin > 0
                          : conv.unread_by_user > 0;

                      return (
                        <button
                          key={conv.id}
                          onClick={() => {
                            setSelectedConvId(conv.id);
                            markConversationRead(conv.id);
                          }}
                          className={`w-full text-left p-4 transition flex items-start gap-3 ${
                            isSelected
                              ? "bg-white border-l-4 border-l-brand-600 shadow-xs"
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
                            <div className="h-11 w-11 rounded-xl bg-brand-50 flex items-center justify-center text-brand-700 font-bold shrink-0 border border-brand-100">
                              <Dog className="h-5 w-5" />
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="text-xs font-bold text-slate-900 truncate">
                                {conv.dog_name ? `About ${conv.dog_name}` : conv.subject}
                              </h4>
                              {hasUnread && (
                                <span className="h-2 w-2 rounded-full bg-brand-600 shrink-0" />
                              )}
                            </div>

                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {conv.subject}
                            </p>

                            <p className="text-[11px] text-slate-600 truncate mt-1">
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
                                  ? "Pending Team"
                                  : conv.status === "waiting_user"
                                  ? "Team Replied"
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
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Chat Stream & Message Input */}
              <div className="md:col-span-7 lg:col-span-8 flex flex-col bg-white">
                {(() => {
                  const activeConv = myConversations.find((c) => c.id === selectedConvId);

                  if (!activeConv) {
                    return (
                      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                        <MessageSquare className="h-12 w-12 text-slate-300 mb-3" />
                        <h3 className="text-sm font-bold text-slate-700">No conversation selected</h3>
                        <p className="text-xs text-slate-500 max-w-sm mt-1">
                          Select an inquiry thread from the left or click "New Inquiry" to contact the PLF Desk.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="flex-1 flex flex-col h-full">
                      {/* Thread Top Bar */}
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-stone-50/40">
                        <div className="flex items-center gap-3 min-w-0">
                          {activeConv.dog_image && (
                            <img
                              src={activeConv.dog_image}
                              alt={activeConv.dog_name || "Dog"}
                              className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {activeConv.subject}
                            </h3>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500">
                              {activeConv.dog_name && <span>Dog: <strong>{activeConv.dog_name}</strong></span>}
                              <span>•</span>
                              <span>Inquiry ID: {activeConv.id}</span>
                            </div>
                          </div>
                        </div>

                        {activeConv.dog_id && (
                          <Link
                            href={`/dogs/${activeConv.dog_id}`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 shrink-0"
                          >
                            View Dog Listing
                          </Link>
                        )}
                      </div>

                      {/* Messages Stream */}
                      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 max-h-[420px]">
                        {activeConv.messages.map((msg) => {
                          const isMe = msg.sender_role === currentUser.role;
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[11px] font-bold text-slate-700">
                                  {msg.sender_name}
                                </span>
                                {msg.is_admin && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.2 text-[9px] font-bold text-emerald-700 border border-emerald-200">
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
                                  isMe
                                    ? "bg-brand-600 text-white rounded-br-xs"
                                    : "bg-stone-100 text-stone-900 rounded-bl-xs border border-stone-200/60"
                                }`}
                              >
                                {msg.message}

                                {msg.attachment_name && (
                                  <div
                                    className={`mt-2.5 flex items-center gap-2 rounded-xl p-2 text-[11px] font-medium ${
                                      isMe
                                        ? "bg-brand-700/60 border border-white/20 text-white"
                                        : "bg-white border border-stone-200 text-stone-800"
                                    }`}
                                  >
                                    <Paperclip className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">{msg.attachment_name}</span>
                                    <span className="ml-auto text-[10px] opacity-75">Verified</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Reply Input Bar */}
                      <div className="p-4 border-t border-slate-100 bg-stone-50/30 space-y-3">
                        {chatAttachment && (
                          <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs text-emerald-800">
                            <Paperclip className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Attached: <strong>{chatAttachment}</strong></span>
                            <button
                              type="button"
                              onClick={() => setChatAttachment("")}
                              className="text-emerald-700 hover:text-emerald-900 font-bold ml-1 text-sm"
                            >
                              ×
                            </button>
                          </div>
                        )}

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!chatInputText.trim() && !chatAttachment) return;
                            sendMessage(activeConv.id, chatInputText, chatAttachment || undefined);
                            setChatInputText("");
                            setChatAttachment("");
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={chatInputText}
                            onChange={(e) => setChatInputText(e.target.value)}
                            placeholder="Type a message or response to PLF team..."
                            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 bg-white"
                          />

                          <button
                            type="submit"
                            className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-brand-700 flex items-center gap-1.5 transition shrink-0"
                          >
                            <span>Send</span>
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </form>

                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-600">Quick Attachments:</span>
                          <button
                            type="button"
                            onClick={() => setChatAttachment("Garden_Perimeter_Fence_1.8m.jpg")}
                            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 hover:bg-slate-50 text-[10px]"
                          >
                            📎 Yard Fence Photo
                          </button>
                          <button
                            type="button"
                            onClick={() => setChatAttachment("SAVC_Vet_Clinic_Receipt.pdf")}
                            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 hover:bg-slate-50 text-[10px]"
                          >
                            📎 Vet Receipt
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* NEW INQUIRY MODAL */}
        {showNewInquiryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">New Inquiry to PLF Desk</h3>
                    <p className="text-[11px] text-slate-500">Ask questions or request meet-and-greets</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewInquiryModal(false)}
                  className="rounded-full p-1 text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Related Companion Dog (Optional)
                  </label>
                  <select
                    value={newInquiryDogId}
                    onChange={(e) => setNewInquiryDogId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="">General Platform Inquiry (No specific dog)</option>
                    {dogs.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.breed}) - {d.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Inquiry Subject
                  </label>
                  <input
                    type="text"
                    value={newInquirySubject}
                    onChange={(e) => setNewInquirySubject(e.target.value)}
                    placeholder="e.g., Cat compatibility check or weekend meet-and-greet"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Message
                  </label>
                  <textarea
                    rows={4}
                    value={newInquiryMessage}
                    onChange={(e) => setNewInquiryMessage(e.target.value)}
                    placeholder="Provide details for the welfare officer..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewInquiryModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newInquirySubject.trim() && !newInquiryDogId) return;
                    const createdId = startConversation(
                      newInquiryDogId || undefined,
                      newInquirySubject.trim() || undefined,
                      newInquiryMessage.trim() || undefined
                    );
                    setSelectedConvId(createdId);
                    setShowNewInquiryModal(false);
                    setNewInquiryDogId("");
                    setNewInquirySubject("");
                    setNewInquiryMessage("");
                  }}
                  className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-700"
                >
                  Submit Inquiry
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading your dashboard...</p>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
