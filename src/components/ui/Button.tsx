import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "success" | "danger" | "outline" | "ghost";
  size?: "sm" | "md" | "lg" | "xl";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center font-semibold rounded-xl transition-[transform,background-color,border-color,opacity] duration-150 ease-out enabled:active:scale-[0.96] [-webkit-tap-highlight-color:transparent] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer gap-2 select-none";

  const variants: Record<string, string> = {
    primary: "bg-[#0A4D94] text-white hover:bg-[#083B70] focus:ring-[#0A4D94]",
    secondary: "bg-[#0284C7] text-white hover:bg-[#0369A1] focus:ring-[#0284C7]",
    success: "bg-[#16A34A] text-white hover:bg-[#15803D] focus:ring-[#16A34A]",
    danger: "bg-[#DC2626] text-white hover:bg-[#B91C1C] focus:ring-[#DC2626]",
    outline:
      "border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] focus:ring-[#0A4D94]",
    ghost: "bg-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]",
  };

  const sizes: Record<string, string> = {
    sm: "px-3 py-1.5 text-xs min-h-[36px]",
    md: "px-4 py-2.5 text-sm min-h-[44px]",
    lg: "px-5 py-3 text-sm min-h-[48px]",
    xl: "px-6 py-4 text-base min-h-[72px]",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
