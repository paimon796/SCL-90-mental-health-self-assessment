"use client";

import Link from "next/link";
import { HeartHandshake, History, ClipboardList } from "lucide-react";

interface SiteHeaderProps {
  active?: "home" | "assessment" | "report" | "history";
}

export function SiteHeader({ active = "home" }: SiteHeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#dce7e3] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#172b26] transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2a7b6f] text-white shadow-sm">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-base font-semibold tracking-tight">
              心境自评 · SCL-90
            </div>
            <div className="text-[11px] text-[#5c746e]">
              多维度心理健康自评系统
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/assessment"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              active === "assessment"
                ? "bg-[#e6f4f1] text-[#2a7b6f]"
                : "text-[#4a635d] hover:bg-[#eef5f2]"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>开始测评</span>
          </Link>
          <Link
            href="/history"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              active === "history"
                ? "bg-[#e6f4f1] text-[#2a7b6f]"
                : "text-[#4a635d] hover:bg-[#eef5f2]"
            }`}
          >
            <History className="h-4 w-4" />
            <span>历史报告</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
