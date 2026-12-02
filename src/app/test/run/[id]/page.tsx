"use client";

import React, { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play,
  Pause,
  RotateCcw,
  Edit3,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  BellRing,
} from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import {
  getCumulativeVolumeForStep,
  recalculateAndFlagMinimum,
  StepReading,
  TestCondition,
} from "@/lib/geotech";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function LiveTestRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { getRecordById, addOrUpdateRecord, t, isHydrated, canMutate } = useShuidi();

  const record = getRecordById(id);

  const [activeTab, setActiveTab] = useState<TestCondition>("UNSATURATED");
  const [elapsedMs, setElapsedMs] = useState(0);
  const restored = useRef("");
  const elapsedRef = useRef(0);
  useEffect(() => { elapsedRef.current = elapsedMs; }, [elapsedMs]);
  const [running, setRunning] = useState(false);

  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualMin, setManualMin] = useState("0");
  const [manualSec, setManualSec] = useState("10");
  const [manualErr, setManualErr] = useState<string | null>(null);
  const [stepOrderMode, setStepOrderMode] = useState<"auto" | "newest" | "review">("auto");

  useEffect(() => {
    const key = `${id}:${activeTab}`;
    if (record && restored.current !== key) {
      const steps = activeTab === "UNSATURATED" ? record.unsaturatedSteps : record.saturatedSteps;
      setElapsedMs((steps.at(-1)?.cumulativeTimeSec ?? 0) * 1000);
      restored.current = key;
    }
  }, [record, id, activeTab]);

  useEffect(() => {
    if (!running || !canMutate) return;
    const startedAt = performance.now();
    const initial = elapsedRef.current;
    const interval = setInterval(() => {
      setElapsedMs(initial + performance.now() - startedAt);
    }, 100);
    return () => clearInterval(interval);
  }, [running, canMutate]);

  if (!isHydrated) {
    return <div className="p-8 text-center text-sm">{t["Loading test cockpit..."]}</div>;
  }

  if (!record) {
    return (
      <Card>
        <CardContent className="text-center space-y-4 py-10">
          <p className="font-bold text-[#0F172A]">{t["Test record not found."]}</p>
          <Link href="/">
            <Button variant="primary">{t["Return Home"]}</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const currentSteps =
    activeTab === "UNSATURATED"
      ? record.unsaturatedSteps
      : record.saturatedSteps;
  const totalRequired = record.config.stepCount;
  const isCompleted = currentSteps.length >= totalRequired;
  const isReviewOrder =
    stepOrderMode === "review" || (stepOrderMode === "auto" && isCompleted);
  const displayedSteps = isReviewOrder
    ? currentSteps
    : [...currentSteps].reverse();
  const nextStepNum = currentSteps.length + 1;
  const currentMinMmh =
    activeTab === "UNSATURATED"
      ? record.minUnsaturatedMmh
      : record.minSaturatedMmh;

  const formatTimer = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const tenths = Math.floor((ms % 1000) / 100);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  };

  const commitStepTime = (cumulSec: number) => {
    if (!canMutate || isCompleted) return;
    const lastSec =
      currentSteps.length > 0
        ? currentSteps[currentSteps.length - 1].cumulativeTimeSec
        : 0;
    const safeSec = Math.max(lastSec + 1, Math.round(cumulSec));
    const vol = getCumulativeVolumeForStep(record.config, nextStepNum);

    const nextRaw: StepReading[] = [
      ...currentSteps,
      {
        stepNumber: nextStepNum,
        volumeLiters: vol,
        cumulativeTimeSec: safeSec,
        lapTimeSec: 0,
        percolationMs: 0,
        infiltrationMmh: 0,
        isMinimum: false,
      },
    ];

    const { updatedSteps, minMmh } = recalculateAndFlagMinimum(
      nextRaw,
      record.config.tubeRadiusM,
      record.config.viscosityRt
    );

    const updatedRec = {
      ...record,
      unsaturatedSteps:
        activeTab === "UNSATURATED" ? updatedSteps : record.unsaturatedSteps,
      saturatedSteps:
        activeTab === "SATURATED" ? updatedSteps : record.saturatedSteps,
      minUnsaturatedMmh:
        activeTab === "UNSATURATED" ? minMmh : record.minUnsaturatedMmh,
      minSaturatedMmh:
        activeTab === "SATURATED" ? minMmh : record.minSaturatedMmh,
      updatedAt: new Date().toISOString(),
    };

    const bothDone =
      updatedRec.unsaturatedSteps.length >= totalRequired &&
      updatedRec.saturatedSteps.length >= totalRequired;
    if (bothDone) {
      updatedRec.status = "COMPLETED";
    }

    addOrUpdateRecord(updatedRec);

    if (updatedSteps.length >= totalRequired) {
      setRunning(false);
      setAlertModalOpen(true);
      void completionTone();
    }
  };

  const completionTone = async () => {
    try {
      const audio = new AudioContext();
      await audio.resume();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = 880;
      gain.gain.value = 0.12;
      oscillator.connect(gain); gain.connect(audio.destination);
      oscillator.start(); oscillator.stop(audio.currentTime + 0.3);
      oscillator.onended = () => { void audio.close(); };
    } catch { /* Completion banner and modal remain the visual fallback. */ }
  };
  const handleUndo = () => {
    if (!canMutate || !currentSteps.length) return;
    setRunning(false);
    const result = recalculateAndFlagMinimum(currentSteps.slice(0, -1), record.config.tubeRadiusM, record.config.viscosityRt);
    setElapsedMs((result.updatedSteps.at(-1)?.cumulativeTimeSec ?? 0) * 1000);
    addOrUpdateRecord({ ...record,
      unsaturatedSteps: activeTab === "UNSATURATED" ? result.updatedSteps : record.unsaturatedSteps,
      saturatedSteps: activeTab === "SATURATED" ? result.updatedSteps : record.saturatedSteps,
      minUnsaturatedMmh: activeTab === "UNSATURATED" ? result.minMmh : record.minUnsaturatedMmh,
      minSaturatedMmh: activeTab === "SATURATED" ? result.minMmh : record.minSaturatedMmh,
      status: "DRAFT", updatedAt: new Date().toISOString(),
    });
  };

  const handleWoahTap = () => {
    if (!canMutate || isCompleted) return;
    if (!running && elapsedMs === 0) {
      setRunning(true);
      return;
    }
    const secNow = Math.max(1, Math.round(elapsedMs / 1000));
    commitStepTime(secNow);
  };

  const handleManualCommit = (e: React.FormEvent) => {
    e.preventDefault();
    setManualErr(null);
    const m = Number(manualMin) || 0;
    const s = Number(manualSec) || 0;
    const total = m * 60 + s;
    const lastSec =
      currentSteps.length > 0
        ? currentSteps[currentSteps.length - 1].cumulativeTimeSec
        : 0;

    if (!Number.isInteger(m) || !Number.isInteger(s) || m < 0 || s < 0 || s > 59 || total <= 0) {
      setManualErr(t["Cumulative time must be greater than 0 seconds."]);
      return;
    }
    if (total <= lastSec) {
      setManualErr(
        `${t["Step"]} ${nextStepNum} (${total}s) > ${t["Step"]} ${
          nextStepNum - 1
        } (${lastSec}s).`
      );
      return;
    }

    setRunning(false);
    setElapsedMs(total * 1000);
    commitStepTime(total);
    setManualModalOpen(false);
  };

  const handleConfirmReset = () => {
    if (!canMutate) return;
    setRunning(false);
    setElapsedMs(0);
    const updatedRec = {
      ...record,
      unsaturatedSteps:
        activeTab === "UNSATURATED" ? [] : record.unsaturatedSteps,
      saturatedSteps: activeTab === "SATURATED" ? [] : record.saturatedSteps,
      minUnsaturatedMmh:
        activeTab === "UNSATURATED" ? null : record.minUnsaturatedMmh,
      minSaturatedMmh:
        activeTab === "SATURATED" ? null : record.minSaturatedMmh,
      status: "DRAFT" as const,
      updatedAt: new Date().toISOString(),
    };
    addOrUpdateRecord(updatedRec);
    setResetModalOpen(false);
  };

  const handleSwitchTab = (tab: TestCondition) => {
    if (tab === activeTab) return;
    setRunning(false);
    setElapsedMs(0);
    setStepOrderMode("auto");
    setActiveTab(tab);
  };

  return (
    <div className="live-page space-y-4">
      {/* Context Bar */}
      <Card>
        <CardContent className="py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-[#0F172A]">
                {record.testCode}
              </h1>
              <Badge variant="info">{record.projectName}</Badge>
            </div>
            <p className="text-[11px] text-[#475569] mt-0.5 truncate">
              {record.config.tubeDiameterMm} mm | {record.config.waterTempC} C | Rt:{" "}
              {record.config.viscosityRt.toFixed(4)}
            </p>
          </div>
          <Link href={`/test/setup?edit=${record.id}`} className="shrink-0">
            <Button variant="outline" size="sm">{t["Edit"]}</Button>
          </Link>
        </CardContent>
      </Card>

      {/* Dual Condition Segmented Control */}
      <div className="grid grid-cols-2 gap-1.5 bg-[#E2E8F0] p-1 rounded-xl">
        <button
          type="button"
          onClick={() => handleSwitchTab("UNSATURATED")}
          className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === "UNSATURATED"
              ? "bg-[#0A4D94] text-white shadow-sm"
              : "text-[#334155]"
          }`}
        >
          <span>{t.dryTab}</span>
          {record.unsaturatedSteps.length >= totalRequired && (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab("SATURATED")}
          className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === "SATURATED"
              ? "bg-[#0A4D94] text-white shadow-sm"
              : "text-[#334155]"
          }`}
        >
          <span>{t.wetTab}</span>
          {record.saturatedSteps.length >= totalRequired && (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" />
          )}
        </button>
      </div>

      {/* Alert Flag Banner */}
      {isCompleted && (
        <div className="bg-[#DCFCE7] border-2 border-[#16A34A] rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <BellRing className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-xs text-[#14532D]">
                {t.allStepsAlert}
              </h3>
              <p className="text-xs text-[#166534] mt-0.5">{t["Min Rate:"]}{" "}
                <strong>
                  {currentMinMmh ? `${currentMinMmh.toFixed(2)} mm/h` : "--"}
                </strong>
              </p>
            </div>
          </div>
          {activeTab === "UNSATURATED" ? (
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              onClick={() => handleSwitchTab("SATURATED")}
            >
              <span>{t.proceedWet}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              variant="success"
              size="sm"
              className="w-full"
              onClick={() => router.push(`/test/analytics/${record.id}`)}
            >
              <span>{t.viewAnalytics}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}

      {/* Pit 'Woah' Stopwatch Card */}
      <Card>
        <CardHeader className="bg-[#F8FAFC] flex items-center justify-between py-2.5">
          <span className="text-xs font-bold text-[#0F172A]">{t["Pit-to-Surface Stopwatch"]}</span>
          <Badge variant={running ? "success" : "neutral"}>
            {isCompleted ? t["LOCKED"] : running ? t["RUNNING"] : t["READY"]}
          </Badge>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div>
            <div className="text-4xl font-mono font-bold text-[#0F172A] tabular-nums tracking-tight">
              {formatTimer(elapsedMs)}
            </div>
            <p className="text-[11px] text-[#475569] mt-0.5">{t.cumulTime}</p>
          </div>

          <Button
            type="button"
            variant="success"
            size="xl"
            disabled={isCompleted}
            onClick={handleWoahTap}
            className="w-full shadow-md"
          >
            {isCompleted ? (
              <span>{t["ALL"]}{totalRequired}{t["STEPS COMPLETED"]}</span>
            ) : !running && elapsedMs === 0 ? (
              <>
                <Play className="w-5 h-5" />
                <span>{t["START TEST TIMER"]}</span>
              </>
            ) : (
              <span>
                {t.woahButton} {nextStepNum} / {totalRequired} {t.woahCue}
              </span>
            )}
          </Button>

          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCompleted || (!running && elapsedMs === 0)}
              onClick={() => setRunning(!running)}
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>{t.pauseTimer}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>{t.resumeTimer}</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCompleted}
              onClick={() => {
                setManualErr(null);
                setManualModalOpen(true);
              }}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t.manualEntry}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResetModalOpen(true)}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#DC2626]" />
              <span className="text-[#DC2626]">{t.resetTimer}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" disabled={!canMutate || !currentSteps.length} onClick={handleUndo}>{t.undoLastStep}</Button>

      {/* Compact Mobile Step Table Close to Stopwatch */}
      <Card>
        <CardHeader className="bg-[#F8FAFC] flex items-center justify-between gap-2 py-2.5">
          <h2 className="text-xs font-bold text-[#0F172A]">{t["Steps ("]}{currentSteps.length} / {totalRequired})
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setStepOrderMode(isReviewOrder ? "newest" : "review")
              }
              className="text-[11px] font-semibold text-[#0A4D94] bg-[#E0F2FE] px-2 py-0.5 rounded-md cursor-pointer"
            >
              {isReviewOrder
                ? t["Review Order (1->10)"]
                : t["Newest First (10->1)"]}
            </button>
            <span className="text-[11px] text-[#475569] hidden sm:inline">{t["Auto-saved"]}</span>
          </div>
        </CardHeader>
        <div className="divide-y divide-[#E2E8F0] text-xs tabular-nums">
          {displayedSteps.length === 0 ? (
            <div className="py-8 text-center text-[#475569] px-4">{t["Tap START TEST TIMER or Min/Sec to log Step 1."]}</div>
          ) : (
            displayedSteps.map((s) => (
              <div
                key={s.stepNumber}
                className={`px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                  s.isMinimum ? "bg-[#DCFCE7] font-bold" : ""
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#F1F5F9] text-[#0A4D94] font-bold flex items-center justify-center text-[11px]">
                    {s.stepNumber}
                  </span>
                  <div>
                    <div className="text-[#0F172A]">
                      {Number(s.volumeLiters.toFixed(2))} L @ {s.cumulativeTimeSec}s
                    </div>
                    <div className="text-[10px] text-[#475569] font-mono">
                      {s.percolationMs.toExponential(2)} m/s
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[#0F172A] font-bold">
                    {s.infiltrationMmh.toFixed(1)} mm/h
                  </span>
                  {s.isMinimum && (
                    <span className="block text-[9px] text-[#15803D] font-bold uppercase">{t["MIN RATE"]}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Governing Minimum Card */}
      <Card className="border-2 border-[#16A34A]">
        <CardContent className="flex items-center justify-between py-3">
          <div>
            <p className="text-[10px] font-bold uppercase text-[#15803D]">{t["Lowest Rate ("]}{activeTab === "UNSATURATED" ? t["Dry"] : t["Wet"]})
            </p>
            <p className="text-xl font-bold text-[#16A34A] tabular-nums">
              {currentMinMmh ? `${currentMinMmh.toFixed(2)} mm/h` : "--"}
            </p>
          </div>
          <Badge variant="success">{t["Design Value"]}</Badge>
        </CardContent>
      </Card>

      {/* Bottom CTAs */}
      <div className="grid grid-cols-1 gap-2.5">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => router.push(`/test/analytics/${record.id}`)}
        >
          <span>{t.viewAnalytics}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Link href="/" className="block">
          <Button variant="outline" className="w-full">{t["Save & Return Home"]}</Button>
        </Link>
      </div>

      {/* Modals */}
      <Modal
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        title={t["ALERT: ALL STEPS COMPLETED!"]}
      >
        <div className="space-y-4">
          <div className="bg-[#DCFCE7] border border-[#BBF7D0] p-3.5 rounded-xl text-xs text-[#14532D] space-y-1">
            <p className="font-bold">
              {activeTab === "UNSATURATED"
                ? t["Dry Soil Run Finalized"]
                : t["Saturated Soil Run Finalized"]}
            </p>
            <p>{t["Governing Minimum:"]}{" "}
              <strong>
                {currentMinMmh ? `${currentMinMmh.toFixed(2)} mm/h` : "--"}
              </strong>
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {activeTab === "UNSATURATED" ? (
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  setAlertModalOpen(false);
                  handleSwitchTab("SATURATED");
                }}
              >{t["Switch to Saturated Run"]}</Button>
            ) : (
              <Button
                variant="success"
                className="w-full"
                onClick={() => {
                  setAlertModalOpen(false);
                  router.push(`/test/analytics/${record.id}`);
                }}
              >{t["View Analytics & Export"]}</Button>
            )}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setStepOrderMode("review");
                setAlertModalOpen(false);
              }}
            >{t["Review Steps"]}</Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        title={`${t.manualEntry} - ${t["Step"]} ${nextStepNum}`}
      >
        <form onSubmit={handleManualCommit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{t["Minutes"]} (0–999)</label>
              <input
                type="number"
                min="0"
                max="999"
                required
                value={manualMin}
                onChange={(e) => setManualMin(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t["Seconds (0-59)"]}</label>
              <input
                type="number"
                min="0"
                max="59"
                required
                value={manualSec}
                onChange={(e) => setManualSec(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 2, 5, 10].map((addMin) => (
              <button
                key={addMin}
                type="button"
                onClick={() => setManualMin(String((Number(manualMin) || 0) + addMin))}
                className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#0A4D94] cursor-pointer hover:bg-[#E0F2FE]"
              >
                +{addMin} min
              </button>
            ))}
            <span className="ml-auto text-xs font-semibold text-[#475569] tabular-nums">
              = {(Number(manualMin) || 0) * 60 + (Number(manualSec) || 0)} s
            </span>
          </div>
          {manualErr && (
            <div className="text-xs text-[#DC2626] flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{manualErr}</span>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setManualModalOpen(false)}
            >{t["Cancel"]}</Button>
            <Button type="submit" variant="primary">{t["Commit Step"]}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title={t["Reset Current Run?"]}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#334155]">{t["Clear all recorded steps for the"]}<strong>{activeTab === "UNSATURATED" ? t.dryTab : t.wetTab}</strong>{t["run?"]}</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResetModalOpen(false)}>{t["Cancel"]}</Button>
            <Button variant="danger" onClick={handleConfirmReset}>{t["Yes, Reset"]}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
