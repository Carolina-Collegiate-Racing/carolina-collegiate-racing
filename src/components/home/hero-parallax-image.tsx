"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type HeroParallaxImageProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
};

export function HeroParallaxImage({
  src,
  alt,
  sizes,
  className = "",
}: HeroParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    if (reducedMotion.matches) return;

    const image = container.querySelector("img");
    if (!image) return;

    let frame = 0;
    const updateParallax = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (!image.naturalWidth || !image.naturalHeight) return;

        const width = container.clientWidth;
        const height = container.clientHeight;
        const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const verticalOverflow = Math.max(0, image.naturalHeight * scale - height);
        const offset = Math.min(window.scrollY * 0.4, verticalOverflow / 2);
        image.style.objectPosition = `50% calc(50% + ${offset}px)`;
      });
    };

    updateParallax();
    image.addEventListener("load", updateParallax);
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax);

    return () => {
      window.cancelAnimationFrame(frame);
      image.removeEventListener("load", updateParallax);
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
      image.style.removeProperty("object-position");
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0">
      <Image
        src={src}
        alt={alt}
        fill
        preload
        sizes={sizes}
        className={`hero-parallax-image object-cover ${className}`}
      />
    </div>
  );
}
