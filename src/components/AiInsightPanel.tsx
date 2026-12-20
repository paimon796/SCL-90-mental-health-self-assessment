"use client";

import { useEffect, useState } from "react";
import { Sparkles, ShieldCheck } from "lucide-react";

interface AiInsightPanelProps {
  initialText: string;
  title?: string;
  subtitle?: string;
  badgeText?: string;
}

function renderFormattedMarkdown(text: string) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];

  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-[#172b26]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      blocks.push(<div key={idx} className="h-2" />);
      return;
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h4
          key={idx}
          className="mt-4 mb-1.5 flex items-center gap-2 text-sm font-bold text-[#1f5d54] first:mt-0"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#2a7b6f]" />
          {line.slice(4)}
        </h4>
      );
      return;
    }

    if (line.startsWith("> ")) {
      blocks.push(
        <blockquote
          key={idx}
          className="my-2.5 rounded-xl border-l-4 border-rose-400 bg-rose-50/80 px-4 py-3 text-sm leading-relaxed text-rose-950"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      return;
    }

    if (line.startsWith("- ")) {
      blocks.push(
        <div
          key={idx}
          className="flex items-start gap-2 py-0.5 text-sm leading-relaxed text-[#2d453f]"
        >
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6b9c93]" />
          <div>{renderInline(line.slice(2))}</div>
        </div>
      );
      return;
    }

    const numbered = line.match(/^(\d+)\.\s+(.*)$/);
    if (numbered) {
      blocks.push(
        <div
          key={idx}
          className="flex items-start gap-2.5 py-1 text-sm leading-relaxed text-[#2d453f]"
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4f1] text-xs font-bold text-[#2a7b6f]">
            {numbered[1]}
          </span>
          <div>{renderInline(numbered[2])}</div>
        </div>
      );
      return;
    }

    blocks.push(
      <p key={idx} className="text-sm leading-relaxed text-[#2d453f]">
        {renderInline(line)}
      </p>
    );
  });

  return blocks;
}

export function AiInsightPanel({
  initialText,
  title = "AI 温和建议解读",
  subtitle = "基于您的 10 维度得分结构生成的非诊断性自我关怀与调适参考",
  badgeText = "本地临床常模引擎 · 零上传隐私保护",
}: AiInsightPanelProps) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let index = 0;
    const step = 28;
    const timer = setInterval(() => {
      index = Math.min(initialText.length, index + step);
      setDisplayed(initialText.slice(0, index));
      if (index >= initialText.length) {
        clearInterval(timer);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [initialText]);

  return (
    <section className="print-break-avoid rounded-3xl border border-[#cfe3dc] bg-gradient-to-br from-white via-[#fbfefd] to-[#f1f9f6] p-6 shadow-xs sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2a7b6f] text-white">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#172b26]">{title}</h3>
            <p className="text-xs text-[#5c746e]">{subtitle}</p>
          </div>
        </div>

        <span className="no-print inline-flex items-center gap-1 rounded-full bg-[#e6f4f1] px-2.5 py-1 text-[11px] font-medium text-[#2a7b6f]">
          <ShieldCheck className="h-3.5 w-3.5" />
          {badgeText}
        </span>
      </div>

      <div className="space-y-1">{renderFormattedMarkdown(displayed)}</div>
    </section>
  );
}
