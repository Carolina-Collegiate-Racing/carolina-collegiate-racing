import Image from "next/image";
import type { TeamPhoto } from "@/content/photos";

type PhotoFigureProps = {
  photo: TeamPhoto;
  sizes: string;
  captionClassName?: string;
};

export function PhotoFigure({
  photo,
  sizes,
  captionClassName = "text-black/70",
}: PhotoFigureProps) {
  return (
    <figure>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        className="block h-auto w-full rounded-[var(--radius-md)] bg-graphite"
      />
      <figcaption className={`mt-3 text-sm font-medium ${captionClassName}`}>
        {photo.caption}
      </figcaption>
    </figure>
  );
}
