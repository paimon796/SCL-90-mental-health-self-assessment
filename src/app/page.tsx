import { SiteHeader } from "@/components/SiteHeader";
import { HubHomeView } from "@/components/HubHomeView";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <SiteHeader active="home" />
      <HubHomeView />
    </div>
  );
}
