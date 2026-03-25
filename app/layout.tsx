import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "100种不可思议旅行",
  description: "探索极小众、反常规的旅行方式",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="bg-zinc-950 antialiased">{children}</body>
    </html>
  );
}
