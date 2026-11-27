import React from "react";

export function Badge({
  variant = "info",
  children,
  className = "",
}: {
  variant?: "info" | "success" | "warning" | "danger" | "neutral";
  children: React.ReactNode;
  className?: string;
}) {
  const styles: Record<string, string> = {
    info: "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]",
    success: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]",
    warning: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
    danger: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
    neutral: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
