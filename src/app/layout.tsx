import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "心境自评 · 多维度心理健康自评系统（SCL-90 原型）",
  description:
    "参考 SCL-90 症状自评量表的 90 题 10 维度心理健康自评系统，支持防刷新自动保存、十维度可视化雷达图报告与温和建议解读。",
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
