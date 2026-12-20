"use client";

import { useState, type RefObject } from "react";
import { Download, Loader2, Printer } from "lucide-react";
import { exportElementToPdf } from "@/lib/export-pdf";

interface ReportExportActionsProps {
  targetRef: RefObject<HTMLElement | null>;
  filename: string;
}

export function ReportExportActions({
  targetRef,
  filename,
}: ReportExportActionsProps) {
  const [exporting, setExporting] = useState(false);

  const handleDownloadPdf = async () => {
    if (!targetRef.current || exporting) return;
    setExporting(true);
    try {
      await exportElementToPdf({
        element: targetRef.current,
        filename,
      });
    } catch (err) {
      console.error("导出 PDF 失败:", err);
      window.alert(
        "当前浏览器直接导出 PDF 受限，已为您打开系统打印窗口，您可在打印目标中选择「另存为 PDF」。"
      );
      window.print();
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleDownloadPdf()}
        disabled={exporting}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a7b6f]/40 bg-[#eef8f5] px-4 py-2 text-sm font-semibold text-[#1f5d54] transition-colors hover:bg-[#dff1ec] disabled:opacity-60"
      >
        {exporting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            正在生成 PDF...
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            保存 PDF
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2 text-sm font-medium text-[#2c453f] transition-colors hover:bg-[#f2f7f5]"
      >
        <Printer className="h-4 w-4" />
        打印
      </button>
    </>
  );
}
