"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Settings, Check, Building2, Globe, Upload, Trash2 } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { resolveFirmBranding } from "@/lib/branding";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const {
    t,
    lang,
    setLang,
    defaultDiameterMm,
    setDefaultDiameterMm,
    license,
    updateLicense,
    isHydrated,
  } = useShuidi();

  const [firmName, setFirmName] = useState(license.firmName);
  const [firmEmail, setFirmEmail] = useState(license.firmEmail ?? "");
  const [firmPhone, setFirmPhone] = useState(license.firmPhone ?? "");
  const [taxId, setTaxId] = useState(license.taxId);
  const [accreditation, setAccreditation] = useState(license.accreditation);
  const [customLogoText, setCustomLogoText] = useState(license.customLogoText);
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState(
    license.customLogoDataUrl ?? ""
  );
  const [diam, setDiam] = useState(String(defaultDiameterMm));
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (isHydrated) {
      setFirmName(license.firmName);
      setFirmEmail(license.firmEmail ?? "");
      setFirmPhone(license.firmPhone ?? "");
      setTaxId(license.taxId);
      setAccreditation(license.accreditation);
      setCustomLogoText(license.customLogoText);
      setCustomLogoDataUrl(license.customLogoDataUrl ?? "");
      setDiam(String(defaultDiameterMm));
    }
  }, [isHydrated, license, defaultDiameterMm]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numDiam = Number(diam);
    if (numDiam >= 10 && numDiam <= 2000) {
      setDefaultDiameterMm(numDiam);
    }
    updateLicense({
      firmName,
      firmEmail,
      firmPhone,
      taxId,
      accreditation,
      customLogoText,
      customLogoDataUrl,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const previewBranding = resolveFirmBranding({
    firmName,
    customLogoText,
    customLogoDataUrl: customLogoDataUrl || undefined,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">{t["App Settings & Firm Profile"]}</h1>
        <p className="text-sm text-[#475569] mt-1">{t["Configure language preferences, default tube geometry, and licensee PDF header branding."]}</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#0A4D94]" />
            <h2 className="text-base font-bold text-[#0F172A]">{t["Language & Default Equipment"]}</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-2">{t["Active Interface & Report Language"]}</label>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={lang === "EN" ? "primary" : "outline"}
                  onClick={() => setLang("EN")}
                >
                  English (EN)
                </Button>
                <Button
                  type="button"
                  variant={lang === "IT" ? "primary" : "outline"}
                  onClick={() => setLang("IT")}
                >
                  Italiano (IT)
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Default Infiltrometer Internal Diameter (mm)"]}</label>
              <input
                type="number"
                min={10}
                max={2000}
                value={diam}
                onChange={(e) => setDiam(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
              />
              <p className="text-xs text-[#475569] mt-1">{t["Standard BHC tube is 295 mm (radius 0.1475 m)."]}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#0A4D94]" />
            <h2 className="text-base font-bold text-[#0F172A]">{t["Licensee Firm Branding (Printed on PDF Certificates)"]}</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Company / Laboratory Name"]}</label>
              <input
                type="text"
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Short Header Badge (e.g. BMC)"]}</label>
              <input
                type="text"
                maxLength={10}
                value={customLogoText}
                onChange={(e) => setCustomLogoText(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#0F172A]">{t["Company / Laboratory Logo"]}</label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-14 h-14 rounded-xl border border-[#CBD5E1] bg-white p-1 flex items-center justify-center overflow-hidden shrink-0">
                  {previewBranding.logoSrc ? (
                    <Image
                      src={previewBranding.logoSrc}
                      alt={previewBranding.alt}
                      width={48}
                      height={48}
                      className="w-full h-full object-contain"
                      unoptimized
                    />
                  ) : (
                    <span className="text-sm font-extrabold text-[#0A4D94]">
                      {previewBranding.badgeText}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#0A4D94]" />
                    <span>{t["Upload Logo (PNG, JPG, SVG)"]}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                  </label>
                  {customLogoDataUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCustomLogoDataUrl("")}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>{t["Remove Custom Logo"]}</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Company Email Address"]}</label>
                <input
                  type="email"
                  value={firmEmail}
                  onChange={(e) => setFirmEmail(e.target.value)}
                  placeholder="info@company.com"
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Company Phone Number"]}</label>
                <input
                  type="text"
                  value={firmPhone}
                  onChange={(e) => setFirmPhone(e.target.value)}
                  placeholder="+39 0373-80351"
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Tax ID / P.IVA (UX Recommendation)"]}</label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">{t["Engineer Accreditation (UX Recommendation)"]}</label>
                <input
                  type="text"
                  value={accreditation}
                  onChange={(e) => setAccreditation(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-4">
          {savedToast ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A]">
              <Check className="w-4 h-4" />{t["Settings saved locally."]}</span>
          ) : (
            <span />
          )}
          <Button type="submit" variant="primary" size="lg">
            <Settings className="w-4 h-4" />
            <span>{t["Save Settings"]}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
