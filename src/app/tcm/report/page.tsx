"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { TcmReportView } from "@/components/TcmReportView";
import {
  getLocalTcmReportById,
  getLocalTcmReports,
  type StoredTcmReport,
} from "@/lib/hub-reports";

function TcmReportContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [report, setReport] = useState<StoredTcmReport | null | undefined>(
    undefined
  );

  useEffect(() => {
    if (id) {
      setReport(getLocalTcmReportById(id));
    } else {
      const all = getLocalTcmReports();
      setReport(all[0] ?? null);
    }
  }, [id]);

  if (report === undefined) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#5c746e]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#3b7245]" />
        正在加载您的中医体质辨识报告...
      </div>
    );
  }

  if (!report) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#dce7e3] bg-white p-8">
          <h1 className="text-xl font-bold text-[#172b26]">
            未找到对应的中医体质报告
          </h1>
          <p className="mt-2 text-sm text-[#5c746e]">
            本应用所有数据仅保存在您当前浏览器的本地存储中。您可以重新完成一次 60 题辨识，或查看历史报告。
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/history/"
              className="rounded-xl border border-[#d0e0da] bg-white px-4 py-2 text-sm font-medium text-[#2d453f] hover:bg-[#f2f7f5]"
            >
              历史报告
            </Link>
            <Link
              href="/tcm/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3b7245] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2f5d38]"
            >
              开始体质辨识
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <TcmReportView report={report} />;
}

export default function TcmReportPage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="tcm" />
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#5c746e]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#3b7245]" />
            正在加载报告...
          </div>
        }
      >
        <TcmReportContent />
      </Suspense>
    </div>
  );
}
