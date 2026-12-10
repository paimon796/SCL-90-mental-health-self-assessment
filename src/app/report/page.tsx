"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { ReportView } from "@/components/ReportView";
import {
  getLocalReportById,
  getLocalReports,
  type StoredReport,
} from "@/lib/local-reports";

function ReportPageContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [report, setReport] = useState<StoredReport | null | undefined>(
    undefined
  );

  useEffect(() => {
    if (id) {
      setReport(getLocalReportById(id));
    } else {
      const all = getLocalReports();
      setReport(all[0] ?? null);
    }
  }, [id]);

  if (report === undefined) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#5c746e]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#2a7b6f]" />
        正在加载您的测评报告...
      </div>
    );
  }

  if (!report) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#dce7e3] bg-white p-8">
          <h1 className="text-xl font-bold text-[#172b26]">
            未找到对应的测评报告
          </h1>
          <p className="mt-2 text-sm text-[#5c746e]">
            该报告可能已被清除，或您正在另一台浏览器中打开此链接（本应用所有测评数据仅保存在您当前浏览器的本地存储中以保护隐私）。
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/history/"
              className="rounded-xl border border-[#d0e0da] bg-white px-4 py-2 text-sm font-medium text-[#2d453f] hover:bg-[#f2f7f5]"
            >
              查看历史记录
            </Link>
            <Link
              href="/assessment/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#216359]"
            >
              开始新测评
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <ReportView report={report} />;
}

export default function StaticReportPage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="report" />
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#5c746e]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#2a7b6f]" />
            正在加载报告...
          </div>
        }
      >
        <ReportPageContent />
      </Suspense>
    </div>
  );
}
