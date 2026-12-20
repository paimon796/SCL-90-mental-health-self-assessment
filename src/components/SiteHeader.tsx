"use client";

import Link from "next/link";
import {
  HeartHandshake,
  History,
  Brain,
  Leaf,
  Gauge,
  LayoutGrid,
} from "lucide-react";

export type HeaderTab = "home" | "assessment" | "report" | "tcm" | "pss" | "history";

interface SiteHeaderProps {
  active?: HeaderTab;
}

export function SiteHeader({ active = "home" }: SiteHeaderProps) {
  const navItems: Array<{
    key: HeaderTab;
    href: string;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    isActive: boolean;
  }> = [
    {
      key: "home",
      href: "/",
      label: "工具大厅",
      shortLabel: "大厅",
      icon: <LayoutGrid className="h-4 w-4" />,
      isActive: active === "home",
    },
    {
      key: "assessment",
      href: "/scl90/",
      label: "心理自评",
      shortLabel: "心理",
      icon: <Brain className="h-4 w-4" />,
      isActive: active === "assessment" || active === "report",
    },
    {
      key: "tcm",
      href: "/tcm/",
      label: "中医体质",
      shortLabel: "中医",
      icon: <Leaf className="h-4 w-4" />,
      isActive: active === "tcm",
    },
    {
      key: "pss",
      href: "/pss/",
      label: "压力快测",
      shortLabel: "压力",
      icon: <Gauge className="h-4 w-4" />,
      isActive: active === "pss",
    },
    {
      key: "history",
      href: "/history/",
      label: "历史报告",
      shortLabel: "历史",
      icon: <History className="h-4 w-4" />,
      isActive: active === "history",
    },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#dce7e3] bg-white/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-[#172b26] transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2a7b6f] text-white shadow-sm">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight sm:text-base">
              身心健康自评中心
            </div>
            <div className="hidden text-[11px] text-[#5c746e] sm:block">
              心理 · 中医体质 · 压力快测
            </div>
          </div>
        </Link>

        <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                item.isActive
                  ? "bg-[#e6f4f1] text-[#2a7b6f]"
                  : "text-[#4a635d] hover:bg-[#eef5f2]"
              }`}
            >
              {item.icon}
              <span className="hidden md:inline">{item.label}</span>
              <span className="md:hidden">{item.shortLabel}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
