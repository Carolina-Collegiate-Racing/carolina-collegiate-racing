import type { Metadata } from "next";
import { AlbumGallery } from "@/components/gallery/album-gallery";
import { PageSection } from "@/components/layout/page-section";
import { SectionScrollspy } from "@/components/layout/section-scrollspy";
import { galleryAlbums } from "@/content/albums";
import { galleryPage } from "@/content/pages";
import { gallerySectionLinks } from "@/content/site";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse Carolina Collegiate Racing photo albums by activity.",
};

export default function GalleryPage() {
  return (
    <main id="main-content">
      <SectionScrollspy items={gallerySectionLinks} />
      <div id="top">
        <PageSection id="gallery" tone="black" label={galleryPage.label} title={galleryPage.title} compact>
          <AlbumGallery albums={galleryAlbums} />
        </PageSection>
      </div>
    </main>
  );
}
