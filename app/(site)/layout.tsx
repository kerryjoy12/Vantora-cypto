import Script from "next/script";
import { Suspense } from "react";
import { PriceTicker, TickerFallback } from "@/components/site/PriceTicker";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSiteSettings } from "@/lib/data/settings";

// Public pages read posts and prices on every request so newsroom edits and
// scheduled posts appear without a rebuild.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { ga_measurement_id: gaId } = await getSiteSettings();
  return (
    <div className="site">
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
          </Script>
        </>
      ) : null}
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <Suspense fallback={<TickerFallback />}>
        <PriceTicker />
      </Suspense>
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
