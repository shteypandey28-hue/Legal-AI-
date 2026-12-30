import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import { ThemeControl } from "@/components/theme-control";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          storageKey="lexdraft-appearance"
          enableSystem
        >
          <ThemeControl publicOnly />
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
