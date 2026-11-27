"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Play, BarChart3, Edit3, Trash2 } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function RecordDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { getRecordById, deleteRecord, isHydrated } = useShuidi();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState("");

  const record = getRecordById(id);

  if (!isHydrated) {
    return <div className="p-8 text-center text-sm">Loading record...</div>;
  }

  if (!record) {
    return (
      <Card>
        <CardContent className="text-center space-y-4 py-10">
          <p className="font-bold">Record not found.</p>
          <Link href="/records">
            <Button variant="primary">Back to Archive</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const handleConfirmDelete = () => {
    if (confirmWord.trim().toUpperCase() === "CONFIRM") {
      deleteRecord(record.id);
      router.push("/records");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/records">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" />
              <span>Archive</span>
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#0F172A] truncate">
                {record.testCode}
              </h1>
              <Badge
                variant={record.status === "COMPLETED" ? "success" : "warning"}
              >
                {record.status}
              </Badge>
            </div>
            <p className="text-xs text-[#475569] truncate">
              {record.projectName}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setConfirmWord("");
            setDeleteOpen(true);
          }}
          aria-label="Delete record"
        >
          <Trash2 className="w-4 h-4 text-[#DC2626]" />
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <Button
          variant="primary"
          className="w-full"
          onClick={() => router.push(`/test/analytics/${record.id}`)}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics & PDF / CSV Export</span>
        </Button>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => router.push(`/test/run/${record.id}`)}
        >
          <Play className="w-4 h-4" />
          <span>Open Live Test / Steps</span>
        </Button>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => router.push(`/test/setup?edit=${record.id}`)}
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Technical Resume</span>
        </Button>
      </div>

      <Card>
        <CardHeader className="bg-[#F8FAFC]">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Field Technical Resume Summary
          </h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 text-xs">
          <div>
            <span className="font-bold text-[#475569] block">Client</span>
            <span className="font-medium text-sm">{record.clientName}</span>
          </div>
          <div>
            <span className="font-bold text-[#475569] block">Date</span>
            <span>{record.testDate}</span>
          </div>
          <div>
            <span className="font-bold text-[#475569] block">Address</span>
            <span>{record.address || "--"}</span>
          </div>
          <div>
            <span className="font-bold text-[#475569] block">
              GPS Coordinates
            </span>
            <span>
              Lat {record.gpsLat}, Long {record.gpsLng}
            </span>
          </div>
          <div>
            <span className="font-bold text-[#475569] block">
              Depths (Test / Soil Bottom)
            </span>
            <span>
              {record.testDepthM} m / {record.soilBottomDepthM} m
            </span>
          </div>
          <div>
            <span className="font-bold text-[#475569] block">
              Tube Geometry & Temp
            </span>
            <span>
              {record.config.tubeDiameterMm} mm | {record.config.waterTempC} C
              (Rt = {record.config.viscosityRt.toFixed(4)})
            </span>
          </div>
          <div>
            <span className="font-bold text-[#475569] block">Notes</span>
            <span>{record.notes || "--"}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3">
        <Card className="border-[#BAE6FD]">
          <CardContent className="py-3">
            <p className="text-[10px] font-bold uppercase text-[#0369A1]">
              Minimum Unsaturated Rate (Dry Soil)
            </p>
            <p className="text-xl font-bold text-[#0A4D94] mt-0.5 tabular-nums">
              {record.minUnsaturatedMmh
                ? `${record.minUnsaturatedMmh.toFixed(2)} mm/h`
                : "Not recorded"}
            </p>
            <p className="text-xs text-[#475569] mt-0.5">
              {record.unsaturatedSteps.length} / {record.config.stepCount} steps
              logged
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#BBF7D0]">
          <CardContent className="py-3">
            <p className="text-[10px] font-bold uppercase text-[#15803D]">
              Minimum Saturated Rate (Wet Soil)
            </p>
            <p className="text-xl font-bold text-[#16A34A] mt-0.5 tabular-nums">
              {record.minSaturatedMmh
                ? `${record.minSaturatedMmh.toFixed(2)} mm/h`
                : "Not recorded"}
            </p>
            <p className="text-xs text-[#475569] mt-0.5">
              {record.saturatedSteps.length} / {record.config.stepCount} steps
              logged
            </p>
          </CardContent>
        </Card>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Confirm Permanent Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#334155]">
            Type <strong>CONFIRM</strong> to permanently delete{" "}
            <strong>{record.testCode}</strong>.
          </p>
          <input
            type="text"
            value={confirmWord}
            onChange={(e) => setConfirmWord(e.target.value)}
            placeholder="Type CONFIRM"
            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirmWord.trim().toUpperCase() !== "CONFIRM"}
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
