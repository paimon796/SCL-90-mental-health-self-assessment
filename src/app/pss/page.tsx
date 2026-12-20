import { SiteHeader } from "@/components/SiteHeader";
import { PssQuiz } from "@/components/PssQuiz";

export default function PssPage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="pss" />
      <PssQuiz />
    </div>
  );
}
