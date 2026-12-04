"use client";

import { useCallback, useEffect, useState, type AnimationEvent } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export function useModalDismiss(onClose: () => void) {
  const [closing, setClosing] = useState(false);

  const dismiss = useCallback(() => {
    if (window.matchMedia(reducedMotionQuery).matches) {
      onClose();
    } else {
      setClosing(true);
    }
  }, [onClose]);

  useEffect(() => {
    if (!closing) return;
    const preference = window.matchMedia(reducedMotionQuery);
    if (preference.matches) {
      onClose();
      return;
    }
    function finishWithoutMotion(event: MediaQueryListEvent) {
      if (event.matches) onClose();
    }
    preference.addEventListener("change", finishWithoutMotion);
    return () => preference.removeEventListener("change", finishWithoutMotion);
  }, [closing, onClose]);

  function finishDismiss(event: AnimationEvent<HTMLElement>) {
    if (event.target === event.currentTarget && event.animationName === "modal-fade-out") onClose();
  }

  return { phase: closing ? "closing" : "open", dismiss, finishDismiss } as const;
}
