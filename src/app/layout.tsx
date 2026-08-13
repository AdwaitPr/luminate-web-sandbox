import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// ─────────────────────────────────────────────────────────────
// Luminate — Root Layout
// Dark AMOLED theme, SEO metadata, Google Fonts
// ─────────────────────────────────────────────────────────────

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Luminate — Zero-Cloud Screen Intelligence | On-Device OCR Sandbox",
  description:
    "Paste any screenshot and watch on-device WebAssembly OCR instantly extract UPI handles, IFSC codes, phone numbers, and links. 100% private — your images never leave your browser.",
  keywords: [
    "OCR",
    "WebAssembly",
    "on-device",
    "privacy",
    "UPI",
    "IFSC",
    "screen intelligence",
    "zero cloud",
    "Luminate",
  ],
  openGraph: {
    title: "Luminate — Zero-Cloud Screen Intelligence",
    description:
      "On-device WebAssembly OCR that extracts actionable entities from screenshots without uploading anything.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        {children}
      </body>
    </html>
  );
}
