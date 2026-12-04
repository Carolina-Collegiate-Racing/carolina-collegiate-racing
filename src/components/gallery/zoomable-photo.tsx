"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { GalleryPhoto } from "@/lib/cms/models";

type Point = { x: number; y: number };
type View = Point & { zoom: number };
type StageSize = { width: number; height: number };

const initialView: View = { zoom: 1, x: 0, y: 0 };
const maxZoom = 4;

function clampPan(view: View, { width, height }: StageSize): View {
  const xLimit = width * (view.zoom - 1) / 2;
  const yLimit = height * (view.zoom - 1) / 2;
  return {
    zoom: view.zoom,
    x: Math.max(-xLimit, Math.min(xLimit, view.x)),
    y: Math.max(-yLimit, Math.min(yLimit, view.y)),
  };
}

function zoomAt(view: View, desiredZoom: number, size: StageSize, anchor: Point = { x: 0, y: 0 }) {
  const viewportScale = size.width && size.height
    ? Math.max(window.innerWidth / size.width, window.innerHeight / size.height)
    : 1;
  const zoom = Math.max(1, Math.min(Math.max(maxZoom, viewportScale), desiredZoom));
  if (zoom === view.zoom) return view;
  const ratio = zoom / view.zoom;
  return clampPan({
    zoom,
    x: anchor.x - (anchor.x - view.x) * ratio,
    y: anchor.y - (anchor.y - view.y) * ratio,
  }, size);
}

export function ZoomablePhoto({ photo, previousPhoto, pendingPhoto, onReady, onLoadError, onFadeEnd, dialog, onZoomChange }: {
  photo: GalleryPhoto;
  previousPhoto?: GalleryPhoto;
  pendingPhoto?: GalleryPhoto;
  onReady: () => void;
  onLoadError: () => void;
  onFadeEnd: () => void;
  dialog: HTMLDialogElement | null;
  onZoomChange: (zoomed: boolean) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; start: Point; view: View } | null>(null);
  const lastTap = useRef<{ time: number; x: number; y: number } | null>(null);
  const [photoId, setPhotoId] = useState(photo.id);
  const [view, setView] = useState(initialView);
  const [previousView, setPreviousView] = useState(initialView);
  const [dragging, setDragging] = useState(false);
  const zoomed = view.zoom > 1;

  if (photoId !== photo.id) {
    setPhotoId(photo.id);
    setPreviousView(view);
    setView(initialView);
    setDragging(false);
  }

  useEffect(() => {
    onZoomChange(zoomed);
    if (zoomed) stage.current?.focus({ preventScroll: true });
  }, [onZoomChange, zoomed]);

  useEffect(() => {
    const element = stage.current;
    if (!element || !dialog) return;

    const handleWheel = (event: WheelEvent) => {
      if (!event.deltaY || (!zoomed && !element.contains(event.target as Node))) return;
      event.preventDefault();
      if (drag.current) return;
      const bounds = element.getBoundingClientRect();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1;
      const factor = Math.exp(-event.deltaY * unit * 0.0025);
      const anchor = {
        x: event.clientX - bounds.left - bounds.width / 2,
        y: event.clientY - bounds.top - bounds.height / 2,
      };
      setView((current) => zoomAt(current, current.zoom * factor, bounds, anchor));
    };

    const observer = new ResizeObserver(([entry]) => {
      setView((current) => current.zoom === 1 ? current : clampPan(current, entry.contentRect));
    });
    observer.observe(element);
    dialog.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      observer.disconnect();
      dialog.removeEventListener("wheel", handleWheel);
    };
  }, [dialog, zoomed]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || (event.button !== 0 && event.button !== 1)) return;
    if (view.zoom > 1 || event.button === 1) event.preventDefault();
    if (view.zoom === 1) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      view,
    };
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    const bounds = stage.current?.getBoundingClientRect();
    if (!bounds || !active || active.pointerId !== event.pointerId || view.zoom === 1) return;
    setView(clampPan({
      zoom: active.view.zoom,
      x: active.view.x + event.clientX - active.start.x,
      y: active.view.y + event.clientY - active.start.y,
    }, bounds));
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const activeDrag = drag.current;
    stopDrag(event);
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    if (activeDrag && Math.hypot(event.clientX - activeDrag.start.x, event.clientY - activeDrag.start.y) > 10) {
      lastTap.current = null;
      return;
    }
    const { clientX, clientY, timeStamp } = event;
    const previous = lastTap.current;
    if (previous && timeStamp - previous.time < 320 && Math.hypot(clientX - previous.x, clientY - previous.y) < 30) {
      const bounds = stage.current?.getBoundingClientRect();
      if (!bounds) return;
      setView((current) => zoomAt(current, current.zoom > 1 ? 1 : 2, bounds, {
        x: clientX - bounds.left - bounds.width / 2,
        y: clientY - bounds.top - bounds.height / 2,
      }));
      lastTap.current = null;
    } else {
      lastTap.current = { time: timeStamp, x: clientX, y: clientY };
    }
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (["+", "=", "-", "0"].includes(event.key)) {
      event.preventDefault();
      const key = event.key;
      setView((current) => zoomAt(current, key === "0" ? 1 : current.zoom + (key === "-" ? -0.5 : 0.5), bounds));
      return;
    }
    if (view.zoom === 1) return;
    const direction = {
      ArrowLeft: { x: 48, y: 0 },
      ArrowRight: { x: -48, y: 0 },
      ArrowUp: { x: 0, y: 48 },
      ArrowDown: { x: 0, y: -48 },
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    setView((current) => clampPan({ ...current, x: current.x + direction.x, y: current.y + direction.y }, bounds));
  }

  const pointerHandlers = {
    onPointerDown: startDrag,
    onPointerMove: moveDrag,
    onPointerUp: handlePointerUp,
    onPointerCancel: stopDrag,
    onLostPointerCapture: stopDrag,
    onAuxClick: (event: React.MouseEvent) => { if (view.zoom > 1 || event.button === 1) event.preventDefault(); },
  };

  return (
    <>
      <div
        ref={stage}
        role="group"
        aria-label="Photo viewer. Scroll, double-tap, or use plus and minus to zoom. Drag or use arrow keys to pan."
        tabIndex={0}
        onKeyDown={handleKeys}
        {...pointerHandlers}
        className={`absolute inset-0 touch-none select-none focus-visible:-outline-offset-4 focus-visible:outline-white ${view.zoom === 1 ? "cursor-zoom-in" : dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {[previousPhoto, photo, pendingPhoto].map((image) => {
          if (!image) return null;
          const isCurrent = image.id === photo.id;
          const isPending = image.id === pendingPhoto?.id;
          const layerView = isCurrent ? view : isPending ? initialView : previousView;
          return (
            <div
              key={image.id}
              aria-hidden={isCurrent ? undefined : true}
              data-photo-layer={isCurrent ? "current" : isPending ? "pending" : "previous"}
              className="gallery-photo-layer pointer-events-none absolute inset-0 rounded-[var(--radius-md)] bg-graphite"
              data-crossfade={isCurrent && previousPhoto ? "" : undefined}
              onAnimationEnd={isCurrent ? onFadeEnd : undefined}
            >
              <div
                className={`absolute inset-0 ${isCurrent && !dragging ? "motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out" : ""}`}
                style={{ transform: `translate(${layerView.x}px, ${layerView.y}px) scale(${layerView.zoom})` }}
              >
                <Image
                  src={image.src}
                  alt={isCurrent ? image.alt : ""}
                  fill
                  sizes="(min-width: 78rem) 76rem, calc(100vw - 2rem)"
                  loading="eager"
                  draggable={false}
                  onDragStart={(event) => event.preventDefault()}
                  onLoad={isPending ? onReady : undefined}
                  onError={isPending ? onLoadError : undefined}
                  className="rounded-[var(--radius-md)] object-cover"
                />
              </div>
            </div>
          );
        })}
      </div>
      {zoomed && dialog ? createPortal(
        <div
          aria-hidden="true"
          {...pointerHandlers}
          className={`fixed inset-0 z-20 touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        />,
        dialog,
      ) : null}
    </>
  );
}
