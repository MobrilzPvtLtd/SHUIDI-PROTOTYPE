"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  FieldTestRecord,
  INITIAL_SEED_RECORDS,
  LicenseProfile,
} from "@/lib/geotech";
import { DICTIONARY, Lang } from "@/lib/i18n";

interface ShuidiContextValue {
  records: FieldTestRecord[];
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
  firmName: "BMC - Boscarina Mining Consulting",
  licenseType: "PERPETUAL",
  expiryDate: "2099-12-31",
  status: "UNLICENSED",
  taxId: "P.IVA 00986970192",
  accreditation: "Via P. Donati, 48 - 26013 Crema (CR)",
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
    try {
      const savedRecs = localStorage.getItem("shuidi_records_v4");
      if (savedRecs) {
        const parsed = JSON.parse(savedRecs);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecords(parsed);
        }
      }
      const savedLang = localStorage.getItem("shuidi_lang");
      if (savedLang === "EN" || savedLang === "IT") {
        setLangState(savedLang);
      }
      const savedLic = localStorage.getItem("shuidi_license_v4");
      if (savedLic) {
        setLicense(JSON.parse(savedLic));
      }
      const savedDiam = localStorage.getItem("shuidi_default_diam");
      if (savedDiam) {
        setDefaultDiameterState(Number(savedDiam) || 295);
      }
    } catch {
      // Fallback to defaults
    }
    setIsHydrated(true);
  }, []);

  const persistRecords = (next: FieldTestRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem("shuidi_records_v4", JSON.stringify(next));
    } catch { }
  };

  const addOrUpdateRecord = (rec: FieldTestRecord) => {
    const exists = records.some((r) => r.id === rec.id);
    const next = exists
      ? records.map((r) => (r.id === rec.id ? rec : r))
      : [rec, ...records];
    persistRecords(next);
  };

  const deleteRecord = (id: string) => {
    persistRecords(records.filter((r) => r.id !== id));
  };

  const getRecordById = (id: string) => records.find((r) => r.id === id);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("shuidi_lang", l);
    } catch { }
  };

  const updateLicense = (partial: Partial<LicenseProfile>) => {
    const next = { ...license, ...partial };
    setLicense(next);
    try {
      localStorage.setItem("shuidi_license_v4", JSON.stringify(next));
    } catch { }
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
        records,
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
