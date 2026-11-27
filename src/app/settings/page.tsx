"use client";

import React, { useState } from "react";
import { Settings, Check, Building2, Globe } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const {
    lang,
    setLang,
    defaultDiameterMm,
    setDefaultDiameterMm,
    license,
    updateLicense,
  } = useShuidi();

  const [firmName, setFirmName] = useState(license.firmName);
  const [taxId, setTaxId] = useState(license.taxId);
  const [accreditation, setAccreditation] = useState(license.accreditation);
  const [diam, setDiam] = useState(String(defaultDiameterMm));
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numDiam = Number(diam);
    if (numDiam >= 10 && numDiam <= 2000) {
      setDefaultDiameterMm(numDiam);
    }
    updateLicense({
      firmName,
      taxId,
      accreditation,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          App Settings & Firm Profile
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Configure language preferences, default tube geometry, and licensee PDF header branding.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#0A4D94]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Language & Default Equipment
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-2">
                Active Interface & Report Language
              </label>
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
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                Default Infiltrometer Internal Diameter (mm)
              </label>
              <input
                type="number"
                min={10}
                max={2000}
                value={diam}
                onChange={(e) => setDiam(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
              />
              <p className="text-xs text-[#475569] mt-1">
                Standard BHC tube is 295 mm (radius 0.1475 m).
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#0A4D94]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Licensee Firm Branding (Printed on PDF Certificates)
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                Company / Laboratory Name
              </label>
              <input
                type="text"
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                  Tax ID / P.IVA (UX Recommendation)
                </label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                  Engineer Accreditation (UX Recommendation)
                </label>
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
              <Check className="w-4 h-4" />
              Settings saved locally.
            </span>
          ) : (
            <span />
          )}
          <Button type="submit" variant="primary" size="lg">
            <Settings className="w-4 h-4" />
            <span>Save Settings</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
