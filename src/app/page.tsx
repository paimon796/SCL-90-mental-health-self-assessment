import { getScl90Scale } from "@/lib/scale-loader";
import { SiteHeader } from "@/components/SiteHeader";
import { LandingView } from "@/components/LandingView";

export default function HomePage() {
  const scale = getScl90Scale();
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="home" />
      <LandingView factors={scale.factors} />
    </div>
  );
}
