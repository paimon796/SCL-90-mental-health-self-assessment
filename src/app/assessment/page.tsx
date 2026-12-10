import { getScl90Scale } from "@/lib/scale-loader";
import { SiteHeader } from "@/components/SiteHeader";
import { AssessmentQuiz } from "@/components/AssessmentQuiz";

export default function AssessmentPage() {
  const scale = getScl90Scale();
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="assessment" />
      <AssessmentQuiz scale={scale} />
    </div>
  );
}
