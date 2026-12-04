import { FloatingFundraising } from "@/components/home/floating-fundraising";
import { fundraisingLink } from "@/content/site";
import { getFundraisingProgress } from "@/lib/cms/data";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ScrollReveal } from "@/components/layout/scroll-reveal";
import { Suspense } from "react";
import { connection } from "next/server";

async function FundraisingCard() {
  await connection();
  const fundraising = await getFundraisingProgress();
  return fundraising ? <FloatingFundraising {...fundraising} href={fundraisingLink} /> : null;
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-3 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-[0.14em] focus:text-black"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <ScrollReveal>
            <Suspense fallback={<main id="main-content" className="shell py-20" aria-busy="true">Loading team content…</main>}>
              {children}
            </Suspense>
          </ScrollReveal>
        </div>
        <SiteFooter />
        <Suspense fallback={null}>
          <FundraisingCard />
        </Suspense>
  </>;
}
