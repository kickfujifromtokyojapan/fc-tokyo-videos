import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FC東京 YouTube動画まとめ",
  description: "FC東京に関するYouTube動画を最新順で紹介します",
  openGraph: {
    title: "FC東京 YouTube動画まとめ",
    description: "FC東京に関するYouTube動画を最新順で紹介します",
    locale: "ja_JP",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
