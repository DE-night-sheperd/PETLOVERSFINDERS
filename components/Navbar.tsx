"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  Menu,
  X,
  ShieldCheck,
  PlusCircle,
  LayoutDashboard,
  Dog,
  ChevronDown,
  User,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Utensils,
  MessageSquare,
} from "lucide-react";
import { usePLFStore } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const {
    favorites,
    currentUser,
    switchPersona,
    applications,
    dogs,
    vaccineIncentives,
    conversations,
  } = usePLFStore();

  const unreadMessagesCount =
    currentUser.role === "admin"
      ? conversations.reduce((sum, c) => sum + c.unread_by_admin, 0)
      : conversations.reduce(
          (sum, c) => (c.user_email === currentUser.email ? sum + c.unread_by_user : sum),
          0
        );

  const pendingAdminCount =
    dogs.filter((d) => d.status === "pending_review").length +
    applications.filter((a) => a.status === "pending_admin").length +
    vaccineIncentives.filter((i) => i.status === "pending_review").length +
    conversations.filter((c) => c.status === "waiting_admin" || c.unread_by_admin > 0).length;

  const navLinks = [
    { label: "Browse Dogs", href: "/dogs", icon: Dog },
    { label: "List a Dog", href: "/rehomer/new-dog", icon: PlusCircle },
    { label: "Vaccine Subsidy", href: "/vaccine-incentive", icon: Stethoscope },
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ...(currentUser.role === "admin"
      ? [
          {
            label: "Admin Portal",
            href: "/admin",
            icon: ShieldCheck,
            badge: pendingAdminCount > 0 ? pendingAdminCount : undefined,
          },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/85 backdrop-blur-md transition-all shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs transition group-hover:bg-brand-700">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <circle cx="12" cy="11" r="2" fill="currentColor" />
              <circle cx="9" cy="8.5" r="1" fill="currentColor" />
              <circle cx="15" cy="8.5" r="1" fill="currentColor" />
            </svg>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 font-extrabold tracking-tight text-slate-900 leading-tight">
              <span className="text-lg">petLovers</span>
              <span className="text-lg text-brand-600">Finders</span>
              <span className="rounded-md bg-stone-100 border border-stone-200 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">
                ZA
              </span>
            </div>
            <span className="text-[10px] font-medium text-stone-500">Verified South African Rehoming</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-brand-600" : "text-slate-400"}`} />
                <span>{link.label}</span>
                {link.badge && (
                  <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-white shadow-xs">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Donate Button + Favorites + Persona Switcher */}
        <div className="hidden md:flex items-center gap-3">
          {/* Highlighted Donate Button */}
          <Link
            href="/donate"
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:from-amber-600 hover:to-amber-700 hover:shadow-soft"
          >
            <Heart className="h-3.5 w-3.5 fill-white" />
            <span>Donate & Feed</span>
          </Link>

          {/* Wishlist / Favorites Pill */}
          <Link
            href="/dashboard?tab=favorites"
            className="group flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-rose-300 hover:bg-rose-50"
            title="View saved dogs"
          >
            <Heart
              className={`h-4 w-4 ${
                favorites.length > 0
                  ? "fill-rose-500 text-rose-500"
                  : "text-slate-400 group-hover:text-rose-500"
              }`}
            />
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 group-hover:bg-rose-100 group-hover:text-rose-700">
              {favorites.length}
            </span>
          </Link>

          {/* Direct Support & Messages Pill */}
          <Link
            href={currentUser.role === "admin" ? "/admin" : "/dashboard?tab=messages"}
            className="group flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-brand-300 hover:bg-brand-50"
            title="Care Team Inquiries & Messages"
          >
            <MessageSquare
              className={`h-4 w-4 ${
                unreadMessagesCount > 0 ? "text-brand-600" : "text-slate-400 group-hover:text-brand-600"
              }`}
            />
            <span className="hidden sm:inline text-xs font-semibold text-slate-700">Messages</span>
            {unreadMessagesCount > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadMessagesCount}
              </span>
            )}
          </Link>

          {/* Persona Switcher / Role Selector (Live Testing Helper) */}
          <div className="relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-2 pr-3 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-white hover:border-slate-300"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-6 w-6 rounded-full object-cover border border-slate-200"
              />
              <span className="max-w-[100px] truncate">{currentUser.name}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] uppercase font-bold tracking-wider ${
                  currentUser.role === "admin"
                    ? "bg-purple-100 text-purple-700"
                    : currentUser.role === "rehomer"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {currentUser.role}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {roleMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl ring-1 ring-black/5 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                onMouseLeave={() => setRoleMenuOpen(false)}
              >
                <div className="px-3 py-2 border-b border-stone-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Active Account
                  </div>
                  <div className="text-xs font-semibold text-stone-800 mt-0.5">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-stone-500">
                    {currentUser.email}
                  </div>
                </div>

                <div className="mt-1 space-y-1">
                  <div className="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Switch Account Role
                  </div>
                  <button
                    onClick={() => {
                      switchPersona("adopter");
                      setRoleMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition ${
                      currentUser.role === "adopter"
                        ? "bg-emerald-50 text-emerald-900 font-semibold"
                        : "hover:bg-stone-50 text-stone-700"
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <div className="flex-1">
                      <div className="font-medium">Adopter View</div>
                      <div className="text-[10px] text-stone-500">Search & Apply for Dogs</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      switchPersona("rehomer");
                      setRoleMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition ${
                      currentUser.role === "rehomer"
                        ? "bg-blue-50 text-blue-900 font-semibold"
                        : "hover:bg-stone-50 text-stone-700"
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <div className="flex-1">
                      <div className="font-medium">Rehomer View</div>
                      <div className="text-[10px] text-stone-500">List Dogs & Manage Vouchers</div>
                    </div>
                  </button>

                  {currentUser.role === "admin" && (
                    <button
                      onClick={() => {
                        switchPersona("admin");
                        setRoleMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs bg-purple-50 text-purple-900 font-semibold"
                    >
                      <div className="h-2 w-2 rounded-full bg-purple-500" />
                      <div className="flex-1">
                        <div className="font-medium">PLF Operations Admin</div>
                        <div className="text-[10px] text-stone-500">Escrow & Vet Clearances</div>
                      </div>
                    </button>
                  )}
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 flex flex-col gap-1">
                  <Link
                    href="/donate"
                    onClick={() => setRoleMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-amber-700 font-semibold hover:bg-amber-50"
                  >
                    <Heart className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    <span>Donate to Bark Back Fund</span>
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setRoleMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>My Profile & Settings</span>
                  </Link>
                  <Link
                    href="/privacy-settings"
                    onClick={() => setRoleMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>POPIA Privacy Controls</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/donate"
            className="flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold text-white"
          >
            <Heart className="h-3.5 w-3.5 fill-white" />
            <span>Donate</span>
          </Link>
          <Link
            href="/dashboard?tab=favorites"
            className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-2 text-slate-700"
          >
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
            <span className="text-xs font-bold">{favorites.length}</span>
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="border-b border-slate-200 bg-white px-4 pt-3 pb-6 md:hidden">
          <div className="space-y-1">
            <Link
              href="/donate"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-3 text-sm font-bold text-white shadow-xs"
            >
              <Heart className="h-4 w-4 fill-white" />
              <span>Donate to Feed & Vaccinate Dogs</span>
            </Link>

            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 mb-2">Account Role:</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  switchPersona("adopter");
                  setIsOpen(false);
                }}
                className={`rounded-xl p-2 text-center text-xs font-semibold ${
                  currentUser.role === "adopter"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Adopter
              </button>
              <button
                onClick={() => {
                  switchPersona("rehomer");
                  setIsOpen(false);
                }}
                className={`rounded-xl p-2 text-center text-xs font-semibold ${
                  currentUser.role === "rehomer"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Rehomer
              </button>
            </div>
            {currentUser.role === "admin" && (
              <div className="mt-2">
                <button
                  onClick={() => {
                    switchPersona("admin");
                    setIsOpen(false);
                  }}
                  className="w-full rounded-xl p-2 text-center text-xs font-semibold bg-purple-100 text-purple-800"
                >
                  PLF Operations Admin
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
