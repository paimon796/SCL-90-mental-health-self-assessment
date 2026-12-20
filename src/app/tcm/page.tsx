import { getTcmScale } from "@/lib/tcm-loader";
import { SiteHeader } from "@/components/SiteHeader";
import { TcmLandingView } from "@/components/TcmLandingView";

export default function TcmHomePage() {
  const scale = getTcmScale();
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="tcm" />
      <TcmLandingView constitutions={scale.constitutions} />
    </div>
  );
}
