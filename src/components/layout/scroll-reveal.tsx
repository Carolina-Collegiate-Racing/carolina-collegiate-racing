"use client";

import { useEffect, type ReactNode } from "react";

const regionSelector = "[data-reveal-region]";
const explicitTarget = "[data-reveal]";
const pageTargets = [
  "h1:not(#hero-title)",
  "h2",
  "h3",
  "p",
  "figure",
  "article",
  "li",
  "dl",
  "a[href]",
  "button",
  "blockquote",
  "form",
  "table",
  ".scroll-reveal-target",
  explicitTarget,
].join(", ");

const rowTolerance = 12;
const rowDelay = 65;
const maxStagger = 325;

type RevealTarget = { element: HTMLElement; top: number };

function getCascadeRows(targets: RevealTarget[]) {
  const rows: RevealTarget[][] = [];
  for (const target of targets.sort((first, second) => first.top - second.top)) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && target.top - lastRow[0].top <= rowTolerance) {
      lastRow.push(target);
    } else {
      rows.push([target]);
    }
  }
  return rows;
}

export function ScrollReveal({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pending = new Map<HTMLElement, HTMLElement>();
    const revealed = new WeakSet<HTMLElement>();
    const active = new Map<HTMLElement, Animation>();
    let frame = 0;
    let needsScan = true;

    function scan() {
      for (const element of pending.keys()) {
        if (!element.isConnected) pending.delete(element);
      }

      document.querySelectorAll<HTMLElement>(`main, ${regionSelector}`).forEach((region) => {
        const isPage = region.matches("main");
        const selector = isPage ? pageTargets : explicitTarget;
        region.querySelectorAll<HTMLElement>(selector).forEach((element) => {
          if (revealed.has(element) || element.closest("[aria-hidden='true']")) return;
          if (isPage && element.closest(`nav, aside, ${regionSelector}`)) return;
          if (!isPage && element.closest(regionSelector) !== region) return;

          const ancestor = element.parentElement?.closest(selector);
          if (ancestor && ancestor !== region && region.contains(ancestor)) return;
          pending.set(element, region);
        });
      });
    }

    function revealVisible() {
      frame = 0;
      if (reducedMotion.matches) return;
      if (needsScan) {
        scan();
        needsScan = false;
      }

      const batches = new Map<HTMLElement, RevealTarget[]>();
      const clips = new Map<HTMLElement, { top: number; bottom: number }>();

      for (const [element, region] of pending) {
        const bounds = element.getBoundingClientRect();
        let clip = clips.get(region);
        if (!clip) {
          const isPage = region.matches("main");
          const regionBounds = region.getBoundingClientRect();
          clip = {
            top: isPage ? 0 : Math.max(0, regionBounds.top),
            bottom: isPage ? window.innerHeight : Math.min(window.innerHeight, regionBounds.bottom),
          };
          clips.set(region, clip);
        }
        if (!bounds.height || bounds.bottom <= clip.top || bounds.top >= clip.bottom) continue;

        const batch = batches.get(region) ?? [];
        batch.push({ element, top: bounds.top });
        batches.set(region, batch);
        pending.delete(element);
        revealed.add(element);
      }

      // Let the dialog shell begin appearing before its content.
      for (const [region, batch] of batches) {
        const rows = getCascadeRows(batch);
        const step = Math.min(rowDelay, maxStagger / Math.max(1, rows.length - 1));
        const lead = region.matches(regionSelector) ? 60 : 0;

        rows.forEach((row, index) => {
          for (const { element } of row) {
            const animation = element.animate(
              [
                { opacity: 0, translate: "0 12px" },
                { opacity: 1, translate: "0 0" },
              ],
              {
                delay: lead + index * step,
                duration: 460,
                easing: "cubic-bezier(0.2, 0.65, 0.3, 1)",
                fill: "both",
              },
            );
            active.set(element, animation);
            animation.onfinish = () => {
              active.delete(element);
              animation.cancel();
            };
          }
        });
      }
    }

    function queueReveal() {
      if (!frame && !reducedMotion.matches) frame = window.requestAnimationFrame(revealVisible);
    }

    function cancelReveals() {
      for (const animation of active.values()) animation.cancel();
      active.clear();
    }

    function handleMotionChange() {
      if (reducedMotion.matches) cancelReveals();
      needsScan = true;
      queueReveal();
    }

    function revealFocusedElement(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      for (const [element, animation] of active) {
        if (!element.contains(event.target)) continue;
        animation.cancel();
        active.delete(element);
      }
    }

    queueReveal();
    document.addEventListener("scroll", queueReveal, { capture: true, passive: true });
    document.addEventListener("focusin", revealFocusedElement);
    window.addEventListener("resize", queueReveal);
    reducedMotion.addEventListener("change", handleMotionChange);

    const mutationObserver = new MutationObserver(() => {
      needsScan = true;
      queueReveal();
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });

    return () => {
      window.cancelAnimationFrame(frame);
      cancelReveals();
      document.removeEventListener("scroll", queueReveal, true);
      document.removeEventListener("focusin", revealFocusedElement);
      window.removeEventListener("resize", queueReveal);
      reducedMotion.removeEventListener("change", handleMotionChange);
      mutationObserver.disconnect();
    };
  }, []);

  return children;
}
