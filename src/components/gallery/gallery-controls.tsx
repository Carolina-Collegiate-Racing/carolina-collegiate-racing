import { SquareIconButton } from "@/components/ui/square-icon-button";

export function wrapIndex(index: number, count: number) {
  return (index + count) % count;
}

export function GalleryNavigation({ label, itemLabel, index, count, onMove }: {
  label: string;
  itemLabel: "preview" | "photo";
  index: number;
  count: number;
  onMove: (direction: number) => void;
}) {
  return (
    <div className="flex items-center gap-0.5" role="group" aria-label={label}>
      <SquareIconButton label={`Previous ${itemLabel}`} icon="previous" onClick={() => onMove(-1)} />
      <span aria-live="polite" aria-atomic="true" className="px-1 text-sm tabular-nums text-white/75">
        <span className="sr-only">Photo </span>
        {index + 1}
        <span aria-hidden="true"> / </span>
        <span className="sr-only"> of </span>
        {count}
      </span>
      <SquareIconButton label={`Next ${itemLabel}`} icon="next" onClick={() => onMove(1)} />
    </div>
  );
}
