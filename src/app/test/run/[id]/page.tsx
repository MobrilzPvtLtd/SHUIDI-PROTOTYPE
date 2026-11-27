"use client";

import React, { useState, useEffect, use } from "react";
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
  const { getRecordById, addOrUpdateRecord, t, isHydrated } = useShuidi();

  const record = getRecordById(id);

  const [activeTab, setActiveTab] = useState<TestCondition>("UNSATURATED");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);

  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualMin, setManualMin] = useState("0");
  const [manualSec, setManualSec] = useState("10");
  const [manualErr, setManualErr] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsedMs((prev) => prev + 100);
    }, 100);
    return () => clearInterval(interval);
  }, [running]);

  if (!isHydrated) {
    return <div className="p-8 text-center text-sm">Loading test cockpit...</div>;
  }

  if (!record) {
    return (
      <Card>
        <CardContent className="text-center space-y-4 py-10">
          <p className="font-bold text-[#0F172A]">Test record not found.</p>
          <Link href="/">
            <Button variant="primary">Return Home</Button>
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
    const lastSec =
      currentSteps.length > 0
        ? currentSteps[currentSteps.length - 1].cumulativeTimeSec
        : 0;
    const safeSec = Math.max(lastSec + 1, Math.round(cumulSec));
    const vol = nextStepNum * record.config.volumePerStepL;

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
    }
  };

  const handleWoahTap = () => {
    if (isCompleted) return;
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

    if (total <= 0) {
      setManualErr("Cumulative time must be greater than 0 seconds.");
      return;
    }
    if (total <= lastSec) {
      setManualErr(
        `Step ${nextStepNum} (${total}s) must be > Step ${
          nextStepNum - 1
        } (${lastSec}s).`
      );
      return;
    }

    setElapsedMs(total * 1000);
    commitStepTime(total);
    setManualModalOpen(false);
  };

  const handleConfirmReset = () => {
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
    setRunning(false);
    setElapsedMs(0);
    setActiveTab(tab);
  };

  return (
    <div className="space-y-4">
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
            <Button variant="outline" size="sm">
              Edit
            </Button>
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
              <p className="text-xs text-[#166534] mt-0.5">
                Min Rate:{" "}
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
          <span className="text-xs font-bold text-[#0F172A]">
            Pit-to-Surface Stopwatch
          </span>
          <Badge variant={running ? "success" : "neutral"}>
            {isCompleted ? "LOCKED" : running ? "RUNNING" : "READY"}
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
              <span>ALL {totalRequired} STEPS COMPLETED</span>
            ) : !running && elapsedMs === 0 ? (
              <>
                <Play className="w-5 h-5" />
                <span>START TEST TIMER</span>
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

      {/* Governing Minimum Card */}
      <Card className="border-2 border-[#16A34A]">
        <CardContent className="flex items-center justify-between py-3">
          <div>
            <p className="text-[10px] font-bold uppercase text-[#15803D]">
              Lowest Rate ({activeTab === "UNSATURATED" ? "Dry" : "Wet"})
            </p>
            <p className="text-xl font-bold text-[#16A34A] tabular-nums">
              {currentMinMmh ? `${currentMinMmh.toFixed(2)} mm/h` : "--"}
            </p>
          </div>
          <Badge variant="success">Design Value</Badge>
        </CardContent>
      </Card>

      {/* Compact Mobile Step Table (Zero Overflow) */}
      <Card>
        <CardHeader className="bg-[#F8FAFC] flex items-center justify-between py-2.5">
          <h2 className="text-xs font-bold text-[#0F172A]">
            Steps ({currentSteps.length} / {totalRequired})
          </h2>
          <span className="text-[11px] text-[#475569]">Auto-saved</span>
        </CardHeader>
        <div className="divide-y divide-[#E2E8F0] text-xs tabular-nums">
          {currentSteps.length === 0 ? (
            <div className="py-8 text-center text-[#475569] px-4">
              Tap START TEST TIMER or Min/Sec to log Step 1.
            </div>
          ) : (
            currentSteps.map((s) => (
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
                      {s.volumeLiters.toFixed(1)} L @ {s.cumulativeTimeSec}s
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
                    <span className="block text-[9px] text-[#15803D] font-bold uppercase">
                      MIN RATE
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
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
          <Button variant="outline" className="w-full">
            Save & Return Home
          </Button>
        </Link>
      </div>

      {/* Modals */}
      <Modal
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        title="ALERT: ALL STEPS COMPLETED!"
      >
        <div className="space-y-4">
          <div className="bg-[#DCFCE7] border border-[#BBF7D0] p-3.5 rounded-xl text-xs text-[#14532D] space-y-1">
            <p className="font-bold">
              {activeTab === "UNSATURATED"
                ? "Dry Soil Run Finalized"
                : "Saturated Soil Run Finalized"}
            </p>
            <p>
              Governing Minimum:{" "}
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
              >
                Switch to Saturated Run
              </Button>
            ) : (
              <Button
                variant="success"
                className="w-full"
                onClick={() => {
                  setAlertModalOpen(false);
                  router.push(`/test/analytics/${record.id}`);
                }}
              >
                View Analytics & Export
              </Button>
            )}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setAlertModalOpen(false)}
            >
              Review Steps
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        title={`Manual Time - Step ${nextStepNum}`}
      >
        <form onSubmit={handleManualCommit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Minutes</label>
              <input
                type="number"
                min="0"
                required
                value={manualMin}
                onChange={(e) => setManualMin(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Seconds (0-59)</label>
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
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Commit Step
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Current Run?"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#334155]">
            Clear all recorded steps for the <strong>{activeTab}</strong> run?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmReset}>
              Yes, Reset
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
