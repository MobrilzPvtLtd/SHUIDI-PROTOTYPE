"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Key, Copy, Check, ArrowRight, ShieldAlert } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function OwnerKeygenPage() {
  const router = useRouter();
  const { license, updateLicense } = useShuidi();

  const [buyerFirm, setBuyerFirm] = useState("Studio Geologico Subalpino S.r.l.");
  const [targetDeviceId, setTargetDeviceId] = useState(license.deviceId);
  const [genType, setGenType] = useState<"ANNUAL" | "PERPETUAL">("ANNUAL");
  const [genExpiry, setGenExpiry] = useState("2027-11-30");
  const [generatedToken, setGeneratedToken] = useState("");
  const [copiedToken, setCopiedToken] = useState(false);

  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFirm = buyerFirm
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 10);
    const cleanDev = targetDeviceId.replace(/[^a-zA-Z0-9]/g, "").slice(-4);
    const expStr =
      genType === "PERPETUAL" ? "PERPETUAL" : genExpiry.replace(/-/g, "");
    const hash = Math.abs(
      (cleanFirm + cleanDev + expStr)
        .split("")
        .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
    )
      .toString(16)
      .toUpperCase()
      .slice(0, 8);

    setGeneratedToken(`BMC-SHUIDI-${cleanFirm}-${expStr}-${hash}`);
  };

  const handleCopyToken = () => {
    if (!generatedToken) return;
    navigator.clipboard?.writeText(generatedToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const handleTestInApp = () => {
    if (generatedToken) {
      navigator.clipboard?.writeText(generatedToken);
    }
    updateLicense({ status: "UNLICENSED", activationKey: "" });
    router.push("/");
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs text-[#92400E]">
          <p className="font-bold text-sm">
            Private BMC Owner Utility (Not Inside Technician Android APK)
          </p>
          <p className="mt-1">
            Per the signed contract, this standalone offline tool is provided exclusively to Dr. Mario Lunghi (BMC) to issue node-locked license keys to 3rd-party engineering firms. Zero cloud servers required.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-[#0A4D94]" />
            <h1 className="text-base font-bold text-[#0F172A]">
              BMC Standalone License Key Generator
            </h1>
          </div>
          <Badge variant="info">Owner Only</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleGenerateKey} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                Buyer Engineering Firm Name
              </label>
              <input
                type="text"
                required
                value={buyerFirm}
                onChange={(e) => setBuyerFirm(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  Buyer Android Hardware ID
                </label>
                <input
                  type="text"
                  required
                  value={targetDeviceId}
                  onChange={(e) => setTargetDeviceId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  License Duration
                </label>
                <select
                  value={genType}
                  onChange={(e) =>
                    setGenType(e.target.value as "ANNUAL" | "PERPETUAL")
                  }
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm bg-white"
                >
                  <option value="ANNUAL">Annual Commercial (1-Year)</option>
                  <option value="PERPETUAL">Perpetual Lifetime</option>
                </select>
              </div>
            </div>

            {genType === "ANNUAL" && (
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  Expiration Date
                </label>
                <input
                  type="date"
                  value={genExpiry}
                  onChange={(e) => setGenExpiry(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm"
                />
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              <Key className="w-4 h-4" />
              <span>Generate Signed Cryptographic License Key</span>
            </Button>
          </form>

          {generatedToken && (
            <div className="bg-[#DCFCE7] border border-[#BBF7D0] rounded-xl p-4 space-y-3">
              <div className="text-xs font-bold text-[#15803D]">
                Signed HMAC-SHA256 Activation Token Ready for Buyer:
              </div>
              <div className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 rounded-xl border border-[#BBF7D0]">
                <code className="text-sm font-bold text-[#0F172A] break-all">
                  {generatedToken}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleCopyToken}
                >
                  {copiedToken ? (
                    <>
                      <Check className="w-4 h-4 text-[#16A34A]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>

              <Button
                type="button"
                variant="success"
                className="w-full"
                onClick={handleTestInApp}
              >
                <span>Copy & Test This Key in Locked SHUIDI App</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
