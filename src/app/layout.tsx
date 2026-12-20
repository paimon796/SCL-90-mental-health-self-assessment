import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "身心健康自评中心 · 心理健康自评 / 中医体质辨识 / 压力快测",
  description:
    "集成多维度心理健康自评（SCL-90）、中医九种体质辨识（国家标准 60 题）与国际通用知觉压力快测（PSS-10）的纯前端隐私健康自评平台。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[#f7faf8] text-[#172b26] antialiased selection:bg-[#2a7b6f]/15 selection:text-[#172b26]">
        {children}
      </body>
    </html>
  );
}
