import { dataStore } from "@/lib/data";
import { TopAnnouncementBar } from "@/components/layout/TopAnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileStickyBar } from "@/components/layout/MobileStickyBar";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { LocalBusinessJsonLd } from "@/components/seo/LocalBusinessJsonLd";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await dataStore.getPublicSnapshot();

  return (
    <>
      <LocalBusinessJsonLd settings={settings} />
      <TopAnnouncementBar text={settings.announcementText} />
      <SiteHeader phone={settings.phone} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <MobileStickyBar phone={settings.phone} whatsapp={settings.whatsapp} />
      <WhatsAppFloat whatsapp={settings.whatsapp} />
    </>
  );
}
