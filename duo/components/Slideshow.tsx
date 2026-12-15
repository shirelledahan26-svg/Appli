"use client";
/* eslint-disable @next/next/no-img-element -- blob: URLs from the device cache */

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

export function Slideshow({ photos }: { photos: string[] }) {
  const [i, setI] = useState(0);
  const n = photos.length;

  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((k) => (k + 1) % n), 3500);
    return () => clearInterval(t);
  }, [n, i]);

  return (
    <div className="relative h-[200px] shrink-0 overflow-hidden rounded-[26px] bg-[#262238]">
      {n === 0 && (
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#4E8A68,#B9A2EE)]" aria-hidden="true" />
      )}
      {photos.map((src, k) => (
        <img
          key={src}
          src={src}
          alt={`Photo du couple ${k + 1}`}
          className="absolute inset-0 size-full object-cover transition-opacity duration-900 ease-in-out"
          style={{ opacity: k === i % Math.max(n, 1) ? 1 : 0 }}
        />
      ))}
      <div
        className="absolute inset-x-0 bottom-0 h-[90px] bg-[linear-gradient(rgba(20,16,28,0),rgba(20,16,28,0.6))]"
        aria-hidden="true"
      />
      <span className="absolute bottom-3.5 left-4 flex items-center gap-1.5 text-lg font-black text-white">
        <Icon name="heart" size={18} fill="#FFFFFF" />
        Rien que vous deux.
      </span>
      {n > 1 && (
        <div className="absolute bottom-1 right-2 flex">
          {photos.map((src, k) => (
            <button
              key={src}
              type="button"
              aria-label={`Photo ${k + 1}`}
              aria-pressed={k === i}
              onClick={() => setI(k)}
              className="flex h-10 w-[22px] items-center justify-center"
            >
              <span
                className="h-2 rounded-full transition-[width] duration-300"
                style={{ width: k === i ? 18 : 8, background: k === i ? "#FFFFFF" : "rgba(255,255,255,0.55)" }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
