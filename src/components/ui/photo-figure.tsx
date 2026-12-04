import Image from "next/image";
import type { ContentImage } from "@/lib/cms/models";

export function PhotoFigure({ photo, sizes, className = "" }: { photo: ContentImage; sizes: string; className?: string }) {
  return (
    <figure className={`relative isolate overflow-hidden rounded-[var(--radius-md)] border border-white/10 bg-graphite ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        className="block h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_43%,transparent_22%,rgba(0,0,0,0.7)_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-[var(--radius-sm)] border border-white/25" />
    </figure>
  );
}
