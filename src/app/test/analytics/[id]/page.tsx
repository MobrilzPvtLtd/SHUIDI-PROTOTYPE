"use client";

import React, { use } from "react";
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
} from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function TestAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getRecordById, license, t, isHydrated } = useShuidi();

  const record = getRecordById(id);

  if (!isHydrated) {
    return <div className="p-8 text-center text-sm">Loading analytics...</div>;
  }

  if (!record) {
    return (
      <Card>
        <CardContent className="text-center space-y-4 py-10">
          <p className="font-bold">Test record not found.</p>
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

  const handleExportCsvExcel = () => {
    const rows = [
      ["SHUIDI Soil Infiltration & Percolation Report", license.firmName],
      ["Tax ID / Accreditation", `${license.taxId} | ${license.accreditation}`],
      ["Test Code", record.testCode, "Date", record.testDate],
      ["Project / Site", record.projectName, "Client", record.clientName],
      ["Address", record.address || "N/A", "GPS Lat / Lng", `${record.gpsLat}, ${record.gpsLng}`],
      ["Test Depth (m)", String(record.testDepthM), "Soil Bottom Depth (m)", String(record.soilBottomDepthM)],
      ["Tube Diameter (mm)", String(record.config.tubeDiameterMm), "Water Temp (C)", String(record.config.waterTempC)],
      ["Rt Correction Factor", record.config.viscosityRt.toFixed(4)],
      ["Field Notes", record.notes || "None"],
      [],
      ["UNSATURATED (DRY) RUN", "Min Rate (mm/h)", record.minUnsaturatedMmh?.toFixed(2) ?? "N/A"],
      ["Step", "Volume (L)", "Cumulative Time (s)", "Lap Time (s)", "Percolation (m/s)", "Infiltrability (mm/h)"],
      ...record.unsaturatedSteps.map((s) => [
        String(s.stepNumber),
        String(s.volumeLiters),
        String(s.cumulativeTimeSec),
        String(s.lapTimeSec),
        s.percolationMs.toExponential(4),
        s.infiltrationMmh.toFixed(2),
      ]),
      [],
      ["SATURATED (WET) RUN", "Min Rate (mm/h)", record.minSaturatedMmh?.toFixed(2) ?? "N/A"],
      ["Step", "Volume (L)", "Cumulative Time (s)", "Lap Time (s)", "Percolation (m/s)", "Infiltrability (mm/h)"],
      ...record.saturatedSteps.map((s) => [
        String(s.stepNumber),
        String(s.volumeLiters),
        String(s.cumulativeTimeSec),
        String(s.lapTimeSec),
        s.percolationMs.toExponential(4),
        s.infiltrationMmh.toFixed(2),
      ]),
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map((e) => e.map((c) => `"${c}"`).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SHUIDI_${record.testCode.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    const shareText = `SHUIDI Field Report - ${record.testCode} (${record.projectName})\nDry Min: ${
      record.minUnsaturatedMmh?.toFixed(2) ?? "N/A"
    } mm/h | Wet Min: ${record.minSaturatedMmh?.toFixed(2) ?? "N/A"} mm/h`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `SHUIDI Report ${record.testCode}`,
          text: shareText,
        });
        return;
      } catch {}
    }
    navigator.clipboard?.writeText(shareText);
    alert("Report summary copied to clipboard for WhatsApp / Email sharing.");
  };

  return (
    <>
      {/* ON-SCREEN MOBILE UI (Hidden during A4 PDF Print) */}
      <div className="space-y-4 print:hidden">
        <div className="flex items-center gap-2.5">
          <Link href={`/test/run/${record.id}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" />
              <span>Test</span>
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
              <Badge variant="info">Dry</Badge>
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
          <CardContent className="h-56 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart margin={{ top: 5, right: 15, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="time"
                  type="number"
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 10 }}
                />
                <YAxis dataKey="volume" tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  data={dryVolumeData}
                  type="monotone"
                  dataKey="volume"
                  name="Dry (L)"
                  stroke="#0284C7"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  data={wetVolumeData}
                  type="monotone"
                  dataKey="volume"
                  name="Wet (L)"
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
          <CardContent className="h-56 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={combinedStepData}
                margin={{ top: 5, right: 15, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="step" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} width={48} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="dryMmh"
                  name="Dry (mm/h)"
                  stroke="#0284C7"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="wetMmh"
                  name="Wet (mm/h)"
                  stroke="#16A34A"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Export & Navigation CTAs */}
        <div className="space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => window.print()}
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
            onClick={handleShare}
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
      <div className="hidden print:block p-6 text-black text-xs space-y-5">
        <div className="border-b-2 border-[#0A4D94] pb-3 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-[#0A4D94]">
              {license.firmName}
            </h1>
            <p className="text-[11px] text-slate-600">
              {license.taxId} | {license.accreditation}
            </p>
          </div>
          <div className="text-right">
            <div className="font-bold text-sm uppercase text-[#0A4D94]">
              SHUIDI - Field Certificate
            </div>
            <div className="text-[11px] text-slate-600">
              Test Code: {record.testCode} | Date: {record.testDate}
            </div>
          </div>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <tbody>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100 w-1/4">Client (Committente)</td>
              <td className="border border-slate-300 p-1.5 w-1/4">{record.clientName}</td>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100 w-1/4">Project (Cantiere)</td>
              <td className="border border-slate-300 p-1.5 w-1/4">{record.projectName}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">Address</td>
              <td className="border border-slate-300 p-1.5">{record.address || "--"}</td>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">GPS Coordinates</td>
              <td className="border border-slate-300 p-1.5">Lat {record.gpsLat}, Long {record.gpsLng}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">Test / Soil Bottom Depth</td>
              <td className="border border-slate-300 p-1.5">{record.testDepthM} m / {record.soilBottomDepthM} m</td>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">Tube & Water Temp</td>
              <td className="border border-slate-300 p-1.5">{record.config.tubeDiameterMm} mm | {record.config.waterTempC} C (Rt = {record.config.viscosityRt.toFixed(4)})</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-1.5 font-bold bg-slate-100">Notes</td>
              <td colSpan={3} className="border border-slate-300 p-1.5">{record.notes || "--"}</td>
            </tr>
          </tbody>
        </table>

        <div className="grid grid-cols-2 gap-4">
          <div className="border border-[#0284C7] p-3 rounded">
            <div className="text-[10px] font-bold uppercase text-[#0369A1]">Unsaturated Minimum (Dry)</div>
            <div className="text-lg font-bold text-[#0A4D94]">
              {record.minUnsaturatedMmh ? `${record.minUnsaturatedMmh.toFixed(2)} mm/h` : "N/A"}
            </div>
          </div>
          <div className="border-2 border-[#16A34A] p-3 rounded bg-[#F0FDF4]">
            <div className="text-[10px] font-bold uppercase text-[#15803D]">Saturated Minimum (Governing Design Value)</div>
            <div className="text-lg font-bold text-[#16A34A]">
              {record.minSaturatedMmh ? `${record.minSaturatedMmh.toFixed(2)} mm/h` : "N/A"}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-bold text-xs uppercase mb-1">Unsaturated (Dry Soil) Measurements</h2>
          <table className="w-full border-collapse border border-slate-300 text-[10px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-1">Step</th>
                <th className="border border-slate-300 p-1">Volume (L)</th>
                <th className="border border-slate-300 p-1">Cumul. Time (s)</th>
                <th className="border border-slate-300 p-1">Percolation (m/s)</th>
                <th className="border border-slate-300 p-1">Infiltrability (mm/h)</th>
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
          <h2 className="font-bold text-xs uppercase mb-1">Saturated (Wet Soil) Measurements</h2>
          <table className="w-full border-collapse border border-slate-300 text-[10px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-1">Step</th>
                <th className="border border-slate-300 p-1">Volume (L)</th>
                <th className="border border-slate-300 p-1">Cumul. Time (s)</th>
                <th className="border border-slate-300 p-1">Percolation (m/s)</th>
                <th className="border border-slate-300 p-1">Infiltrability (mm/h)</th>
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
      </div>
    </>
  );
}
