"use client";

import { useEffect, useRef, useState } from "react";
import { SquareIconButton } from "@/components/ui/square-icon-button";
import { FundraisingGauge } from "./fundraising-gauge";

type FloatingFundraisingProps = {
  percent: number;
  goal: number;
  href: string;
};

export function FloatingFundraising(props: FloatingFundraisingProps) {
  const [ready, setReady] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [animatedPercent, setAnimatedPercent] = useState<number | null>(0);
  const started = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimatedPercent(null);
      return;
    }

    const duration = 1400;
    let frame = 0;
    let start: number | undefined;
    const animate = (time: number) => {
      start ??= time;
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedPercent(progress === 1 ? null : Math.round(props.percent * eased));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [ready, props.percent]);

  const visible = ready;

  return (
    <aside
      aria-label="Fundraising"
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed bottom-[18px] right-[18px] z-40 transition-opacity duration-500 sm:bottom-[30px] sm:right-[30px] motion-reduce:transition-none ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div
        className={`relative overflow-hidden rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-[width,background-color,border-radius] duration-300 ease-in-out motion-reduce:transition-none ${collapsed ? "w-[min(11.7rem,calc(100vw-36px))] rounded-2xl bg-black/80" : "w-[min(15rem,calc(100vw-36px))] bg-black/80 sm:w-[19.36rem]"}`}
      >
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}
          aria-hidden={collapsed}
          inert={collapsed}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="p-3 pb-[26px] sm:p-5 sm:pb-[36px]">
              <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                <p className="text-[11px]/[1.45] font-bold text-white/70 sm:text-[12px]">
                  Help put CCR on track by supporting our first race car.
                </p>
                <SquareIconButton label="Collapse fundraising card" icon="close" onClick={() => setCollapsed(true)} />
              </div>
              <div className="px-2 sm:px-3">
                <FundraisingGauge {...props} percent={animatedPercent ?? props.percent} />
              </div>
            </div>
          </div>
        </div>
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${collapsed ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
          aria-hidden={!collapsed}
          inert={!collapsed}
        >
          <div className="min-h-0 overflow-hidden">
            <button
              type="button"
              aria-expanded="false"
              onClick={() => setCollapsed(false)}
              className="font-display w-full cursor-pointer rounded-2xl border-2 border-transparent px-[26px] py-[14px] text-[23px] uppercase tracking-[0.02em] text-white transition-all duration-300 hover:border-white/80 hover:bg-white/5 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
            >
              Support us!
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
