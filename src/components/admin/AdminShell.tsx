"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Gift,
  Users,
  Images,
  Star,
  Settings,
  Search,
  Plus,
  ExternalLink,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type AdminTabId =
  | "overview"
  | "appointments"
  | "services"
  | "offers"
  | "stylists"
  | "gallery"
  | "reviews"
  | "settings";

interface NavItem {
  id: AdminTabId;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export function AdminShell({
  activeTab,
  onSelectTab,
  pendingCount,
  mode,
  adminEmail,
  globalSearch,
  onGlobalSearchChange,
  onQuickAddService,
  onQuickNewBooking,
  onLogout,
  toast,
  errorMsg,
  children,
}: {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  pendingCount: number;
  mode: "demo" | "supabase";
  adminEmail: string;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  onQuickAddService: () => void;
  onQuickNewBooking: () => void;
  onLogout: () => void;
  toast: string | null;
  errorMsg: string | null;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navGroups: Array<{ heading: string; items: NavItem[] }> = [
    {
      heading: "Main",
      items: [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        {
          id: "appointments",
          label: "Appointments",
          icon: CalendarDays,
          badge: pendingCount > 0 ? pendingCount : undefined,
        },
      ],
    },
    {
      heading: "Catalog & Brand",
      items: [
        { id: "services", label: "Services", icon: Scissors },
        { id: "offers", label: "Offers", icon: Gift },
        { id: "stylists", label: "Stylists", icon: Users },
        { id: "gallery", label: "Gallery", icon: Images },
      ],
    },
    {
      heading: "Engagement",
      items: [
        { id: "reviews", label: "Reviews", icon: Star },
        { id: "settings", label: "Settings", icon: Settings },
      ],
    },
  ];

  const activeTitle =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label ||
    "Overview";

  function handleNavClick(tab: AdminTabId) {
    onSelectTab(tab);
    setMobileNavOpen(false);
  }

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-[#0F0E0D] text-[#FAF7F2]">
      {/* Brand Header */}
      <div
        className={cn(
          "h-18 px-4 border-b border-white/10 flex items-center",
          collapsed && !isMobile ? "justify-center" : "justify-between"
        )}
      >
        {(!collapsed || isMobile) && (
          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-9 w-28 shrink-0">
              <Image
                src="/media/photos/logo-transparent.png"
                alt="Glow Lush Studio Admin"
                fill
                sizes="112px"
                className="object-contain object-left"
              />
            </div>
          </Link>
        )}
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-8 h-8 rounded-lg border border-white/10 hover:border-[#C89B3C]/60 text-[#FAF7F2]/70 hover:text-[#D4AF37] flex items-center justify-center transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded-lg border border-white/10 text-[#FAF7F2]/80 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-1.5">
            {(!collapsed || isMobile) && (
              <p className="px-3 text-[10px] uppercase tracking-[0.22em] text-[#FAF7F2]/40 font-medium">
                {group.heading}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={cn(
                      "w-full relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all cursor-pointer",
                      collapsed && !isMobile && "justify-center px-2",
                      active
                        ? "bg-gradient-to-r from-[#C89B3C]/20 to-[#C89B3C]/5 text-[#E5C983] font-medium border border-[#C89B3C]/35 shadow-xs"
                        : "text-[#FAF7F2]/70 hover:text-[#FAF7F2] hover:bg-white/5 border border-transparent"
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#D4AF37]"
                      />
                    )}
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        active ? "text-[#D4AF37]" : "text-[#FAF7F2]/60"
                      )}
                      aria-hidden="true"
                    />
                    {(!collapsed || isMobile) && (
                      <>
                        <span className="flex-1 text-left truncate">
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span className="rounded-full bg-[#C89B3C] text-[#0F0E0D] text-[10px] font-semibold px-2 py-0.5 tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn("px-4 pt-3", collapsed && !isMobile && "px-2")}>
        <div
          title={mode === "supabase" ? "Data: Supabase" : "Data: Demo (seed)"}
          className={cn(
            "flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-[#FAF7F2]/80",
            collapsed && !isMobile && "justify-center px-2"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 shrink-0 rounded-full",
              mode === "supabase" ? "bg-emerald-400" : "bg-[#D4AF37]"
            )}
          />
          {(!collapsed || isMobile) && (
            <span>
              Data: {mode === "supabase" ? "Supabase" : "Demo (seed)"}
            </span>
          )}
        </div>
      </div>

      {/* Sidebar Bottom Studio Pill */}
      {(!collapsed || isMobile) && (
        <div className="p-4 border-t border-white/10">
          <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#E5C983]">
              <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" aria-hidden="true" />
              <span className="font-medium">Glow Lush Studio</span>
            </div>
            <p className="text-[11px] text-[#FAF7F2]/60 leading-relaxed">
              Benz Circle, Vijayawada
            </p>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#D4AF37] hover:underline"
            >
              <span>Open Live Site</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F0E0D] flex">
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen border-r border-[#EAE2D3] transition-all duration-200 z-30",
          collapsed ? "w-[76px]" : "w-[250px]"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-In Sidebar Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#0F0E0D]/60 backdrop-blur-xs"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-[260px] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 h-18 bg-white/95 backdrop-blur-md border-b border-[#EAE2D3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded-xl border border-[#EAE2D3] flex items-center justify-center text-[#0F0E0D] hover:bg-[#FAF7F2] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">
                Boutique Studio Manager
              </p>
              <h1 className="font-display text-2xl text-[#0F0E0D] leading-tight">
                {activeTitle}
              </h1>
            </div>

            {mode === "demo" && (
              <span className="rounded-full bg-[#C89B3C]/15 border border-[#C89B3C]/45 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-[#8C681B] font-medium shrink-0">
                Demo Mode
              </span>
            )}
          </div>

          {/* Global Search + Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block w-56 xl:w-72">
              <Search
                className="w-4 h-4 text-[#6C6164] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder="Search bookings, services..."
                aria-label="Global admin search"
                className="w-full rounded-full bg-[#FAF7F2] border border-[#EAE2D3] pl-9 pr-3.5 py-2 text-xs text-[#0F0E0D] placeholder:text-[#6C6164] focus:border-[#C89B3C] focus:outline-none"
              />
            </div>

            {/* Quick Create Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setQuickMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F0E0D] hover:bg-[#241D20] text-[#FAF7F2] px-3.5 sm:px-4 py-2 text-xs uppercase tracking-wider font-medium shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span className="hidden sm:inline">Quick Add</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#FAF7F2]/60" aria-hidden="true" />
              </button>
              {quickMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-[#EAE2D3] shadow-xl py-1.5 z-40"
                  onMouseLeave={() => setQuickMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      onQuickNewBooking();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#0F0E0D] hover:bg-[#FAF7F2] flex items-center gap-2 cursor-pointer"
                  >
                    <CalendarDays className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>+ New Booking</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      onQuickAddService();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#0F0E0D] hover:bg-[#FAF7F2] flex items-center gap-2 cursor-pointer"
                  >
                    <Scissors className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>+ Add Service</span>
                  </button>
                </div>
              )}
            </div>

            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#EAE2D3] hover:border-[#C89B3C] bg-white px-3.5 py-2 text-xs uppercase tracking-wider text-[#0F0E0D] transition-colors"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3 h-3 text-[#C89B3C]" aria-hidden="true" />
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-label="Admin profile menu"
                className="inline-flex items-center gap-2 rounded-full border border-[#EAE2D3] bg-[#FAF7F2] hover:border-[#C89B3C] pl-1.5 pr-3 py-1 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#0F0E0D] text-[#D4AF37] text-xs font-semibold flex items-center justify-center uppercase">
                  {adminEmail.slice(0, 2)}
                </span>
                <span className="hidden xl:inline text-xs font-medium text-[#0F0E0D] max-w-[130px] truncate">
                  {adminEmail}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6C6164]" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#EAE2D3] shadow-xl py-2 z-40"
                  onMouseLeave={() => setProfileOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-[#EAE2D3]">
                    <p className="text-[11px] uppercase tracking-wider text-[#6C6164]">
                      Signed in as
                    </p>
                    <p className="text-xs font-medium text-[#0F0E0D] truncate mt-0.5">
                      {adminEmail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSelectTab("settings");
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs text-[#0F0E0D] hover:bg-[#FAF7F2] flex items-center gap-2 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>Studio Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-[1400px] w-full mx-auto space-y-6">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 text-sm flex items-center justify-between shadow-xs"
            >
              <span>{toast}</span>
            </div>
          )}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 text-rose-900 px-4 py-3 text-sm"
            >
              {errorMsg}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
