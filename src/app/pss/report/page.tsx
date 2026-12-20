"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { PssReportView } from "@/components/PssReportView";
import {
  getLocalPssReportById,
  getLocalPssReports,
  type StoredPssReport,
} from "@/lib/hub-reports";

function PssReportContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [report, setReport] = useState<StoredPssReport | null | undefined>(
    undefined
  );

  useEffect(() => {
    if (id) {
      setReport(getLocalPssReportById(id));
    } else {
      const all = getLocalPssReports();
      setReport(all[0] ?? null);
    }
  }, [id]);

  if (report === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#5c746e]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#4a6799]" />
        正在加载压力快测报告...
      </div>
    );
  }

  if (!report) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#dce7e3] bg-white p-8">
          <h1 className="text-xl font-bold text-[#172b26]">
            未找到对应的压力快测报告
          </h1>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/pss/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4a6799] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a5482]"
            >
              立即开始 2 分钟快测
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <PssReportView report={report} />;
}

export default function PssReportPage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="pss" />
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#5c746e]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#4a6799]" />
            正在加载...
          </div>
        }
      >
        <PssReportContent />
      </Suspense>
    </div>
  );
}
