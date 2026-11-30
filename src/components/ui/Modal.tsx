"use client";

import { useShuidi } from "@/context/ShuidiContext";
import React from "react";
import { X } from "lucide-react";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const { t } = useShuidi();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white border border-[#CBD5E1] rounded-2xl shadow-2xl w-full max-w-[356px] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
            aria-label={t["Close modal"]}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 max-h-[72vh] overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  );
}
