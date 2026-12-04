import type { Metadata } from "next";
import { CtaSection } from "@/components/layout/cta-section";
import { PageIntro } from "@/components/layout/page-intro";
import { PageSection } from "@/components/layout/page-section";
import { SectionScrollspy } from "@/components/layout/section-scrollspy";
import { ArrowLink } from "@/components/ui/arrow-link";
import { PhotoFigure } from "@/components/ui/photo-figure";
import { galleryPage } from "@/content/pages";
import { teamPhotos } from "@/content/photos";
import { contact, gallerySectionLinks, mailto } from "@/content/site";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos from Carolina Collegiate Racing team meetings and campus outreach.",
};

export default function GalleryPage() {
  return (
    <main id="main-content">
      <SectionScrollspy items={gallerySectionLinks} />
      <PageIntro
        index={galleryPage.index}
        label={galleryPage.label}
        title={galleryPage.title}
        intro={galleryPage.intro}
        tone="garnet"
        actions={
          <ArrowLink href={contact.instagramUrl} variant="outline">
            Follow on Instagram
          </ArrowLink>
        }
      />

      <PageSection
        id="gallery"
        tone="smoke"
        title={galleryPage.photoHeading}
      >
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:gap-y-10">
          {Object.values(teamPhotos).map((photo) => (
            <PhotoFigure
              key={photo.src}
              photo={photo}
              sizes="(min-width: 90rem) 40rem, (min-width: 40rem) 46vw, 91vw"
            />
          ))}
        </div>
      </PageSection>

      <CtaSection
        id="follow-cta"
        tone="garnet"
        label="Instagram"
        heading="Connect with CCR."
        body="Find Carolina Collegiate Racing on Instagram."
      >
        <ArrowLink
          href={contact.instagramUrl}
          variant="inverse"
        >
          Follow on Instagram
        </ArrowLink>
        <ArrowLink href={mailto(contact.generalSubject)} variant="outline">
          Email CCR
        </ArrowLink>
      </CtaSection>
    </main>
  );
}
