import type { ComponentPropsWithRef } from "react";

const icons = {
  previous: <path d="m14 6-6 6 6 6" />,
  next: <path d="m10 6 6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

type SquareIconButtonProps = Pick<ComponentPropsWithRef<"button">, "ref" | "onClick"> & {
  label: string;
  icon: keyof typeof icons;
};

export function SquareIconButton({ ref, label, icon, onClick }: SquareIconButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-grid size-8 shrink-0 place-items-center rounded-sm text-white hover:bg-white/10 focus-visible:outline-white"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {icons[icon]}
      </svg>
    </button>
  );
}
