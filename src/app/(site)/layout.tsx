import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { brandVars } from "@/components/layout/brand";
import { AnnouncementTicker } from "@/components/layout/AnnouncementTicker";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div style={brandVars} className="flex min-h-screen flex-col">
      {/* <SiteHeader /> */}     
      <AnnouncementTicker />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
