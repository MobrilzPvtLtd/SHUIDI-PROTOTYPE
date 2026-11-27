"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, RefreshCw, AlertCircle, ArrowRight, Save } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import {
  computeRt,
  computeTubeArea,
  FieldTestRecord,
} from "@/lib/geotech";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

function TestSetupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const {
    t,
    records,
    addOrUpdateRecord,
    defaultDiameterMm,
    getRecordById,
  } = useShuidi();

  const existing = editId ? getRecordById(editId) : undefined;

  const [projectName, setProjectName] = useState(
    existing?.projectName ?? "Chiuduno (BG)"
  );
  const [clientName, setClientName] = useState(
    existing?.clientName ?? "SOC. AGR. MIPA DI LOCATELLI LUIGI"
  );
  const [testCode, setTestCode] = useState(
    existing?.testCode ?? `MIPA 0${records.length + 1}`
  );
  const [testDate, setTestDate] = useState(
    existing?.testDate ?? new Date().toISOString().split("T")[0]
  );
  const [address, setAddress] = useState(existing?.address ?? "");
  const [gpsLat, setGpsLat] = useState(existing?.gpsLat ?? "45.65120");
  const [gpsLng, setGpsLng] = useState(existing?.gpsLng ?? "9.83210");
  const [gpsAcc, setGpsAcc] = useState<number | null>(
    existing?.gpsAccuracyM ?? 3
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [manualGpsOpen, setManualGpsOpen] = useState(false);

  const [testDepthM, setTestDepthM] = useState(
    String(existing?.testDepthM ?? "2.20")
  );
  const [soilBottomDepthM, setSoilBottomDepthM] = useState(
    String(existing?.soilBottomDepthM ?? "3.50")
  );
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const [useDefaultTube, setUseDefaultTube] = useState(
    existing ? existing.config.tubeDiameterMm === 295 : defaultDiameterMm === 295
  );
  const [customDiamMm, setCustomDiamMm] = useState(
    String(existing?.config.tubeDiameterMm ?? defaultDiameterMm)
  );
  const [waterTempC, setWaterTempC] = useState(
    String(existing?.config.waterTempC ?? "17")
  );

  const [useDefaultSteps, setUseDefaultSteps] = useState(
    existing ? existing.config.stepCount === 10 && existing.config.volumePerStepL === 1 : true
  );
  const [stepCount, setStepCount] = useState(
    String(existing?.config.stepCount ?? "10")
  );
  const [volPerStep, setVolPerStep] = useState(
    String(existing?.config.volumePerStepL ?? "1")
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setProjectName(existing.projectName);
      setClientName(existing.clientName);
      setTestCode(existing.testCode);
      setTestDate(existing.testDate);
      setAddress(existing.address);
      setGpsLat(existing.gpsLat);
      setGpsLng(existing.gpsLng);
      setGpsAcc(existing.gpsAccuracyM);
      setTestDepthM(String(existing.testDepthM));
      setSoilBottomDepthM(String(existing.soilBottomDepthM));
      setNotes(existing.notes);
    }
  }, [existing]);

  const activeDiamMm = useDefaultTube ? 295 : Number(customDiamMm) || 295;
  const activeRadiusM = activeDiamMm / 2000;
  const activeAreaSqm = computeTubeArea(activeRadiusM);
  const parsedTemp = Number(waterTempC);
  const tempValid = !isNaN(parsedTemp) && parsedTemp >= 1 && parsedTemp <= 50;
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
    if (!testCode.trim() || !projectName.trim() || !clientName.trim()) {
      setFormError("Test Code, Project Name, and Client Identification are required.");
      return null;
    }
    if (!tempValid) {
      setFormError(
        "Water temperature must be between 1 C and 50 C to compute valid viscosity correction (Rt)."
      );
      return null;
    }
    if (activeDiamMm < 10 || activeDiamMm > 2000) {
      setFormError("Tube internal diameter must be between 10 mm and 2000 mm.");
      return null;
    }
    const sCount = useDefaultSteps ? 10 : Number(stepCount);
    const sVol = useDefaultSteps ? 1 : Number(volPerStep);
    if (sCount < 1 || sCount > 50 || sVol <= 0) {
      setFormError("Steps must be between 1 and 50 with positive water volume.");
      return null;
    }

    return {
      id: existing?.id ?? `test-${Date.now()}`,
      testCode: testCode.trim(),
      projectName: projectName.trim(),
      clientName: clientName.trim(),
      testDate,
      address: address.trim(),
      gpsLat,
      gpsLng,
      gpsAccuracyM: gpsAcc,
      testDepthM: Number(testDepthM) || 0,
      soilBottomDepthM: Number(soilBottomDepthM) || 0,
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
      },
      unsaturatedSteps: existing?.unsaturatedSteps ?? [],
      saturatedSteps: existing?.saturatedSteps ?? [],
      minUnsaturatedMmh: existing?.minUnsaturatedMmh ?? null,
      minSaturatedMmh: existing?.minSaturatedMmh ?? null,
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          {existing ? `Edit Setup: ${existing.testCode}` : t.technicalResume}
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Record mandatory site metadata, tube geometry, and water temperature before timing.
        </p>
      </div>

      {formError && (
        <div className="bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleProceed} className="space-y-6">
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
                placeholder="Via Donati 48, Crema (CR)"
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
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
                  <div className="text-xs text-[#475569]">
                    Accuracy: {gpsAcc !== null ? `+/- ${gpsAcc} m` : "Manual entry"}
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
                  <span>{gpsLoading ? "Locking..." : t.refreshGps}</span>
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
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.testDepth} *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={testDepthM}
                  onChange={(e) => setTestDepthM(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.soilBottomDepth} *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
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
                placeholder="Soil stratigraphy, moisture remarks..."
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
                <span>{t.defaultTube} (Area: 0.06835 m2)</span>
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
                  disabled={useDefaultTube}
                  value={customDiamMm}
                  onChange={(e) => setCustomDiamMm(e.target.value)}
                  className="w-28 px-3 py-1.5 border border-[#CBD5E1] rounded-lg text-sm disabled:bg-[#F1F5F9]"
                />
                <span className="text-xs text-[#475569]">
                  Radius: {activeRadiusM.toFixed(4)} m | Area:{" "}
                  {activeAreaSqm.toFixed(5)} m2
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 border-t border-[#E2E8F0]">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t.waterTemp} *
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={waterTempC}
                  onChange={(e) => setWaterTempC(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm"
                />
                {!tempValid && (
                  <p className="text-xs text-[#DC2626] mt-1">
                    Must be between 1 C and 50 C.
                  </p>
                )}
              </div>
              <div className="bg-[#E0F2FE] border border-[#BAE6FD] rounded-lg p-3 flex flex-col justify-center">
                <span className="text-xs font-bold text-[#0369A1]">
                  {t.viscosityRt}
                </span>
                <span className="text-xl font-bold text-[#0A4D94] tabular-nums">
                  {tempValid ? `Rt = ${liveRt.toFixed(4)}` : "Invalid Temp"}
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
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
                <input
                  type="radio"
                  checked={!useDefaultSteps}
                  onChange={() => setUseDefaultSteps(false)}
                />
                <span>{t.customSteps}:</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#475569]">Steps:</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  disabled={useDefaultSteps}
                  value={stepCount}
                  onChange={(e) => setStepCount(e.target.value)}
                  className="w-20 px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-sm disabled:bg-[#F1F5F9]"
                />
                <span className="text-xs text-[#475569]">Liters/Step:</span>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  disabled={useDefaultSteps}
                  value={volPerStep}
                  onChange={(e) => setVolPerStep(e.target.value)}
                  className="w-20 px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-sm disabled:bg-[#F1F5F9]"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTAs */}
        <div className="flex flex-col items-stretch justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDiscardModalOpen(true)}
          >
            Cancel & Exit
          </Button>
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
        title="Manual GPS Coordinate Entry"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#475569]">
            GPS signal weak or unavailable (e.g., inside a deep test trench). Enter coordinates manually or retain last lock.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Latitude</label>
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
              <label className="block text-xs font-bold mb-1">Longitude</label>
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
            <Button onClick={() => setManualGpsOpen(false)}>Confirm Coordinates</Button>
          </div>
        </div>
      </Modal>

      {/* Discard Confirmation Modal */}
      <Modal
        open={discardModalOpen}
        onClose={() => setDiscardModalOpen(false)}
        title="Discard Unsaved Setup?"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#334155]">
            Are you sure you want to leave without saving this test setup?
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDiscardModalOpen(false)}>
              Stay on Setup
            </Button>
            <Button variant="danger" onClick={() => router.push("/")}>
              Discard & Return Home
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function TestSetupPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading setup...</div>}>
      <TestSetupContent />
    </Suspense>
  );
}
