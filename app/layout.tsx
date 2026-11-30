import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Jurnal & Blog Magang — Ni Ketut Diah Ayu Pitaloka",
  description:
    "Dokumentasi progres mingguan dan jurnal harian magang industri di PT Dimata Sora Jayate.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${jakarta.className} antialiased`}>{children}</body>
    </html>
  );
}