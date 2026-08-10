import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "LexDraft AI — Legal AI Operating System",
  description:
    "Enterprise-grade AI platform for drafting Writ Petitions & Service Matters of Government Employees in Uttar Pradesh",
  keywords: [
    "Legal AI",
    "Writ Petition",
    "Allahabad High Court",
    "Service Matters",
    "Government Employees",
    "Uttar Pradesh",
    "LexDraft",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
