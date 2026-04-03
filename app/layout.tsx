import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF Converter — Konversi File itu Gampang 🕹️",
  description: "PDF ↔ JPG ↔ Word — gratis, privat, langsung di browser.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
