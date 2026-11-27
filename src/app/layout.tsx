import type { Metadata } from "next";
import "./globals.css";
import { ShuidiProvider } from "@/context/ShuidiContext";
import { UniversalLayout } from "@/components/layout/UniversalLayout";

export const metadata: Metadata = {
  title: "SHUIDI - BHC Soil Infiltration & Percolation System",
  description:
    "Interactive UI/UX Prototype for SHUIDI Standalone Geotechnical Field Testing Application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ShuidiProvider>
          <UniversalLayout>{children}</UniversalLayout>
        </ShuidiProvider>
      </body>
    </html>
  );
}
