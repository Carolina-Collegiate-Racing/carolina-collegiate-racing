"use client";

import Image from "next/image";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { GalleryAlbum } from "@/lib/cms/models";
import { AlbumViewer } from "./album-viewer";
import { GalleryNavigation, wrapIndex } from "./gallery-controls";

function AlbumCard({
  album,
  onOpen,
}: {
  album: GalleryAlbum;
  onOpen: (index: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const count = album.photos.length;
  const photo = album.photos[index];

  const move = (direction: number) => {
    setIndex((current) => wrapIndex(current + direction, count));
  };

  return (
    <article
      aria-labelledby={`album-${album.id}`}
      className="group relative isolate min-w-0 overflow-hidden rounded-[var(--radius-md)] border-2 border-white/15 bg-graphite shadow-[0_12px_30px_rgba(0,0,0,0.14)] transition-[border-color,box-shadow] duration-300 hover:border-red hover:shadow-[0_12px_30px_rgba(0,0,0,0.2)] motion-reduce:transition-none"
    >
      {photo ? (
        <button
          type="button"
          aria-label={`Open ${album.title}, photo ${index + 1} of ${count}`}
          aria-haspopup="dialog"
          className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          onClick={() => onOpen(index)}
        />
      ) : null}
      <div className="relative isolate aspect-[16/10] overflow-hidden bg-ink">
        {photo ? (
          <>
            <Image
              key={photo.id}
              src={photo.src}
              alt=""
              fill
              sizes="(min-width: 90rem) 40rem, (min-width: 48rem) 46vw, 91vw"
              draggable={false}
              className="pointer-events-none select-none object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
            />
            <span className="absolute right-3 top-3 rounded-sm bg-black/75 px-3 py-2 text-xs font-semibold text-white">
              View album
            </span>
            {photo.placeholder ? (
              <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-black/75 px-3 py-2 text-xs font-medium text-white">
                Illustrative photo
              </span>
            ) : null}
          </>
        ) : (
          <p className="grid h-full place-items-center text-sm text-white/65">Photos coming soon.</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-white/10 px-4 py-5 sm:px-5 sm:py-6">
        <div className="min-w-0 flex-1 basis-36 border-l-2 border-red pl-3">
          <h2 id={`album-${album.id}`} className="heading-support text-[clamp(1.25rem,2.3vw,1.8rem)] text-white">
            {album.title}
          </h2>
          <p className="mt-1 truncate text-sm text-white/70" title={album.description}>{album.description}</p>
        </div>
        {count > 1 ? (
          <div className="pointer-events-none relative z-20 [&_button]:pointer-events-auto">
            <GalleryNavigation label="Album preview navigation" itemLabel="preview" index={index} count={count} onMove={move} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function AlbumGallery({ albums }: { albums: readonly GalleryAlbum[] }) {
  const [viewer, setViewer] = useState<{ album: GalleryAlbum; index: number } | null>(null);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {albums.map((album) => (
          <AlbumCard
            key={album.id}
            album={album}
            onOpen={(index) => setViewer({ album, index })}
          />
        ))}
      </div>
      {viewer ? createPortal(
        <AlbumViewer album={viewer.album} initialIndex={viewer.index} onClose={() => setViewer(null)} />,
        document.body,
      ) : null}
    </>
  );
}
