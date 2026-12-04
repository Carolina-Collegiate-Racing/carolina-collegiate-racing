"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { SquareIconButton } from "@/components/ui/square-icon-button";
import { useModalDismiss } from "@/components/ui/use-modal-dismiss";
import type { GalleryAlbum } from "@/lib/cms/models";
import { GalleryNavigation, wrapIndex } from "./gallery-controls";
import { ZoomablePhoto } from "./zoomable-photo";
import "./album-viewer.css";

const thumbnailLimit = 9;

export function AlbumViewer({ album, initialIndex, onClose }: {
  album: GalleryAlbum;
  initialIndex: number;
  onClose: () => void;
}) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{ index: number; requested: number; previous: number | null }>({
    index: initialIndex, requested: initialIndex, previous: null,
  });
  const { index, requested, previous } = selection;
  const { phase, dismiss, finishDismiss } = useModalDismiss(onClose);
  const count = album.photos.length;
  const photo = album.photos[index];
  const thumbnailStart = Math.max(0, Math.min(index - Math.floor(thumbnailLimit / 2), count - thumbnailLimit));
  const thumbnails = album.photos.slice(thumbnailStart, thumbnailStart + thumbnailLimit);

  useEffect(() => {
    if (!dialog) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [dialog]);

  useEffect(() => {
    const strip = previewRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!strip || !active) return;
    if (active.offsetLeft < strip.scrollLeft) strip.scrollLeft = active.offsetLeft;
    const last = active.offsetLeft + active.offsetWidth;
    if (last > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = last - strip.clientWidth;
  }, [index]);

  function requestPhoto(request: (current: number) => number) {
    setSelection((current) => {
      const next = request(current.requested);
      if (next === current.previous) return { index: next, requested: next, previous: current.index };
      return { ...current, requested: next };
    });
  }

  function navigate(direction: number) {
    requestPhoto((current) => wrapIndex(current + direction, count));
  }

  function finishLoading(loaded: number) {
    setSelection((current) => current.requested === loaded && current.index !== loaded
      ? { index: loaded, requested: loaded, previous: current.index }
      : current);
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented || count < 2) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      navigate(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  return (
    <dialog
      ref={setDialog}
      data-reveal-region
      data-modal-phase={phase}
      data-gallery-zoomed={zoomed ? "" : undefined}
      onAnimationEnd={finishDismiss}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget || (event.target instanceof HTMLElement && event.target.hasAttribute("data-gallery-backdrop"))) {
          dismiss();
        }
      }}
      aria-labelledby="album-viewer-title"
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onKeyDown={handleKeys}
      style={{ "--photo-ratio": photo.width / photo.height } as CSSProperties}
      className="gallery-album-dialog modal-surface fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-white"
    >
      <div data-gallery-backdrop className="flex min-h-0 px-4 pt-4 pb-3 sm:pt-7 sm:pb-5">
        <div className="gallery-album-frame m-auto grid shrink-0 grid-cols-[minmax(0,1fr)] gap-2.5 sm:gap-3">
          <header data-reveal data-gallery-chrome inert={zoomed} className="flex min-w-0 items-center justify-between gap-2">
            <h2 id="album-viewer-title" className="gallery-album-title heading-support border-l-2 border-red pl-2">
              {album.title}
            </h2>
            <SquareIconButton ref={closeRef} label="Close album" icon="close" onClick={dismiss} />
          </header>

          <div data-reveal className="gallery-album-photo relative w-full rounded-[var(--radius-md)] bg-graphite">
            <ZoomablePhoto
              photo={photo}
              dialog={dialog}
              onZoomChange={setZoomed}
              previousPhoto={previous === null ? undefined : album.photos[previous]}
              pendingPhoto={requested === index ? undefined : album.photos[requested]}
              onReady={() => finishLoading(requested)}
              onLoadError={() => setSelection((current) => current.requested === requested
                ? { ...current, requested: current.index } : current)}
              onFadeEnd={() => setSelection((current) => current.index === index && current.previous !== null
                ? { ...current, previous: null } : current)}
            />
          </div>

          <div data-reveal data-gallery-chrome inert={zoomed} className="min-w-0 text-center text-xs text-white/85 sm:text-sm">
            <p>{photo.caption}</p>
            {photo.credit ? (
              <p className="mt-1 text-white/65">
                {photo.placeholder ? "Illustrative photo · " : null}
                <a href={photo.credit.source} className="underline underline-offset-2">{photo.credit.name}</a>
                {photo.credit.license ? (
                  <> · <a href={photo.credit.license.url} className="underline underline-offset-2">{photo.credit.license.name}</a> · Resized</>
                ) : null}
              </p>
            ) : photo.placeholder ? <p className="mt-1 text-white/65">Illustrative photo</p> : null}
          </div>
        </div>
      </div>

      {count > 1 ? (
        <div data-gallery-chrome inert={zoomed} className="mx-auto grid w-full max-w-[52rem] gap-2 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div ref={previewRef} data-reveal role="group" aria-label="Photo previews" className="relative min-w-0 overflow-x-auto p-1">
            <div className="mx-auto flex w-max gap-2">
              {thumbnails.map((thumbnail, offset) => {
                const photoIndex = thumbnailStart + offset;
                return (
                  <button
                    key={thumbnail.id}
                    type="button"
                    aria-label={`View photo ${photoIndex + 1}: ${thumbnail.caption}`}
                    aria-current={photoIndex === index ? "true" : undefined}
                    onClick={() => requestPhoto(() => photoIndex)}
                    className={`relative h-10 w-14 shrink-0 overflow-hidden rounded-sm focus-visible:outline-white sm:h-14 sm:w-[4.75rem] ${photoIndex === index ? "ring-2 ring-red" : "opacity-65 hover:opacity-100"}`}
                  >
                    <Image src={thumbnail.src} alt="" fill sizes="76px" draggable={false} className="pointer-events-none select-none object-cover" />
                  </button>
                );
              })}
            </div>
          </div>
          <div data-reveal className="-mt-1 flex justify-center">
            <GalleryNavigation label="Album navigation" itemLabel="photo" index={index} count={count} onMove={navigate} />
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
