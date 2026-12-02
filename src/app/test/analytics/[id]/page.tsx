"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Printer,
  FileSpreadsheet,
  Share2,
  ArrowLeft,
  CheckCircle2,
  Home,
  Mail,
  MessageCircle,
  Copy,
} from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { getCumulativeVolumeForStep } from "@/lib/geotech";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { BMC_BRANDING, resolveFirmBranding } from "@/lib/branding";
import { PrintChart } from "@/components/PrintChart";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function TestAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getRecordById, license, t, isHydrated, canMutate } = useShuidi();

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareMeta, setShareMeta] = useState(true);
  const [shareRates, setShareRates] = useState(true);
  const [shareDry, setShareDry] = useState(false);
  const [shareWet, setShareWet] = useState(false);
  const [shareCsv, setShareCsv] = useState(false);

  const record = getRecordById(id);

  if (!isHydrated) {
    return <div className="p-8 text-center text-sm">{t["Loading analytics..."]}</div>;
  }

  if (!record) {
    return (
      <Card>
        <CardContent className="text-center space-y-4 py-10">
          <p className="font-bold">{t["Test record not found."]}</p>
          <Link href="/">
            <Button variant="primary">{t.returnHome}</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const dryVolumeData = record.unsaturatedSteps.map((s) => ({
    time: s.cumulativeTimeSec,
    volume: s.volumeLiters,
  }));

  const wetVolumeData = record.saturatedSteps.map((s) => ({
    time: s.cumulativeTimeSec,
    volume: s.volumeLiters,
  }));

  const maxSteps = Math.max(
    record.unsaturatedSteps.length,
    record.saturatedSteps.length
  );
  const combinedStepData = Array.from({ length: maxSteps }, (_, idx) => {
    const dry = record.unsaturatedSteps[idx];
    const wet = record.saturatedSteps[idx];
    return {
      step: `S${idx + 1}`,
      dryMmh: dry ? Number(dry.infiltrationMmh.toFixed(2)) : null,
      wetMmh: wet ? Number(wet.infiltrationMmh.toFixed(2)) : null,
    };
  });

  const plannedMaxVol = getCumulativeVolumeForStep(
    record.config,
    record.config.stepCount
  );
  const recordedMaxVol = Math.max(
    0,
    ...record.unsaturatedSteps.map((s) => s.volumeLiters),
    ...record.saturatedSteps.map((s) => s.volumeLiters)
  );
  const volumeAxisMax = Math.max(plannedMaxVol, recordedMaxVol, 1);
  const volumeTicks = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) =>
    Number((volumeAxisMax * f).toFixed(2))
  );
  const branding = resolveFirmBranding(license);

  const exportBasename = [record.clientName, record.projectName, record.address]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" - ")
    .replace(/[\\/:*?"<>|]+/g, "_")
    .replace(/\s+/g, " ")
    .slice(0, 120) || `SHUIDI_${record.testCode.replace(/\s+/g, "_")}`;

  const handlePrintPdf = () => {
    const prevTitle = document.title;
    document.title = exportBasename;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  const buildCsvBlob = () => {
    const rows = [
      [t["SHUIDI Soil Infiltration & Percolation Report"], license.firmName],
      [t["Tax ID / Accreditation"], `${license.taxId} | ${license.accreditation}${license.firmEmail ? ` | ${license.firmEmail}` : ""}${license.firmPhone ? ` | ${license.firmPhone}` : ""}`],
      [t["Test Code"], record.testCode, t["Date"], record.testDate],
      [t["Project / Site"], record.projectName, t["Client"], record.clientName],
      [t["Address"], record.address || "N/A", t["GPS Lat / Lng"], `${record.gpsLat}, ${record.gpsLng}`],
      [t["Test Depth (m)"], record.testDepthM, t["Soil Bottom Depth (m)"], record.soilBottomDepthM ?? ""],
      [t["Tube Diameter (mm)"], record.config.tubeDiameterMm, t["Water Temp (C)"], record.config.waterTempC],
      [t["Rt Correction Factor"], Number(record.config.viscosityRt.toFixed(4))],
      [t["Field Notes"], record.notes || "None"],
      [],
      [t["UNSATURATED (DRY) RUN"], t["Min Rate (mm/h)"], record.minUnsaturatedMmh !== null ? Number(record.minUnsaturatedMmh.toFixed(2)) : "N/A"],
      [t["Step"], t["Volume (L)"], t["Cumul. elapsed time (s)"], t["Lap Time (s)"], t["Calculated Percolation (m/s)"], t["Calculated Infiltrability (mm/h)"]],
      ...record.unsaturatedSteps.map((s) => [
        s.stepNumber,
        s.volumeLiters,
        s.cumulativeTimeSec,
        s.lapTimeSec,
        Number(s.percolationMs.toExponential(4)),
        Number(s.infiltrationMmh.toFixed(2)),
      ]),
      [],
      [t["SATURATED (WET) RUN"], t["Min Rate (mm/h)"], record.minSaturatedMmh !== null ? Number(record.minSaturatedMmh.toFixed(2)) : "N/A"],
      [t["Step"], t["Volume (L)"], t["Cumul. elapsed time (s)"], t["Lap Time (s)"], t["Calculated Percolation (m/s)"], t["Calculated Infiltrability (mm/h)"]],
      ...record.saturatedSteps.map((s) => [
        s.stepNumber,
        s.volumeLiters,
        s.cumulativeTimeSec,
        s.lapTimeSec,
        Number(s.percolationMs.toExponential(4)),
        Number(s.infiltrationMmh.toFixed(2)),
      ]),
    ];

    const csvContent =
      "\uFEFF" +
      rows
        .map((row) =>
          row
            .map((cell) => {
              if (typeof cell === "number") return String(cell);
              const str = String(cell);
              return /[,"\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
            })
            .join(",")
        )
        .join("\r\n");
    return new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  };

  const handleExportCsvExcel = () => {
    const encodedUri = URL.createObjectURL(buildCsvBlob());
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${exportBasename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(encodedUri);
  };

  const buildShareText = () => {
    const parts: string[] = [`SHUIDI - ${record.testCode} (${record.projectName})`];
    if (shareMeta) {
      parts.push(
        `${t["Client"]}: ${record.clientName}`,
        `${t["Date"]}: ${record.testDate}`,
        `${t["Address"]}: ${record.address || "--"}`,
        `${t["GPS Coordinates"]}: ${record.gpsLat || "--"}, ${record.gpsLng || "--"}`,
        `${t["Test / Soil Bottom Depth"]}: ${record.testDepthM} m / ${record.soilBottomDepthM ?? "--"} m`,
        `${t["Tube & Water Temp"]}: ${record.config.tubeDiameterMm} mm | ${record.config.waterTempC} C (Rt=${record.config.viscosityRt.toFixed(4)})`
      );
    }
    if (shareRates) {
      parts.push(
        `${t["Unsaturated Minimum (Dry)"]}: ${record.minUnsaturatedMmh?.toFixed(2) ?? "N/A"} mm/h`,
        `${t["Saturated Minimum (Governing Design Value)"]}: ${record.minSaturatedMmh?.toFixed(2) ?? "N/A"} mm/h`
      );
    }
    if (shareDry && record.unsaturatedSteps.length) {
      parts.push(
        `\n${t["UNSATURATED (DRY) RUN"]}:`,
        ...record.unsaturatedSteps.map(
          (s) =>
            `S${s.stepNumber}: ${s.volumeLiters} L @ ${s.cumulativeTimeSec}s -> ${s.infiltrationMmh.toFixed(2)} mm/h`
        )
      );
    }
    if (shareWet && record.saturatedSteps.length) {
      parts.push(
        `\n${t["SATURATED (WET) RUN"]}:`,
        ...record.saturatedSteps.map(
          (s) =>
            `S${s.stepNumber}: ${s.volumeLiters} L @ ${s.cumulativeTimeSec}s -> ${s.infiltrationMmh.toFixed(2)} mm/h`
        )
      );
    }
    return parts.join("\n");
  };

  const handleShareWhatsApp = () => {
    if (shareCsv) handleExportCsvExcel();
    const text = buildShareText();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleShareEmail = () => {
    if (shareCsv) handleExportCsvExcel();
    const text = buildShareText();
    const subject = `SHUIDI Report - ${record.testCode} (${record.projectName})`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };

  const handleShareSystemOrCopy = async () => {
    const shareText = buildShareText();
    if (navigator.share) {
      try {
        const shareData: ShareData = {
          title: `SHUIDI Report ${record.testCode}`,
          text: shareText,
        };
        if (shareCsv && typeof File !== "undefined") {
          const csvFile = new File(
            [buildCsvBlob()],
            `SHUIDI_${record.testCode.replace(/\s+/g, "_")}.csv`,
            { type: "text/csv" }
          );
          if (navigator.canShare?.({ files: [csvFile] })) {
            shareData.files = [csvFile];
          }
        }
        await navigator.share(shareData);
        return;
      } catch {}
    }
    if (shareCsv) handleExportCsvExcel();
    navigator.clipboard?.writeText(shareText);
    alert(t["Report summary copied to clipboard for WhatsApp / Email sharing."]);
  };

  return (
    <>
      {/* ON-SCREEN MOBILE UI (Hidden during A4 PDF Print) */}
      <div className="space-y-4 print:hidden">
        <div className="flex items-center gap-2.5">
          <Link href={`/test/run/${record.id}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" />
              <span>{t["Test"]}</span>
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#0F172A] truncate">
              {t.analytics}: {record.testCode}
            </h1>
            <p className="text-xs text-[#475569] truncate">
              {record.projectName}
            </p>
          </div>
        </div>

        {/* Governing Design Rates */}
        <div className="space-y-3">
          <Card className="border-2 border-[#16A34A] bg-[#F0FDF4]">
            <CardContent className="flex items-center justify-between py-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#15803D]">
                  {t.wetMinLabel}
                </p>
                <p className="text-2xl font-bold text-[#16A34A] tabular-nums">
                  {record.minSaturatedMmh
                    ? `${record.minSaturatedMmh.toFixed(2)} mm/h`
                    : "N/A"}
                </p>
              </div>
              <Badge variant="success">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                {t.designValue}
              </Badge>
            </CardContent>
          </Card>

          <Card className="border border-[#0284C7]">
            <CardContent className="flex items-center justify-between py-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#0369A1]">
                  {t.dryMinLabel}
                </p>
                <p className="text-xl font-bold text-[#0A4D94] tabular-nums">
                  {record.minUnsaturatedMmh
                    ? `${record.minUnsaturatedMmh.toFixed(2)} mm/h`
                    : "N/A"}
                </p>
              </div>
              <Badge variant="info">{t["Dry"]}</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Dual Charts */}
        <Card>
          <CardHeader className="bg-[#F8FAFC] py-2.5">
            <h3 className="text-xs font-bold text-[#0F172A]">
              {t.graph1Title}
            </h3>
          </CardHeader>
          <CardContent className="h-64 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart margin={{ top: 8, right: 16, left: 6, bottom: 18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="time"
                  type="number"
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 10 }}
                  label={{
                    value: t["Cumulative elapsed time (s)"],
                    position: "insideBottom",
                    offset: -10,
                    fontSize: 10,
                    fill: "#334155",
                  }}
                />
                <YAxis
                  dataKey="volume"
                  domain={[0, volumeAxisMax]}
                  ticks={volumeTicks}
                  tick={{ fontSize: 10 }}
                  width={46}
                  label={{
                    value: t["Test water volume (l)"],
                    angle: -90,
                    position: "insideLeft",
                    offset: 4,
                    fontSize: 10,
                    fill: "#334155",
                  }}
                />
                <Tooltip />
                <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: 11 }} />
                <Line
                  data={dryVolumeData}
                  type="monotone"
                  dataKey="volume"
                  name={t["Dry Soil"]}
                  stroke="#0284C7"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  data={wetVolumeData}
                  type="monotone"
                  dataKey="volume"
                  name={t["Wet (Saturated)"]}
                  stroke="#16A34A"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-[#F8FAFC] py-2.5">
            <h3 className="text-xs font-bold text-[#0F172A]">
              {t.graph2Title}
            </h3>
          </CardHeader>
          <CardContent className="h-64 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={combinedStepData}
                margin={{ top: 8, right: 16, left: 6, bottom: 18 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="step"
                  tick={{ fontSize: 10 }}
                  label={{
                    value: t["Step"],
                    position: "insideBottom",
                    offset: -10,
                    fontSize: 10,
                    fill: "#334155",
                  }}
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  width={54}
                  label={{
                    value: "mm/h",
                    angle: -90,
                    position: "insideLeft",
                    offset: 4,
                    fontSize: 10,
                    fill: "#334155",
                  }}
                />
                <Tooltip />
                <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="dryMmh"
                  name={t["Dry Soil"]}
                  stroke="#0284C7"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="wetMmh"
                  name={t["Wet (Saturated)"]}
                  stroke="#16A34A"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      {canMutate && <Link className="block rounded-xl bg-blue-50 p-3 text-sm font-bold text-blue-800" href={`/test/setup?clone=${record.id}`}>{t.cloneSite}</Link>}
        {/* Export & Navigation CTAs */}
        <div className="space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handlePrintPdf}
          >
            <Printer className="w-4 h-4" />
            <span>{t.exportPdf}</span>
          </Button>
          <Button
            variant="success"
            size="lg"
            className="w-full"
            onClick={handleExportCsvExcel}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{t.exportExcel}</span>
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => setShareModalOpen(true)}
          >
            <Share2 className="w-4 h-4" />
            <span>{t.shareReport}</span>
          </Button>
          <Link href="/" className="block">
            <Button variant="outline" className="w-full">
              <Home className="w-4 h-4" />
              <span>{t.returnHome}</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* DEDICATED A4 PRINTABLE PDF CERTIFICATE (Visible ONLY when printing / exporting PDF) */}
      <div className="certificate hidden print:block text-black text-xs space-y-5">
        <div className="border-b-2 border-[#0A4D94] pb-3 flex justify-between items-start gap-4">
          {branding.isBmc ? (
            <div className="flex items-center gap-4">
              <Image src={BMC_BRANDING.logoPath} alt="La Boscarina" width={58} height={67} unoptimized />
              <div>
                <h1 className="text-xl font-bold text-[#0A4D94]">{BMC_BRANDING.heading}</h1>
                <p className="text-[11px] font-semibold text-slate-700">{BMC_BRANDING.specialty}</p>
                <p className="text-[11px] text-slate-600">{BMC_BRANDING.professional}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              {branding.logoSrc && (
                <Image src={branding.logoSrc} alt={branding.alt} width={58} height={67} unoptimized />
              )}
              <div>
                <h1 className="text-xl font-bold text-[#0A4D94]">
                  {license.firmName}
                </h1>
                <p className="text-[11px] text-slate-600">
                  {license.taxId} | {license.accreditation}
                </p>
              </div>
            </div>
          )}
          <div className="text-right shrink-0">
            <div className="font-bold text-sm uppercase text-[#0A4D94]">{t["SHUIDI - Field Certificate"]}</div>
            <div className="text-[11px] text-slate-600">{t["Test Code:"]} {record.testCode} {t["| Date:"]} {record.testDate}
            </div>
          </div>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <tbody>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100 w-1/4">{t["Client (Committente)"]}</td>
              <td className="border border-slate-300 p-1.5 w-1/4">{record.clientName}</td>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100 w-1/4">{t["Project (Cantiere)"]}</td>
              <td className="border border-slate-300 p-1.5 w-1/4">{record.projectName}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">{t["Address"]}</td>
              <td className="border border-slate-300 p-1.5">{record.address || "--"}</td>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">{t["GPS Coordinates"]}</td>
              <td className="border border-slate-300 p-1.5">Lat {record.gpsLat}, Long {record.gpsLng}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">{t["Test / Soil Bottom Depth"]}</td>
              <td className="border border-slate-300 p-1.5">{record.testDepthM} m / {record.soilBottomDepthM ?? "--"} m</td>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">{t["Tube & Water Temp"]}</td>
              <td className="border border-slate-300 p-1.5">{record.config.tubeDiameterMm} mm | {record.config.waterTempC} C (Rt = {record.config.viscosityRt.toFixed(4)})</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">{t["Notes"]}</td>
              <td colSpan={3} className="border border-slate-300 p-1.5">{record.notes || "--"}</td>
            </tr>
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-4">
          <div className="border border-[#0284C7] p-3 rounded">
            <div className="text-[10px] font-bold uppercase text-[#0369A1]">{t["Unsaturated Minimum (Dry)"]}</div>
            <div className="text-lg font-bold text-[#0A4D94]">
              {record.minUnsaturatedMmh ? `${record.minUnsaturatedMmh.toFixed(2)} mm/h` : "N/A"}
            </div>
          </div>
          <div className="border-2 border-[#16A34A] p-3 rounded bg-[#F0FDF4]">
            <div className="text-[10px] font-bold uppercase text-[#15803D]">{t["Saturated Minimum (Governing Design Value)"]}</div>
            <div className="text-lg font-bold text-[#16A34A]">
              {record.minSaturatedMmh ? `${record.minSaturatedMmh.toFixed(2)} mm/h` : "N/A"}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-bold text-xs uppercase mb-1">{t["Unsaturated (Dry Soil) Measurements"]}</h2>
          <table className="w-full border-collapse border border-slate-300 text-[10px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-1">{t["Step"]}</th>
                <th className="border border-slate-300 p-1">{t["Volume (L)"]}</th>
                <th className="border border-slate-300 p-1">{t["Cumul. elapsed time (s)"]}</th>
                <th className="border border-slate-300 p-1">{t["Calculated Percolation (m/s)"]}</th>
                <th className="border border-slate-300 p-1">{t["Calculated Infiltrability (mm/h)"]}</th>
              </tr>
            </thead>
            <tbody>
              {record.unsaturatedSteps.map((s) => (
                <tr key={s.stepNumber} className={s.isMinimum ? "bg-green-100 font-bold" : ""}>
                  <td className="border border-slate-300 p-1 text-center">{s.stepNumber}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.volumeLiters}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.cumulativeTimeSec}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.percolationMs.toExponential(3)}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.infiltrationMmh.toFixed(2)} {s.isMinimum ? "(MIN)" : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="font-bold text-xs uppercase mb-1">{t["Saturated (Wet Soil) Measurements"]}</h2>
          <table className="w-full border-collapse border border-slate-300 text-[10px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-1">{t["Step"]}</th>
                <th className="border border-slate-300 p-1">{t["Volume (L)"]}</th>
                <th className="border border-slate-300 p-1">{t["Cumul. elapsed time (s)"]}</th>
                <th className="border border-slate-300 p-1">{t["Calculated Percolation (m/s)"]}</th>
                <th className="border border-slate-300 p-1">{t["Calculated Infiltrability (mm/h)"]}</th>
              </tr>
            </thead>
            <tbody>
              {record.saturatedSteps.map((s) => (
                <tr key={s.stepNumber} className={s.isMinimum ? "bg-green-100 font-bold" : ""}>
                  <td className="border border-slate-300 p-1 text-center">{s.stepNumber}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.volumeLiters}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.cumulativeTimeSec}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.percolationMs.toExponential(3)}</td>
                  <td className="border border-slate-300 p-1 text-center">{s.infiltrationMmh.toFixed(2)} {s.isMinimum ? "(MIN)" : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PrintChart
          dry={record.unsaturatedSteps}
          wet={record.saturatedSteps}
          title={t.graph1Title}
          dryLabel={t.dryTab}
          wetLabel={t.wetTab}
          xLabel={t["Cumulative elapsed time (s)"]}
          yLabel={t["Step Water volume (l)"]}
          maxYOverride={volumeAxisMax}
        />
        <PrintChart
          dry={record.unsaturatedSteps}
          wet={record.saturatedSteps}
          rate
          title={t.graph2Title}
          dryLabel={t.dryTab}
          wetLabel={t.wetTab}
          xLabel={t["Step"]}
          yLabel={t["Calculated Infiltrability (mm/h)"]}
          stepCount={record.config.stepCount}
        />
        <footer className="border-t pt-3 text-[9px]">{branding.isBmc ? BMC_BRANDING.footer : `${license.firmName} | ${license.taxId} | ${license.accreditation}${license.firmEmail ? ` | ${license.firmEmail}` : ""}${license.firmPhone ? ` | ${license.firmPhone}` : ""}`}</footer>
      </div>

      {/* Share Options Modal */}
      <Modal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title={t["Share Report"]}
      >
        <div className="space-y-4">
          <p className="text-xs text-[#475569] font-medium">
            {t["Choose what to include when sharing"]}
          </p>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={shareMeta} onChange={(e) => setShareMeta(e.target.checked)} />
              <span>{t["Site & Technical Metadata"]}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={shareRates} onChange={(e) => setShareRates(e.target.checked)} />
              <span>{t["Governing Minimum Rates"]}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={shareDry} onChange={(e) => setShareDry(e.target.checked)} />
              <span>{t["Dry Soil Step Measurements"]}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={shareWet} onChange={(e) => setShareWet(e.target.checked)} />
              <span>{t["Saturated Soil Step Measurements"]}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={shareCsv} onChange={(e) => setShareCsv(e.target.checked)} />
              <span>{t["Include CSV Attachment / Download"]}</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              {t["Preview"]}
            </label>
            <textarea
              readOnly
              rows={5}
              value={buildShareText()}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-xs font-mono bg-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            <Button type="button" variant="success" onClick={handleShareWhatsApp}>
              <MessageCircle className="w-4 h-4" />
              <span>{t["Share via WhatsApp"]}</span>
            </Button>
            <Button type="button" variant="primary" onClick={handleShareEmail}>
              <Mail className="w-4 h-4" />
              <span>{t["Share via Email"]}</span>
            </Button>
            <Button type="button" variant="outline" onClick={handleShareSystemOrCopy}>
              <Copy className="w-4 h-4" />
              <span>{t["Copy / System Share"]}</span>
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
