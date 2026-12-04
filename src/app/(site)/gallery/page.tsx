import type { Metadata } from "next";
import { connection } from "next/server";
import { AlbumGallery } from "@/components/gallery/album-gallery";
import { PageSection } from "@/components/layout/page-section";
import { SectionScrollspy } from "@/components/layout/section-scrollspy";
import { getGalleryAlbums } from "@/lib/cms/data";
import { galleryPage } from "@/content/pages";
import { gallerySectionLinks } from "@/content/site";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse Carolina Collegiate Racing photo albums by activity.",
};

export default async function GalleryPage() {
  await connection();
  const albums = await getGalleryAlbums();
  return (
    <main id="main-content">
      <SectionScrollspy items={gallerySectionLinks} />
      <div id="top">
        <PageSection id="gallery" tone="black" label={galleryPage.label} title={galleryPage.title} compact>
          {albums.length ? <AlbumGallery albums={albums} /> : <p className="text-white/70">Albums coming soon.</p>}
        </PageSection>
      </div>
    </main>
  );
}
