import { SiteHeader } from "@/components/SiteHeader";
import { HistoryView } from "@/components/HistoryView";

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="history" />
      <HistoryView />
    </div>
  );
}
