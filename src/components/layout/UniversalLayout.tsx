"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  HelpCircle,
  Settings,
  ShieldCheck,
  Archive,
  Home,
  Lock,
  Wifi,
  BatteryFull,
  ArrowLeft,
  Key,
  Smartphone,
} from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { resolveFirmBranding } from "@/lib/branding";
import { DEMO_MODE } from "@/lib/licensing";
import { Badge } from "@/components/ui/Badge";

export function UniversalLayout({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, license, simulateLicense, records, isHydrated } = useShuidi();
  const [viewport, setViewport] = useState("mobile");
  const pathname = usePathname();
  const router = useRouter();

  const isOwnerTool = pathname === "/owner-keygen";
  const isRootTab = ["/", "/records", "/help", "/settings", "/license"].includes(
    pathname
  );

  const navItems = [
    { href: "/", label: t.dashboard, icon: Home },
    { href: "/records", label: t.recordsArchive, icon: Archive },
    { href: "/help", label: t.helpManual, icon: HelpCircle },
    { href: "/settings", label: t.settings, icon: Settings },
    { href: "/license", label: t.licenseManager, icon: ShieldCheck },
  ];

  const firstId = records[0]?.id || "mipa-01";
  const demoScreens = [
    { label: t["Home / Activation Gate"], href: "/" },
    { label: t["Test Setup (Resume & GPS)"], href: "/test/setup" },
    { label: t["Live Test & Woah Stopwatch"], href: `/test/run/${firstId}` },
    { label: t["Analytics & PDF/CSV Export"], href: `/test/analytics/${firstId}` },
    { label: t["Records Archive"], href: "/records" },
    { label: t["Field Manual (EN / IT)"], href: "/help" },
    { label: t["Settings & Firm Branding"], href: "/settings" },
    { label: t["Device License Status"], href: "/license" },
  ];

  const isExpired = license.status === "EXPIRED";
  const isUnlicensed = license.status === "UNLICENSED";
  const branding = resolveFirmBranding(license);

  return (
    <div className="min-h-screen bg-[#0B1120] print:bg-white flex flex-col items-center justify-center md:py-5 md:px-4 print:p-0 print:block">
      {/* Top Presentation Control Bar (Outside the Android App - Hidden in Print) */}
      <div className="no-print hidden md:flex flex-wrap items-center justify-center gap-3 mb-4 bg-[#1E293B] border border-[#334155] rounded-2xl px-4 py-2 shadow-lg max-w-4xl">
        {/* 2-Surface Switcher */}
        <div className="flex items-center gap-1 bg-[#0F172A] p-1 rounded-xl border border-[#334155]">
          <button
            type="button"
            onClick={() => router.push("/")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              !isOwnerTool
                ? "bg-[#0A4D94] text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{t["SHUIDI Android App"]}</span>
          </button>
          <button
            type="button"
            onClick={() => router.push("/owner-keygen")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              isOwnerTool
                ? "bg-[#F59E0B] text-[#0F172A]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>{t["BMC Key Generator (Owner)"]}</span>
          </button>
        </div>

        <select aria-label={t.viewport} value={viewport} onChange={e => setViewport(e.target.value)} className="bg-slate-900 text-white rounded-lg p-2 text-xs">
          <option value="mobile">{t.mobileViewport}</option><option value="desktop">{t.desktopViewport}</option>
        </select>
        <button className="text-white text-xs" onClick={() => setLang(lang === "EN" ? "IT" : "EN")}>{lang === "EN" ? "Italiano" : "English"}</button>
        {/* Screen Jumper (Visible when viewing Android App) */}
        {!isOwnerTool && (
          <select
            value={
              demoScreens.find((s) => s.href === pathname)?.href || pathname
            }
            onChange={(e) => router.push(e.target.value)}
            className="bg-[#0F172A] text-white text-xs border border-[#475569] rounded-xl px-3 py-1.5 focus:outline-none cursor-pointer"
          >
            {demoScreens.map((s) => (
              <option key={s.href} value={s.href}>
                {s.label}
              </option>
            ))}
          </select>
        )}

        {/* License State Simulator (Outside Android App UI) */}
        {DEMO_MODE && !isOwnerTool && (
          <div className="flex items-center gap-1 text-[11px]">
            <span className="text-slate-400 font-semibold mr-1">{t["State:"]}</span>
            <button
              type="button"
              onClick={() => simulateLicense("ACTIVE")}
              className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                license.status === "ACTIVE"
                  ? "bg-[#16A34A] text-white"
                  : "bg-[#0F172A] text-slate-300 hover:bg-[#334155]"
              }`}
            >{t["Active"]}</button>
            <button
              type="button"
              onClick={() => simulateLicense("EXPIRED")}
              className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                license.status === "EXPIRED"
                  ? "bg-[#D97706] text-white"
                  : "bg-[#0F172A] text-slate-300 hover:bg-[#334155]"
              }`}
            >{t["Expired"]}</button>
            <button
              type="button"
              onClick={() => {
                simulateLicense("UNLICENSED");
                router.push("/");
              }}
              className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                license.status === "UNLICENSED"
                  ? "bg-[#DC2626] text-white"
                  : "bg-[#0F172A] text-slate-300 hover:bg-[#334155]"
              }`}
            >{t["Locked"]}</button>
          </div>
        )}
      </div>

      {/* SURFACE 2: BMC OWNER STANDALONE UTILITY (Rendered Outside Phone Frame) */}
      {isOwnerTool ? (
        <div className="w-full max-w-2xl px-4 py-6">{isHydrated ? children : <p>{t.loading}</p>}</div>
      ) : (
        /* SURFACE 1: CENTERED ANDROID PHONE DEVICE FRAME (Unwrapped in @media print) */
        <div data-viewport={viewport} className={`app-viewport w-full h-[100dvh] ${viewport === "mobile" ? "md:w-[400px] md:h-[810px] md:rounded-[42px] md:border-[10px] md:border-[#1E293B]" : "md:max-w-7xl md:h-[88dvh] md:rounded-2xl"} overflow-hidden bg-[#F1F5F9] flex flex-col print:w-full print:h-auto print:border-0 print:rounded-none print:shadow-none print:bg-white print:overflow-visible`}>
          {/* Simulated Android Status Bar */}
          <div className="no-print hidden md:flex items-center justify-between px-5 pt-2.5 pb-1 bg-[#083B70] text-white text-[11px] font-medium shrink-0">
            <span>09:41</span>
            <div className="w-20 h-4 bg-[#0F172A] rounded-full mx-auto" />
            <div className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5" />
              <BatteryFull className="w-4 h-4" />
            </div>
          </div>

          {/* Android Material 3 Top App Bar */}
          <header className="no-print bg-[#0A4D94] text-white shadow-sm shrink-0">
            <div className="h-14 px-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {!isRootTab && (
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/15 cursor-pointer shrink-0"
                    aria-label={t["Go Back"]}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <Link href="/" className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                    {branding.logoSrc ? (
                      <Image
                        src={branding.logoSrc}
                        alt={branding.alt}
                        width={28}
                        height={32}
                        className="w-full h-full object-contain"
                        unoptimized
                      />
                    ) : (
                      <span className="text-[11px] font-extrabold text-[#0A4D94]">
                        {branding.badgeText}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-base tracking-wide">
                        {t.appName}
                      </span>
                      <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-semibold">
                        {branding.badgeText}
                      </span>
                    </div>
                    <p className="text-[10px] text-blue-100 leading-none truncate">
                      {t.appSubtitle}
                    </p>
                  </div>
                </Link>
              </div>

              <Link href="/license" className="shrink-0">
                {license.status === "ACTIVE" && (
                  <Badge variant="success" className="cursor-pointer">{t["Licensed"]}</Badge>
                )}
                {isExpired && (
                  <Badge variant="warning" className="cursor-pointer">{t["Read-Only"]}</Badge>
                )}
                {isUnlicensed && (
                  <Badge variant="danger" className="cursor-pointer">{t["Locked"]}</Badge>
                )}
              </Link>
            </div>
          </header>

          {/* Expired Read-Only Banner */}
          {isExpired && pathname !== "/license" && (
            <div className="no-print bg-[#FEF3C7] border-b border-[#FDE68A] px-3 py-2 text-xs text-[#92400E] shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-medium min-w-0">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t["License expired (Read-Only)."]}</span>
                </div>
                <Link
                  href="/license"
                  className="font-bold underline text-[#0A4D94] shrink-0"
                >{t["Renew"]}</Link>
              </div>
            </div>
          )}

          {/* Scrollable Android Viewport Content */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4 overscroll-contain no-scrollbar print:overflow-visible print:p-0">
            {!isHydrated ? <p>{t.loading}</p> : (isUnlicensed && !["/", "/license", "/help"].includes(pathname)) || (isExpired && (pathname === "/test/setup" || pathname.startsWith("/test/run/"))) ? <div className="space-y-4 p-4"><p>{t.accessBlocked}</p><Link className="underline" href="/license">{t.licenseTitle}</Link><Link className="block underline" href="/">{t.returnHome}</Link></div> : children}
          </main>

          {/* Android Material 3 Bottom Navigation Bar */}
          {!isUnlicensed && (
            <nav className="no-print bg-white border-t border-[#E2E8F0] flex items-center justify-around h-16 px-1 shrink-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center justify-center flex-1 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      active ? "text-[#0A4D94] font-bold" : "text-[#475569]"
                    }`}
                  >
                    <div
                      className={`px-3 py-0.5 rounded-full transition-colors ${
                        active ? "bg-[#E0F2FE]" : ""
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="mt-0.5 leading-tight">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Android Gesture Pill */}
          <div className="no-print hidden md:flex justify-center py-1.5 bg-white shrink-0">
            <div className="w-28 h-1 bg-[#CBD5E1] rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
}
