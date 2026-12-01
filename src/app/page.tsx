"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  FileText,
  Eye,
  AlertTriangle,
  Lock,
  Archive,
  BookOpen,
  MapPin,
  Copy,
  Check,
  AlertCircle,
  Globe,
  Calendar,
} from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { BMC_BRANDING, resolveFirmBranding } from "@/lib/branding";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DEMO_MODE } from "@/lib/licensing";
import { Badge } from "@/components/ui/Badge";

export default function AndroidHomePage() {
  const { records, t, lang, setLang, license, activateLicense, simulateLicense, isHydrated } =
    useShuidi();

  const [keyInput, setKeyInput] = useState("");
  const [keyErr, setKeyErr] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  if (!isHydrated) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-white border border-[#CBD5E1] p-1.5 flex items-center justify-center shadow-md overflow-hidden">
          <Image
            src={BMC_BRANDING.logoPath}
            alt={BMC_BRANDING.heading}
            width={56}
            height={64}
            className="w-full h-full object-contain"
            unoptimized
          />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#0A4D94] tracking-wide">
            SHUIDI
          </h1>
          <p className="text-xs text-[#475569]">
            {BMC_BRANDING.firmName}
          </p>
        </div>
      </div>
    );
  }

  const draftTests = records.filter((r) => r.status === "DRAFT");
  const isUnlicensed = license.status === "UNLICENSED";
  const isBlocked = license.status !== "ACTIVE";
  const branding = resolveFirmBranding(license);

  const handleCopyId = () => {
    navigator.clipboard?.writeText(license.deviceId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setKeyErr(null);
    try { await activateLicense(keyInput);  }
    catch (error) { setKeyErr(t[error instanceof Error ? error.message : "invalidKey"] || t.invalidKey); }
  };

  const handleDemoUnlock = () => simulateLicense("ACTIVE");

  // FIRST-LAUNCH GATE: Language Selection + BMC License Activation
  if (isUnlicensed) {
    return (
      <div className="space-y-4">
        <Card className="border-2 border-[#0A4D94]">
          <div className="bg-[#0A4D94] text-white text-center py-5 px-4">
            <div className="w-16 h-16 rounded-2xl bg-white p-1.5 flex items-center justify-center mx-auto mb-2.5 shadow-sm overflow-hidden">
              {branding.logoSrc ? (
                <Image
                  src={branding.logoSrc}
                  alt={branding.alt}
                  width={56}
                  height={64}
                  className="w-full h-full object-contain"
                  unoptimized
                />
              ) : (
                <span className="text-lg font-extrabold text-[#0A4D94]">
                  {branding.badgeText}
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold tracking-wide">SHUIDI</h1>
            <p className="text-xs text-blue-100 mt-0.5">
              {branding.isBmc
                ? `${BMC_BRANDING.firmName} - ${BMC_BRANDING.professional}`
                : license.firmName}
            </p>
          </div>

          <CardContent className="space-y-4 py-5">
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#475569]">
                <Globe className="w-3.5 h-3.5 text-[#0A4D94]" />
                <span>
                  {lang === "EN"
                    ? "1. Select Language"
                    : "1. Seleziona Lingua"}
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant={lang === "EN" ? "primary" : "outline"}
                  onClick={() => setLang("EN")}
                >
                  English
                </Button>
                <Button
                  type="button"
                  variant={lang === "IT" ? "primary" : "outline"}
                  onClick={() => setLang("IT")}
                >
                  Italiano
                </Button>
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#475569]">
                <Lock className="w-3.5 h-3.5 text-[#0A4D94]" />
                <span>
                  {lang === "EN"
                    ? "2. Device Activation (BMC License)"
                    : "2. Attivazione Dispositivo (Licenza BMC)"}
                </span>
              </label>

              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#475569] block">{t["Android Device ID"]}</span>
                  <code className="text-sm font-bold text-[#0A4D94]">
                    {license.deviceId}
                  </code>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyId}
                >
                  {copiedId ? (
                    <Check className="w-4 h-4 text-[#16A34A]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>

              <form onSubmit={handleActivate} className="space-y-3">
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="BMC-SHUIDI-..."
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0A4D94]"
                />
                {keyErr && (
                  <div className="flex items-center gap-1.5 text-xs text-[#DC2626]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{keyErr}</span>
                  </div>
                )}
                <Button type="submit" variant="primary" size="lg" className="w-full">
                  {lang === "EN"
                    ? "Activate & Enter SHUIDI"
                    : "Attiva ed Entra in SHUIDI"}
                </Button>
              </form>

              {DEMO_MODE && <div className="pt-2 border-t border-[#E2E8F0] text-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDemoUnlock}
                  className="text-[#0A4D94] underline text-xs w-full"
                >
                  {lang === "EN"
                    ? "Client Prototype Demo: Quick Unlock as BMC"
                    : "Demo Prototipo: Sblocco Rapido come BMC"}
                </Button>
              </div>}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // AUTHENTICATED ANDROID HOME SCREEN (Clean Mobile-First Layout)
  return (
    <div className="space-y-4">
      {/* Header & Single Primary CTA */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">{t.dashboard}</h1>
          <p className="text-xs text-[#475569] mt-0.5">{license.firmName}</p>
        </div>

        {isBlocked ? (
          <Button variant="primary" size="lg" disabled className="w-full">
            <Plus className="w-5 h-5" />
            <span>{t.startNewTest}</span>
          </Button>
        ) : (
          <Link href="/test/setup" className="block">
            <Button variant="success" size="lg" className="w-full shadow-sm">
              <Plus className="w-5 h-5" />
              <span>{t.startNewTest}</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Unfinished Draft Recovery Banner */}
      {draftTests.length > 0 && (
        <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#92400E]">{t["Unfinished Test:"]}{draftTests[0].testCode}
              </h3>
              <p className="text-xs text-[#92400E]">{t["Site:"]}{draftTests[0].projectName}
              </p>
            </div>
          </div>
          <Link href={`/test/run/${draftTests[0].id}`} className="block">
            <Button variant="primary" size="sm" className="w-full">{t["Resume Draft Test"]}</Button>
          </Link>
        </div>
      )}

      {/* Recent Field Investigations (max 5) */}
      <Card>
        <CardHeader className="flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              {t.recentTests} ({Math.min(5, records.length)}/{records.length})
            </h2>
            {records.length > 5 && (
              <p className="text-[11px] text-[#475569]">
                {t["Max 5 recent investigations shown on Home"]}
              </p>
            )}
          </div>
          <Link
            href="/records"
            className="text-xs font-semibold text-[#0A4D94] hover:underline shrink-0 whitespace-nowrap"
          >{t["View All &rarr;"]}</Link>
        </CardHeader>

        {records.length === 0 ? (
          <CardContent className="py-8 text-center space-y-3">
            <p className="text-sm text-[#475569]">{t.noTestsYet}</p>
            <Link href="/test/setup">
              <Button variant="primary">{t.startNewTest}</Button>
            </Link>
          </CardContent>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {records.slice(0, 5).map((rec) => (
              <div key={rec.id} className="p-4 space-y-3">
                {/* Row 1: Code + Status on left, Min Rate on right */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="font-bold text-[#0A4D94] text-base whitespace-nowrap">
                      {rec.testCode}
                    </span>
                    <Badge
                      variant={
                        rec.status === "COMPLETED" ? "success" : "warning"
                      }
                    >
                      {rec.status === "COMPLETED" ? t.completedOnly : t.draftsOnly}
                    </Badge>
                  </div>
                  <div className="text-right shrink-0 max-w-[52%]">
                    <span className="text-[10px] uppercase font-bold text-[#475569] block leading-tight">{t["Min Sat. Rate"]}</span>
                    <span className="text-sm font-bold text-[#16A34A] tabular-nums whitespace-nowrap">
                      {rec.minSaturatedMmh
                        ? `${rec.minSaturatedMmh.toFixed(2)} mm/h`
                        : "--"}
                    </span>
                  </div>
                </div>

                {/* Row 2: Site, Date, Client */}
                <div className="space-y-1">
                  <div className="flex items-center gap-3 text-xs text-[#0F172A] font-medium">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#475569]" />
                      {rec.projectName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#475569]">
                      <Calendar className="w-3.5 h-3.5" />
                      {rec.testDate}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] truncate">
                    {rec.clientName}
                  </p>
                </div>

                {/* Row 3: Full-width 2-button strip (Zero Clipping) */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href={`/records/${rec.id}`} className="block">
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t["Open"]}</span>
                    </Button>
                  </Link>
                  {rec.status === "COMPLETED" ? (
                    <Link href={`/test/analytics/${rec.id}`} className="block">
                      <Button variant="primary" size="sm" className="w-full">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{t["Report"]}</span>
                      </Button>
                    </Link>
                  ) : (
                    <Link href={`/test/run/${rec.id}`} className="block">
                      <Button variant="secondary" size="sm" className="w-full">
                        <span>{t["Resume"]}</span>
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Stacked Quick Field Shortcuts */}
      <div className="grid grid-cols-1 gap-3">
        <Link href="/records" className="block">
          <Card className="hover:border-[#0A4D94] transition-colors">
            <CardContent className="flex items-center gap-3.5 py-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0A4D94] flex items-center justify-center shrink-0">
                <Archive className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[#0F172A]">
                  {t.recordsArchive}
                </h3>
                <p className="text-xs text-[#475569]">{t["Search, view, or export past field tests"]}</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/help" className="block">
          <Card className="hover:border-[#0A4D94] transition-colors">
            <CardContent className="flex items-center gap-3.5 py-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#0F172A] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[#0F172A]">
                  {t.helpManual} (EN / IT)
                </h3>
                <p className="text-xs text-[#475569]">{t["Tube geometry, Rt formula & pit stopwatch guide"]}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
