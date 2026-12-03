"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, RefreshCw, AlertCircle, ArrowRight, Save } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import {
  recalculateAndFlagMinimum,
  computeRt,
  computeTubeArea,
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  feetToMeters,
  inchesToMm,
  metersToFeet,
  mmToInches,
  FieldTestRecord,
} from "@/lib/geotech";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

function TestSetupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const cloneId = searchParams.get("clone");

  const {
    t, canMutate, isHydrated,
    records,
    addOrUpdateRecord,
    defaultDiameterMm,
    getRecordById,
  } = useShuidi();

  const existing = editId ? getRecordById(editId) : undefined;
  const source = cloneId ? getRecordById(cloneId) : existing;
  const [cloneConfirmed, setCloneConfirmed] = useState(false);

  const [projectName, setProjectName] = useState(
    existing?.projectName ?? ""
  );
  const [clientName, setClientName] = useState(
    existing?.clientName ?? ""
  );
  const [testCode, setTestCode] = useState(
    existing?.testCode ?? `TEST 0${records.length + 1}`
  );
  const [testDate, setTestDate] = useState(
    existing?.testDate ?? new Date().toISOString().split("T")[0]
  );
  const [address, setAddress] = useState(existing?.address ?? "");
  const [gpsLat, setGpsLat] = useState(existing?.gpsLat ?? "");
  const [gpsLng, setGpsLng] = useState(existing?.gpsLng ?? "");
  const [gpsAcc, setGpsAcc] = useState<number | null>(
    existing?.gpsAccuracyM ?? null
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [manualGpsOpen, setManualGpsOpen] = useState(false);

  const [depthUnit, setDepthUnit] = useState<"m" | "ft">("m");
  const [diamUnit, setDiamUnit] = useState<"mm" | "in">("mm");
  const [testDepthM, setTestDepthM] = useState(
    String(existing?.testDepthM ?? "2.20")
  );
  const [soilBottomDepthM, setSoilBottomDepthM] = useState(
    String(existing?.soilBottomDepthM ?? "")
  );
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const [useDefaultTube, setUseDefaultTube] = useState(
    existing ? existing.config.tubeDiameterMm === 295 : defaultDiameterMm === 295
  );
  const [customDiamMm, setCustomDiamMm] = useState(
    String(existing?.config.tubeDiameterMm ?? defaultDiameterMm)
  );
  const [tempUnit, setTempUnit] = useState<"C" | "F">("C");
  const [waterTempC, setWaterTempC] = useState(
    String(existing?.config.waterTempC ?? "17")
  );

  const [useDefaultSteps, setUseDefaultSteps] = useState(
    existing
      ? existing.config.stepCount === 10 &&
          existing.config.volumePerStepL === 1 &&
          !existing.config.stepIncrementsL
      : true
  );
  const [stepCount, setStepCount] = useState(
    String(existing?.config.stepCount ?? "10")
  );
  const [volPerStep, setVolPerStep] = useState(
    String(existing?.config.volumePerStepL ?? "1")
  );
  const [customPerStep, setCustomPerStep] = useState(
    Boolean(existing?.config.stepIncrementsL?.length)
  );
  const [stepIncrements, setStepIncrements] = useState<string[]>(
    existing?.config.stepIncrementsL?.map(String) ??
      Array.from({ length: existing?.config.stepCount ?? 10 }, () =>
        String(existing?.config.volumePerStepL ?? 1)
      )
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);

  useEffect(() => {
    if (source) {
      const existing = source;
      setProjectName(existing.projectName);
      setClientName(existing.clientName);
      setTestCode(cloneId ? `${existing.testCode}-NEXT-${records.length + 1}` : existing.testCode);
      setTestDate(cloneId ? new Date().toLocaleDateString("en-CA") : existing.testDate);
      setAddress(existing.address);
      setGpsLat(existing.gpsLat);
      setGpsLng(existing.gpsLng);
      setGpsAcc(existing.gpsAccuracyM);
      setTestDepthM(String(existing.testDepthM));
      setSoilBottomDepthM(existing.soilBottomDepthM === null ? "" : String(existing.soilBottomDepthM));
      setNotes(cloneId ? "" : existing.notes);
      setUseDefaultTube(existing.config.tubeDiameterMm === 295);
      setCustomDiamMm(String(existing.config.tubeDiameterMm));
      setWaterTempC(String(existing.config.waterTempC));
      setUseDefaultSteps(
        existing.config.stepCount === 10 &&
          existing.config.volumePerStepL === 1 &&
          !existing.config.stepIncrementsL
      );
      setStepCount(String(existing.config.stepCount));
      setVolPerStep(String(existing.config.volumePerStepL));
      setCustomPerStep(Boolean(existing.config.stepIncrementsL?.length));
      setStepIncrements(
        existing.config.stepIncrementsL?.map(String) ??
          Array.from({ length: existing.config.stepCount }, () =>
            String(existing.config.volumePerStepL)
          )
      );
      setCloneConfirmed(false);
    }
  }, [source, cloneId, records.length]);

  const activeDiamMm = useDefaultTube
    ? 295
    : diamUnit === "mm"
    ? Number(customDiamMm)
    : inchesToMm(Number(customDiamMm));
  const activeRadiusM = activeDiamMm / 2000;
  const activeAreaSqm = computeTubeArea(activeRadiusM);
  const testDepthMetersVal =
    depthUnit === "m" ? Number(testDepthM) : feetToMeters(Number(testDepthM));
  const soilBottomMetersVal = soilBottomDepthM.trim()
    ? depthUnit === "m"
      ? Number(soilBottomDepthM)
      : feetToMeters(Number(soilBottomDepthM))
    : null;
  const rawTemp = Number(waterTempC);
  const parsedTemp = tempUnit === "C" ? rawTemp : fahrenheitToCelsius(rawTemp);
  const tempValid = !isNaN(rawTemp) && !isNaN(parsedTemp) && parsedTemp >= 1 && parsedTemp <= 50;
  const liveRt = tempValid ? computeRt(parsedTemp) : 0;

  const handleRefreshGps = () => {
    setGpsLoading(true);
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLat(pos.coords.latitude.toFixed(5));
          setGpsLng(pos.coords.longitude.toFixed(5));
          setGpsAcc(Math.round(pos.coords.accuracy));
          setGpsLoading(false);
        },
        () => {
          setGpsLoading(false);
          setManualGpsOpen(true);
        },
        { timeout: 6000 }
      );
    } else {
      setTimeout(() => {
        setGpsLoading(false);
      }, 500);
    }
  };

  const buildRecord = (status: "DRAFT" | "COMPLETED"): FieldTestRecord | null => {
    setFormError(null);
    if (!canMutate || !isHydrated || ((editId || cloneId) && !source)) return null;
    if (cloneId && !cloneConfirmed) { setFormError(t.confirmClone); return null; }
    if (!testCode.trim() || !projectName.trim() || !clientName.trim()) {
      setFormError(t["Test Code, Project Name, and Client Identification are required."]);
      return null;
    }
    if (!tempValid) {
      setFormError(
        t["Water temperature must be between 1 C and 50 C to compute valid viscosity correction (Rt)."]
      );
      return null;
    }
    if (!Number.isFinite(activeDiamMm) || activeDiamMm < 10 || activeDiamMm > 2000) {
      setFormError(t["Tube internal diameter must be between 10 mm and 2000 mm."]);
      return null;
    }
    const sCount = useDefaultSteps ? 10 : Number(stepCount);
    const sVol = useDefaultSteps ? 1 : Number(volPerStep);
    if (!Number.isInteger(sCount) || sCount < 1 || sCount > 50 || !Number.isFinite(sVol) || sVol <= 0) {
      setFormError(t["Steps must be between 1 and 50 with positive water volume."]);
      return null;
    }

    let parsedIncrements: number[] | undefined;
    if (!useDefaultSteps && customPerStep) {
      const sliced = Array.from({ length: sCount }, (_, i) =>
        Number(stepIncrements[i] ?? sVol)
      );
      if (sliced.some((v) => !Number.isFinite(v) || v <= 0)) {
        setFormError(t["Steps must be between 1 and 50 with positive water volume."]);
        return null;
      }
      parsedIncrements = sliced;
    }

    if (!testDate || !testDepthM.trim() || !Number.isFinite(Number(testDepthM)) || (soilBottomDepthM.trim() && !Number.isFinite(Number(soilBottomDepthM)))) { setFormError(t.invalidMetadata); return null; }
    const sameIncrements =
      JSON.stringify(parsedIncrements ?? null) ===
      JSON.stringify(existing?.config.stepIncrementsL ?? null);
    if (existing && (existing.unsaturatedSteps.length || existing.saturatedSteps.length) && (sCount !== existing.config.stepCount || sVol !== existing.config.volumePerStepL || !sameIncrements)) { setFormError(t.lockedSteps); return null; }
    const dry = recalculateAndFlagMinimum(existing?.unsaturatedSteps ?? [], activeRadiusM, liveRt);
    const wet = recalculateAndFlagMinimum(existing?.saturatedSteps ?? [], activeRadiusM, liveRt);
    return {
      id: existing?.id ?? `test-${crypto.randomUUID()}`,
      testCode: testCode.trim(),
      projectName: projectName.trim(),
      clientName: clientName.trim(),
      testDate,
      address: address.trim(),
      gpsLat,
      gpsLng,
      gpsAccuracyM: gpsAcc,
      testDepthM: Number.isFinite(testDepthMetersVal) ? testDepthMetersVal : 0,
      soilBottomDepthM: soilBottomMetersVal !== null && Number.isFinite(soilBottomMetersVal) ? soilBottomMetersVal : null,
      notes: notes.trim(),
      status: existing?.status ?? status,
      config: {
        tubeDiameterMm: activeDiamMm,
        tubeRadiusM: activeRadiusM,
        tubeAreaSqm: activeAreaSqm,
        waterTempC: parsedTemp,
        viscosityRt: liveRt,
        stepCount: sCount,
        volumePerStepL: sVol,
        ...(parsedIncrements ? { stepIncrementsL: parsedIncrements } : {}),
      },
      unsaturatedSteps: dry.updatedSteps,
      saturatedSteps: wet.updatedSteps,
      minUnsaturatedMmh: dry.minMmh,
      minSaturatedMmh: wet.minMmh,
      updatedAt: new Date().toISOString(),
    };
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = buildRecord("DRAFT");
    if (!rec) return;
    addOrUpdateRecord(rec);
    router.push(`/test/run/${rec.id}`);
  };

  const handleSaveDraft = () => {
    const rec = buildRecord("DRAFT");
    if (!rec) return;
    addOrUpdateRecord(rec);
    router.push("/");
  };

  if (isHydrated && (editId || cloneId) && (!source || (editId && cloneId))) return <div>{t.recordNotFound}<Button onClick={() => router.push("/records")}>{t.recordsArchive}</Button></div>;

  return (
    <div className="setup-page max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          {existing ? `${t["Edit"]}: ${existing.testCode}` : t.technicalResume}
        </h1>
        <p className="text-sm text-[#475569] mt-1">{t["Record mandatory site metadata, tube geometry, and water temperature before timing."]}</p>
      </div>

      {formError && (
        <div className="bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {cloneId && <label className="block rounded-xl bg-amber-50 p-4 text-sm"><input type="checkbox" checked={cloneConfirmed} onChange={e => setCloneConfirmed(e.target.checked)} /> {t.confirmClone}</label>}
      <form noValidate onSubmit={handleProceed} className="space-y-6">
        {/* Step 1: Field Technical Resume */}
        <Card>
          <CardHeader className="bg-[#F8FAFC]">
            <h2 className="text-base font-bold text-[#0A4D94]">
              1. {t.technicalResume}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.testCode} *
                </label>
                <input
                  type="text"
                  required
                  value={testCode}
                  onChange={(e) => setTestCode(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.testDate} *
                </label>
                <input
                  type="date"
                  required
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.projectSite} *
                </label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.clientName} *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                {t.address}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t["Enter site address / location..."]}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm bg-white"
              />
            </div>

            {/* GPS Block */}
            <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-3.5 flex flex-col justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#0A4D94] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">
                    {t.gpsCoords}: Lat {gpsLat} | Long {gpsLng}
                  </div>
                  <div className="text-xs text-[#475569]">{t["Accuracy:"]}{gpsAcc !== null ? `+/- ${gpsAcc} m` : t["Manual entry"]}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRefreshGps}
                  disabled={gpsLoading}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${gpsLoading ? "animate-spin" : ""}`} />
                  <span>{gpsLoading ? t["Locking..."] : t.refreshGps}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setManualGpsOpen(true)}
                >
                  {t.manualGps}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#475569]">{t["Depth Units"]}</span>
                <div className="inline-flex rounded-lg border border-[#CBD5E1] overflow-hidden text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      if (depthUnit === "ft") {
                        if (testDepthM.trim() && !isNaN(Number(testDepthM))) {
                          setTestDepthM(String(feetToMeters(Number(testDepthM))));
                        }
                        if (soilBottomDepthM.trim() && !isNaN(Number(soilBottomDepthM))) {
                          setSoilBottomDepthM(String(feetToMeters(Number(soilBottomDepthM))));
                        }
                        setDepthUnit("m");
                      }
                    }}
                    className={`px-2.5 py-1 cursor-pointer ${depthUnit === "m" ? "bg-[#0A4D94] text-white" : "bg-white text-[#334155]"}`}
                  >
                    m
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (depthUnit === "m") {
                        if (testDepthM.trim() && !isNaN(Number(testDepthM))) {
                          setTestDepthM(String(metersToFeet(Number(testDepthM))));
                        }
                        if (soilBottomDepthM.trim() && !isNaN(Number(soilBottomDepthM))) {
                          setSoilBottomDepthM(String(metersToFeet(Number(soilBottomDepthM))));
                        }
                        setDepthUnit("ft");
                      }
                    }}
                    className={`px-2.5 py-1 cursor-pointer ${depthUnit === "ft" ? "bg-[#0A4D94] text-white" : "bg-white text-[#334155]"}`}
                  >
                    ft
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.testDepth} ({depthUnit}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={testDepthM}
                  onChange={(e) => setTestDepthM(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.soilBottomDepth} ({depthUnit})
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={soilBottomDepthM}
                  onChange={(e) => setSoilBottomDepthM(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                {t.notes}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t["Soil stratigraphy, moisture remarks..."]}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Step 2: Tube Geometry & Temperature */}
        <Card>
          <CardHeader className="bg-[#F8FAFC]">
            <h2 className="text-base font-bold text-[#0A4D94]">
              2. {t.tubeGeometry} & {t.waterTemp}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                <input
                  type="radio"
                  checked={useDefaultTube}
                  onChange={() => setUseDefaultTube(true)}
                />
                <span>{t.defaultTube}(A = {computeTubeArea(0.1475).toFixed(5)} m2)</span>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                  <input
                    type="radio"
                    checked={!useDefaultTube}
                    onChange={() => setUseDefaultTube(false)}
                  />
                  <span>{t.customTube}:</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  disabled={useDefaultTube}
                  value={customDiamMm}
                  onChange={(e) => setCustomDiamMm(e.target.value)}
                  className="w-24 px-3 py-1.5 border border-[#CBD5E1] rounded-lg text-sm disabled:bg-[#F1F5F9]"
                />
                <div className="inline-flex rounded-lg border border-[#CBD5E1] overflow-hidden text-xs font-bold">
                  <button
                    type="button"
                    disabled={useDefaultTube}
                    onClick={() => {
                      if (diamUnit === "in") {
                        if (!isNaN(Number(customDiamMm))) {
                          setCustomDiamMm(String(inchesToMm(Number(customDiamMm))));
                        }
                        setDiamUnit("mm");
                      }
                    }}
                    className={`px-2 py-1 cursor-pointer disabled:opacity-50 ${diamUnit === "mm" ? "bg-[#0A4D94] text-white" : "bg-white text-[#334155]"}`}
                  >
                    mm
                  </button>
                  <button
                    type="button"
                    disabled={useDefaultTube}
                    onClick={() => {
                      if (diamUnit === "mm") {
                        if (!isNaN(Number(customDiamMm))) {
                          setCustomDiamMm(String(mmToInches(Number(customDiamMm))));
                        }
                        setDiamUnit("in");
                      }
                    }}
                    className={`px-2 py-1 cursor-pointer disabled:opacity-50 ${diamUnit === "in" ? "bg-[#0A4D94] text-white" : "bg-white text-[#334155]"}`}
                  >
                    in
                  </button>
                </div>
                <span className="text-xs text-[#475569]">{t["Radius:"]}{activeRadiusM.toFixed(4)} m ({activeDiamMm.toFixed(1)} mm) | Area:{" "}
                  {activeAreaSqm.toFixed(5)} m2
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 border-t border-[#E2E8F0]">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#0F172A]">
                    {t.waterTemp} (°{tempUnit}) *
                  </label>
                  <div className="inline-flex rounded-lg border border-[#CBD5E1] overflow-hidden text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        if (tempUnit === "F") {
                          const c = !isNaN(Number(waterTempC)) ? fahrenheitToCelsius(Number(waterTempC)) : 17;
                          setTempUnit("C");
                          setWaterTempC(String(c));
                        }
                      }}
                      className={`px-2.5 py-1 cursor-pointer ${tempUnit === "C" ? "bg-[#0A4D94] text-white" : "bg-white text-[#334155]"}`}
                    >
                      °C
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (tempUnit === "C") {
                          const f = !isNaN(Number(waterTempC)) ? celsiusToFahrenheit(Number(waterTempC)) : 62.6;
                          setTempUnit("F");
                          setWaterTempC(String(f));
                        }
                      }}
                      className={`px-2.5 py-1 cursor-pointer ${tempUnit === "F" ? "bg-[#0A4D94] text-white" : "bg-white text-[#334155]"}`}
                    >
                      °F
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min={tempUnit === "C" ? "1" : "33.8"}
                  max={tempUnit === "C" ? "50" : "122"}
                  required
                  value={waterTempC}
                  onChange={(e) => setWaterTempC(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
                {!tempValid && (
                  <p className="text-xs text-[#DC2626] mt-1">{t["Must be between 1 C and 50 C."]}</p>
                )}
              </div>
              <div className="bg-[#E0F2FE] border border-[#BAE6FD] rounded-lg p-3 flex flex-col justify-center">
                <span className="text-xs font-bold text-[#0369A1]">
                  {t.viscosityRt}
                </span>
                <span className="text-xl font-bold text-[#0A4D94] tabular-nums">
                  {tempValid ? `Rt = ${liveRt.toFixed(4)}` : t["Invalid Temp"]}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step 3: Measurement Steps Matrix */}
        <Card>
          <CardHeader className="bg-[#F8FAFC]">
            <h2 className="text-base font-bold text-[#0A4D94]">
              3. {t.stepMatrix}
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
              <input
                type="radio"
                checked={useDefaultSteps}
                onChange={() => setUseDefaultSteps(true)}
              />
              <span>{t.defaultSteps}</span>
            </label>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                  <input
                    type="radio"
                    checked={!useDefaultSteps}
                    onChange={() => setUseDefaultSteps(false)}
                  />
                  <span>{t.customSteps}:</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#475569]">{t["Steps:"]}</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    disabled={useDefaultSteps}
                    value={stepCount}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setStepCount(nextVal);
                      const count = Math.max(1, Math.min(50, Number(nextVal) || 1));
                      setStepIncrements((prev) =>
                        Array.from({ length: count }, (_, idx) => prev[idx] ?? volPerStep)
                      );
                    }}
                    className="w-20 px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-sm disabled:bg-[#F1F5F9]"
                  />
                  <span className="text-xs text-[#475569]">{t["Liters/Step:"]}</span>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      disabled={useDefaultSteps}
                      onClick={() => {
                        const cur = Number(volPerStep) || 1;
                        const next = Math.max(0.5, Math.round((cur - 0.5) * 10) / 10);
                        setVolPerStep(String(next));
                      }}
                      className="px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-xs font-bold bg-white disabled:opacity-50 cursor-pointer"
                      aria-label="-0.5 L"
                    >
                      -0.5 L
                    </button>
                    <input
                      type="number"
                      step="0.5"
                      min="0.1"
                      disabled={useDefaultSteps}
                      value={volPerStep}
                      onChange={(e) => setVolPerStep(e.target.value)}
                      className="w-24 px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-sm disabled:bg-[#F1F5F9]"
                    />
                    <button
                      type="button"
                      disabled={useDefaultSteps}
                      onClick={() => {
                        const cur = Number(volPerStep) || 0;
                        const next = Math.round((cur + 0.5) * 10) / 10;
                        setVolPerStep(String(next));
                      }}
                      className="px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-xs font-bold bg-white disabled:opacity-50 cursor-pointer"
                      aria-label="+0.5 L"
                    >
                      +0.5 L
                    </button>
                  </div>
                </div>
              </div>

              {!useDefaultSteps && (
                <div className="pl-6 space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={customPerStep}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setCustomPerStep(checked);
                        if (checked) {
                          const count = Math.max(1, Math.min(50, Number(stepCount) || 10));
                          setStepIncrements((prev) =>
                            Array.from({ length: count }, (_, idx) => prev[idx] ?? volPerStep)
                          );
                        }
                      }}
                    />
                    <span>{t["Customize each step volume (L)"]}</span>
                  </label>
                  {customPerStep && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {Array.from(
                        { length: Math.max(1, Math.min(50, Number(stepCount) || 1)) },
                        (_, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5">
                            <span className="text-xs font-bold text-[#334155] whitespace-nowrap">
                              {t["Step"]} {idx + 1} (L)
                            </span>
                            <input
                              type="number"
                              step="any"
                              min="0.1"
                              value={stepIncrements[idx] ?? volPerStep}
                              onChange={(e) => {
                                const val = e.target.value;
                                setStepIncrements((prev) => {
                                  const next = [...prev];
                                  next[idx] = val;
                                  return next;
                                });
                              }}
                              className="w-24 px-2.5 py-1 border border-[#CBD5E1] rounded-lg text-sm bg-white text-right"
                            />
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* CTAs */}
        <div className="flex flex-col items-stretch justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDiscardModalOpen(true)}
          >{t["Cancel & Exit"]}</Button>
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleSaveDraft}
            >
              <Save className="w-4 h-4" />
              <span>{t.saveDraft}</span>
            </Button>
            <Button type="submit" variant="primary" size="lg">
              <span>{t.proceedDry}</span>
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </form>

      {/* Manual GPS Override Modal */}
      <Modal
        open={manualGpsOpen}
        onClose={() => setManualGpsOpen(false)}
        title={t["Manual GPS Coordinate Entry"]}
      >
        <div className="space-y-4">
          <p className="text-xs text-[#475569]">{t["GPS signal weak or unavailable (e.g., inside a deep test trench). Enter coordinates manually or retain last lock."]}</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{t["Latitude"]}</label>
              <input
                type="text"
                value={gpsLat}
                onChange={(e) => {
                  setGpsLat(e.target.value);
                  setGpsAcc(null);
                }}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t["Longitude"]}</label>
              <input
                type="text"
                value={gpsLng}
                onChange={(e) => {
                  setGpsLng(e.target.value);
                  setGpsAcc(null);
                }}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setManualGpsOpen(false)}>{t["Confirm Coordinates"]}</Button>
          </div>
        </div>
      </Modal>

      {/* Discard Confirmation Modal */}
      <Modal
        open={discardModalOpen}
        onClose={() => setDiscardModalOpen(false)}
        title={t["Discard Unsaved Setup?"]}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#334155]">{t["Are you sure you want to leave without saving this test setup?"]}</p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDiscardModalOpen(false)}>{t["Stay on Setup"]}</Button>
            <Button variant="danger" onClick={() => router.push("/")}>{t["Discard & Return Home"]}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function TestSetupPage() {
  const { t } = useShuidi();
  return (
    <Suspense fallback={<div className="p-8 text-center">{t["Loading setup..."]}</div>}>
      <TestSetupContent />
    </Suspense>
  );
}
