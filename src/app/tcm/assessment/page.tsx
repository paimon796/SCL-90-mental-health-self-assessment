import { getTcmScale } from "@/lib/tcm-loader";
import { SiteHeader } from "@/components/SiteHeader";
import { TcmQuiz } from "@/components/TcmQuiz";

export default function TcmAssessmentPage() {
  const scale = getTcmScale();
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="tcm" />
      <TcmQuiz scale={scale} />
    </div>
  );
}
