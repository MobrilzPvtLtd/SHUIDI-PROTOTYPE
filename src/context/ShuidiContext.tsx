"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  FieldTestRecord,
  INITIAL_SEED_RECORDS,
  LicenseProfile,
} from "@/lib/geotech";
import { BMC_BRANDING, isBmcFirm } from "@/lib/branding";
import { validationBenchmarks } from "@/lib/benchmarks";
import { DEMO_MODE, verifyLicense, trustedPublicKey, licenseStatus } from "@/lib/licensing";
import { DICTIONARY, Lang } from "@/lib/i18n";

interface ShuidiContextValue {
  records: FieldTestRecord[];
  canMutate: boolean;
  activateLicense: (token: string) => Promise<void>;
  simulateLicense: (status: LicenseProfile["status"]) => void;
  loadBenchmarks: () => void;
  addOrUpdateRecord: (rec: FieldTestRecord) => void;
  deleteRecord: (id: string) => void;
  getRecordById: (id: string) => FieldTestRecord | undefined;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Record<string, string>;
  license: LicenseProfile;
  updateLicense: (lic: Partial<LicenseProfile>) => void;
  defaultDiameterMm: number;
  setDefaultDiameterMm: (mm: number) => void;
  isHydrated: boolean;
}

const DEFAULT_LICENSE: LicenseProfile = {
  deviceId: "AND-7491-BC20",
  activationKey: "",
  firmName: BMC_BRANDING.firmName,
  firmEmail: "info@laboscarina.com",
  firmPhone: "0373-80351 / 347-5347591",
  licenseType: "PERPETUAL",
  expiryDate: "2099-12-31",
  status: "UNLICENSED",
  taxId: "P.IVA 00986970192",
  accreditation: BMC_BRANDING.address,
  customLogoText: "BMC",
};

const ShuidiContext = createContext<ShuidiContextValue | null>(null);

export function ShuidiProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<FieldTestRecord[]>(INITIAL_SEED_RECORDS);
  const [lang, setLangState] = useState<Lang>("EN");
  const [license, setLicense] = useState<LicenseProfile>(DEFAULT_LICENSE);
  const [defaultDiameterMm, setDefaultDiameterState] = useState<number>(295);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const hydrate = async () => {
    try {
      const savedRecs = localStorage.getItem("shuidi_records_v4");
      if (savedRecs) {
        const parsed = JSON.parse(savedRecs);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
        }
      }
      const savedLang = localStorage.getItem("shuidi_lang");
      if (savedLang === "EN" || savedLang === "IT") {
        setLangState(savedLang);
        document.documentElement.lang = savedLang.toLowerCase();
      }
      const savedLic = localStorage.getItem("shuidi_license_v4");
      if (savedLic) {
        const saved = { ...DEFAULT_LICENSE, ...JSON.parse(savedLic) };
        if (saved.firmName === "BMC - Boscarina Mining Consulting") {
          saved.firmName = BMC_BRANDING.firmName;
        }
        saved.status = "UNLICENSED";
        try {
          const payload = await verifyLicense(saved.activationKey, saved.deviceId, trustedPublicKey());
          saved.status = licenseStatus(payload);
          saved.licenseType = payload.licenseType;
          saved.expiryDate = payload.expiryDate ?? "";
        } catch { /* Invalid or legacy tokens never unlock on reload. */ }
        setLicense(saved);
      }
      const savedDiam = localStorage.getItem("shuidi_default_diam");
      if (savedDiam) {
        setDefaultDiameterState(Number(savedDiam) || 295);
      }
    } catch {
      // Fallback to defaults
    }
    setIsHydrated(true);
    };
    void hydrate();
  }, []);

  useEffect(() => {
    const check = () => setLicense(current => current.status === "ACTIVE" && current.licenseType === "ANNUAL" && Date.now() >= Date.parse(`${current.expiryDate}T00:00:00Z`) + 86400000 ? { ...current, status: "EXPIRED" } : current);
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, []);
  const canMutate = isHydrated && license.status === "ACTIVE";

  const persistRecords = (next: FieldTestRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem("shuidi_records_v4", JSON.stringify(next));
    } catch { }
  };

  const addOrUpdateRecord = (rec: FieldTestRecord) => {
    if (!canMutate) return;
    const exists = records.some((r) => r.id === rec.id);
    const next = exists
      ? records.map((r) => (r.id === rec.id ? rec : r))
      : [rec, ...records];
    persistRecords(next);
  };

  const deleteRecord = (id: string) => {
    if (!canMutate) return;
    persistRecords(records.filter((r) => r.id !== id));
  };

  const getRecordById = (id: string) => records.find((r) => r.id === id);

  const setLang = (l: Lang) => {
    document.documentElement.lang = l.toLowerCase();
    setLangState(l);
    try {
      localStorage.setItem("shuidi_lang", l);
    } catch { }
  };

  const updateLicense = (partial: Partial<LicenseProfile>) => {
    const next = {
      ...license,
      firmName: partial.firmName ?? license.firmName,
      taxId: partial.taxId ?? license.taxId,
      accreditation: partial.accreditation ?? license.accreditation,
      customLogoText: partial.customLogoText ?? license.customLogoText,
      customLogoDataUrl:
        partial.customLogoDataUrl !== undefined
          ? partial.customLogoDataUrl
          : license.customLogoDataUrl,
    };
    setLicense(next);
    try {
      localStorage.setItem("shuidi_license_v4", JSON.stringify(next));
    } catch { }
  };

  const activateLicense = async (token: string) => {
    const payload = await verifyLicense(token.trim(), license.deviceId, trustedPublicKey());
    const nextLogoText =
      !isBmcFirm(payload.firmName) && license.customLogoText === "BMC"
        ? payload.firmName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 3)
            .map((w) => w[0]?.toUpperCase() ?? "")
            .join("") || "LAB"
        : license.customLogoText;
    const next = {
      ...license,
      activationKey: token.trim(),
      firmName: payload.firmName,
      licenseType: payload.licenseType,
      expiryDate: payload.expiryDate ?? "",
      status: licenseStatus(payload),
      customLogoText: nextLogoText,
    };
    setLicense(next);
    localStorage.setItem("shuidi_license_v4", JSON.stringify(next));
  };
  const simulateLicense = (status: LicenseProfile["status"]) => {
    if (DEMO_MODE) setLicense(current => ({ ...current, status, licenseType: "PERPETUAL" }));
  };
  const loadBenchmarks = () => {
    if (!canMutate) return;
    persistRecords([...validationBenchmarks().filter(item => !records.some(r => r.id === item.id)), ...records]);
  };

  const setDefaultDiameterMm = (mm: number) => {
    setDefaultDiameterState(mm);
    try {
      localStorage.setItem("shuidi_default_diam", String(mm));
    } catch { }
  };

  return (
    <ShuidiContext.Provider
      value={{
        records, canMutate, activateLicense, simulateLicense, loadBenchmarks,
        addOrUpdateRecord,
        deleteRecord,
        getRecordById,
        lang,
        setLang,
        t: DICTIONARY[lang],
        license,
        updateLicense,
        defaultDiameterMm,
        setDefaultDiameterMm,
        isHydrated,
      }}
    >
      {children}
    </ShuidiContext.Provider>
  );
}

export function useShuidi() {
  const ctx = useContext(ShuidiContext);
  if (!ctx) throw new Error("useShuidi must be used inside ShuidiProvider");
  return ctx;
}
