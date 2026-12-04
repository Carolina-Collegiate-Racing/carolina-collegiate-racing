"use client";

import { useEffect, useId, useRef, useState } from "react";

type FundraisingGaugeProps = {
  percent: number;
  goal: number;
  href: string;
};

export function FundraisingGauge({ percent, goal, href }: FundraisingGaugeProps) {
  const gradientId = useId();
  const count = 20;
  const span = 165;
  const radius = 222;
  const height = 22;
  const step = span / (count - 1);
  const half = step * 0.36 * Math.PI / 180;
  const skew = Math.atan(Math.tan(40 * Math.PI / 180) * height / (2 * radius));
  const outer = radius + height / 2;
  const inner = radius - height / 2;
  const point = (r: number, t: number) => `${(315 + r * Math.cos(t)).toFixed(3)} ${(288 + r * Math.sin(t)).toFixed(3)}`;
  const lit = Math.max(0, Math.min(count, Math.round((percent / 100) * count)));
  const numberRef = useRef<SVGTextElement>(null);
  const [digitWidth, setDigitWidth] = useState(184);
  useEffect(() => {
    let active = true;
    const measure = () => {
      if (active && numberRef.current) {
        setDigitWidth(numberRef.current.getComputedTextLength());
      }
    };
    measure();
    document.fonts.ready.then(measure);
    return () => { active = false; };
  }, [percent]);
  const percentX = 168 + digitWidth + 13;
  const goalX = percentX + 174;
  const goalLabel = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(goal);

  return (
    <a
      href={href}
      aria-label={`Fund our first Miata: ${percent}% of ${goalLabel} goal`}
      className="group/gauge block w-full max-w-[24rem] cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <svg viewBox="60 48 510 405" className="pointer-events-none block h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={`${gradientId}-display`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="150" y2="388">
            <stop offset="0%" stopColor="var(--ccr-garnet)" />
            <stop
              offset="100%"
              className="[stop-color:var(--ccr-red)] transition-[stop-color] duration-300 group-hover/gauge:[stop-color:var(--ccr-redhighlight)] group-focus-visible/gauge:[stop-color:var(--ccr-redhighlight)] motion-reduce:transition-none"
            />
          </linearGradient>
          <linearGradient id={`${gradientId}-band`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="174" y2="440">
            <stop offset="0%" stopColor="var(--ccr-garnet)" />
            <stop offset="100%" stopColor="var(--ccr-red)" />
          </linearGradient>
        </defs>
        <g className="origin-[308px_297px] transition-transform duration-300 motion-safe:group-hover/gauge:scale-[1.015] motion-safe:group-focus-visible/gauge:scale-[1.015]">
          <g transform="translate(-7 9)">
            {Array.from({ length: count }, (_, i) => {
              const angle = (142 + step * i) * Math.PI / 180;
              const outerStart = angle - half + skew;
              const outerEnd = angle + half + skew;
              const innerStart = angle - half - skew;
              const innerEnd = angle + half - skew;
              const path = `M ${point(outer, outerStart)} A ${outer} ${outer} 0 0 1 ${point(outer, outerEnd)} L ${point(inner, innerEnd)} A ${inner} ${inner} 0 0 0 ${point(inner, innerStart)} Z`;
              return <path key={i} d={path} fill={i < lit ? `url(#${gradientId}-band)` : "#ffffff"} />;
            })}
          </g>
        </g>
        <g
          fill={`url(#${gradientId}-display)`}
          className="font-display font-normal tracking-[0.005em] transition-[filter] duration-300 group-hover/gauge:drop-shadow-[0_0_20px_rgba(255,55,71,0.25)] group-focus-visible/gauge:drop-shadow-[0_0_20px_rgba(255,55,71,0.25)] motion-reduce:transition-none"
        >
          <text ref={numberRef} x="168" y="388" fontSize="260">{percent}</text>
          <text x={percentX} y="335" textLength="174" lengthAdjust="spacingAndGlyphs" fontSize="190">%</text>
        </g>
        <text x={goalX} y="384" textAnchor="end" textLength="174" lengthAdjust="spacingAndGlyphs" fill="#fff" style={{ fontFamily: "var(--font-gilroy)", fontSize: 42, fontWeight: 700, letterSpacing: -1 }}>of {goalLabel}</text>
        <g className="fill-white/40 font-sans text-[24px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 group-hover/gauge:fill-white group-focus-visible/gauge:fill-white motion-reduce:transition-none">
          <text x="188" y="438">
            Fund our first Miata
            <tspan
              dx="12"
              className="transition-transform duration-300 motion-safe:group-hover/gauge:translate-x-[7px] motion-safe:group-focus-visible/gauge:translate-x-[7px]"
            >→</tspan>
          </text>
        </g>
      </svg>
    </a>
  );
}
