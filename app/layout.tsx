import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VokeBridge — AI Career Readiness Audit untuk Siswa SMK",
  description:
    "Deteksi kesenjangan skill antara kurikulum SMK-mu dan standar industri digital Indonesia 2026. Dapatkan learning roadmap personal berbasis AI secara gratis.",
  keywords: [
    "SMK",
    "vokasi",
    "skill gap",
    "kurikulum",
    "Indonesia",
    "career",
    "AI",
    "Gemini",
    "edtech",
  ],
  openGraph: {
    title: "VokeBridge — Bridge the Gap.",
    description:
      "Audit kurikulum SMK-mu dengan standar industri teknologi Indonesia 2026. Powered by Google Gemini AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
