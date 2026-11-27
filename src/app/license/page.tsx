"use client";

import React, { useState } from "react";
import { ShieldCheck, Copy, Check, AlertCircle, Lock } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function LicensePage() {
  const { license, updateLicense, t } = useShuidi();

  const [inputKey, setInputKey] = useState(license.activationKey);
  const [activationMsg, setActivationMsg] = useState<string | null>(null);
  const [activationErr, setActivationErr] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyDeviceId = () => {
    navigator.clipboard?.writeText(license.deviceId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    setActivationErr(null);
    setActivationMsg(null);

    const trimmed = inputKey.trim().toUpperCase();
    if (!trimmed.startsWith("BMC-SHUIDI-")) {
      setActivationErr(
        "Invalid cryptographic token. Key must begin with BMC-SHUIDI-."
      );
      return;
    }

    updateLicense({
      activationKey: trimmed,
      status: "ACTIVE",
      firmName: trimmed.includes("SUBALPINO")
        ? "Studio Geologico Subalpino S.r.l."
        : license.firmName,
    });
    setActivationMsg("SHUIDI Software unlocked for this device.");
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">{t.licenseTitle}</h1>
        <p className="text-xs text-[#475569] mt-0.5">{t.licenseSub}</p>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0A4D94]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              {t.licenseManager}
            </h2>
          </div>
          {license.status === "ACTIVE" && <Badge variant="success">ACTIVE</Badge>}
          {license.status === "EXPIRED" && (
            <Badge variant="warning">READ-ONLY</Badge>
          )}
          {license.status === "UNLICENSED" && (
            <Badge variant="danger">LOCKED</Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#475569] block">
                {t.deviceIdLabel}
              </span>
              <code className="text-sm font-bold text-[#0A4D94]">
                {license.deviceId}
              </code>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyDeviceId}
            >
              {copiedId ? (
                <Check className="w-4 h-4 text-[#16A34A]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3 text-xs text-[#475569] space-y-1">
            <p>
              <strong>Licensed Firm:</strong> {license.firmName}
            </p>
            <p>
              <strong>Type:</strong> {license.licenseType} |{" "}
              <strong>Expiry:</strong> {license.expiryDate}
            </p>
          </div>

          <form onSubmit={handleActivate} className="space-y-3 pt-2 border-t border-[#E2E8F0]">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                {t.enterKeyLabel}
              </label>
              <input
                type="text"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="BMC-SHUIDI-..."
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-xl text-xs font-mono"
              />
            </div>

            {activationErr && (
              <div className="flex items-center gap-1.5 text-xs text-[#DC2626] bg-[#FEE2E2] p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{activationErr}</span>
              </div>
            )}

            {activationMsg && (
              <div className="flex items-center gap-1.5 text-xs text-[#15803D] bg-[#DCFCE7] p-2.5 rounded-xl font-medium">
                <Check className="w-4 h-4 shrink-0" />
                <span>{activationMsg}</span>
              </div>
            )}

            <Button type="submit" variant="primary" className="w-full">
              <Lock className="w-4 h-4" />
              <span>{t.unlockBtn}</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
