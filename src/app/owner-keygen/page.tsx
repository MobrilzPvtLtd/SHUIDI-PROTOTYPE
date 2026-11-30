"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Key, Copy, Check, ArrowRight, ShieldAlert } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DEMO_MODE, signLicense } from "@/lib/licensing";
import { Badge } from "@/components/ui/Badge";

export default function OwnerKeygenPage() {
  const router = useRouter();
  const { license, simulateLicense, t } = useShuidi();

  const [privateJwk, setPrivateJwk] = useState("");
  const [keyError, setKeyError] = useState("");
  const [buyerFirm, setBuyerFirm] = useState("Studio Geologico Subalpino S.r.l.");
  const [targetDeviceId, setTargetDeviceId] = useState(license.deviceId);
  const [genType, setGenType] = useState<"ANNUAL" | "PERPETUAL">("ANNUAL");
  const [genExpiry, setGenExpiry] = useState("2027-11-30");
  const [generatedToken, setGeneratedToken] = useState("");
  const [copiedToken, setCopiedToken] = useState(false);

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setKeyError(""); setGeneratedToken("");
    try {
      let privateKey: JsonWebKey;
      if (privateJwk.trim()) privateKey = JSON.parse(privateJwk);
      else if (DEMO_MODE) {
        const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
        privateKey = await crypto.subtle.exportKey("jwk", pair.privateKey);
        sessionStorage.setItem("shuidi_demo_public_key", JSON.stringify(await crypto.subtle.exportKey("jwk", pair.publicKey)));
      } else throw new Error();
      setGeneratedToken(await signLicense({ version: 1, deviceId: targetDeviceId.trim(), firmName: buyerFirm.trim(), licenseType: genType, expiryDate: genType === "PERPETUAL" ? null : genExpiry }, privateKey));
    } catch { setKeyError(t.signingError); }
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
    simulateLicense("UNLICENSED");
    router.push("/");
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs text-[#92400E]">
          <p className="font-bold text-sm">{t["Private BMC Owner Utility (Not Inside Technician Android APK)"]}</p>
          <p className="mt-1">
            {t.ownerExplanation}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-[#0A4D94]" />
            <h1 className="text-base font-bold text-[#0F172A]">{t["BMC Standalone License Key Generator"]}</h1>
          </div>
          <Badge variant="info">{t["Owner Only"]}</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleGenerateKey} className="space-y-4">
            <label className="block text-xs font-bold">{t.privateSigningKey}<textarea className="mt-2 w-full border rounded-lg p-2 font-mono" value={privateJwk} onChange={e => setPrivateJwk(e.target.value)} autoComplete="off" spellCheck={false} /></label>
            <p className="text-xs">{DEMO_MODE ? t.demoSigning : t.productionSigning}</p>
            {keyError && <p role="alert" className="text-red-700">{keyError}</p>}
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1">{t["Buyer Engineering Firm Name"]}</label>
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
                <label className="block text-xs font-bold text-[#0F172A] mb-1">{t["Buyer Android Hardware ID"]}</label>
                <input
                  type="text"
                  required
                  value={targetDeviceId}
                  onChange={(e) => setTargetDeviceId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">{t["License Duration"]}</label>
                <select
                  value={genType}
                  onChange={(e) =>
                    setGenType(e.target.value as "ANNUAL" | "PERPETUAL")
                  }
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-xl text-sm bg-white"
                >
                  <option value="ANNUAL">{t["Annual Commercial (1-Year)"]}</option>
                  <option value="PERPETUAL">{t["Perpetual Lifetime"]}</option>
                </select>
              </div>
            </div>

            {genType === "ANNUAL" && (
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">{t["Expiration Date"]}</label>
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
              <span>{t["Generate Signed Cryptographic License Key"]}</span>
            </Button>
          </form>

          {generatedToken && (
            <div className="bg-[#DCFCE7] border border-[#BBF7D0] rounded-xl p-4 space-y-3">
              <div className="text-xs font-bold text-[#15803D]">{t["Signed ECDSA Activation Token Ready for Buyer:"]}</div>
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
                      <span>{t["Copied"]}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t["Copy"]}</span>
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
                <span>{t["Copy & Test This Key in Locked SHUIDI App"]}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
