"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Plus, Eye, Trash2, MapPin, Calendar } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function RecordsArchivePage() {
  const { records, deleteRecord, t, license, canMutate, loadBenchmarks } = useShuidi();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "COMPLETED" | "DRAFT">("ALL");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [confirmWord, setConfirmWord] = useState("");

  const filtered = records.filter((r) => {
    const matchesSearch =
      r.testCode.toLowerCase().includes(search.toLowerCase()) ||
      r.projectName.toLowerCase().includes(search.toLowerCase()) ||
      r.clientName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleConfirmDelete = () => {
    if (canMutate && deleteTargetId && confirmWord.trim().toUpperCase() === "CONFIRM") {
      deleteRecord(deleteTargetId);
      setDeleteTargetId(null);
      setConfirmWord("");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">{t.recordsArchive}</h1>
          <p className="text-xs text-[#475569]">
            {filtered.length}{t["investigation(s) stored locally"]}</p>
        </div>

        {license.status === "ACTIVE" && (
          <Link href="/test/setup">
            <Button variant="primary" size="sm">
              <Plus className="w-4 h-4" />
              <span>{t["New"]}</span>
            </Button>
          </Link>
        )}
      </div>

      <Button variant="outline" disabled={!canMutate} onClick={loadBenchmarks}>{t.loadBenchmarks}</Button>
      {/* Search & Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(["ALL", "COMPLETED", "DRAFT"] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={statusFilter === st ? "primary" : "outline"}
              onClick={() => setStatusFilter(st)}
            >
              {st === "ALL"
                ? t.allStatuses
                : st === "COMPLETED"
                ? t.completedOnly
                : t.draftsOnly}
            </Button>
          ))}
        </div>
      </div>

      {/* Mobile Cards List (Zero Horizontal Overflow) */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-[#475569] font-medium">{t["No matching infiltration records found."]}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
            >{t["Clear Filters"]}</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((rec) => (
            <Card key={rec.id}>
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="font-bold text-[#0A4D94] text-base whitespace-nowrap">
                      {rec.testCode}
                    </span>
                    <Badge
                      variant={rec.status === "COMPLETED" ? "success" : "warning"}
                    >
                      {rec.status === "COMPLETED" ? t.completedOnly : t.draftsOnly}
                    </Badge>
                  </div>
                  <div className="text-right shrink-0 max-w-[52%]">
                    <span className="text-[10px] uppercase font-bold text-[#475569] block leading-tight">{t["Min Sat"]}</span>
                    <span className="text-sm font-bold text-[#16A34A] tabular-nums whitespace-nowrap">
                      {rec.minSaturatedMmh
                        ? `${rec.minSaturatedMmh.toFixed(2)} mm/h`
                        : "--"}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-3 font-medium text-[#0F172A]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#475569]" />
                      {rec.projectName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#475569]">
                      <Calendar className="w-3.5 h-3.5" />
                      {rec.testDate}
                    </span>
                  </div>
                  <p className="text-[#475569] truncate">{rec.clientName}</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link href={`/records/${rec.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t["Open Record"]}</span>
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setConfirmWord("");
                      setDeleteTargetId(rec.id);
                    }}
                    disabled={!canMutate} aria-label={t["Delete record"]}
                  >
                    <Trash2 className="w-4 h-4 text-[#DC2626]" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        title={t["Confirm Permanent Deletion"]}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#334155]">{t["This action permanently deletes the test record. Type"]}{" "}
            <strong>CONFIRM</strong>{t["below to proceed."]}</p>
          <input
            type="text"
            value={confirmWord}
            onChange={(e) => setConfirmWord(e.target.value)}
            placeholder={t["Type CONFIRM"]}
            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTargetId(null)}>{t["Cancel"]}</Button>
            <Button
              variant="danger"
              disabled={confirmWord.trim().toUpperCase() !== "CONFIRM"}
              onClick={handleConfirmDelete}
            >{t["Delete"]}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
