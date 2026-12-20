import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="home" />
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-[#dce7e3] bg-white p-8 shadow-xs sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6f4f1] text-[#2a7b6f]">
            <Compass className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[#172b26]">
            找不到这个页面
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5c746e]">
            您访问的链接可能已失效或地址有误，可以返回首页重新选择心理自评、中医体质辨识或压力快测。
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#216359]"
            >
              <ArrowLeft className="h-4 w-4" />
              返回身心健康自评中心
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
