"use client";

import React from "react";
import { BRAND_INFO } from "@/lib/constants/store";

export function AnnouncementBar() {
  const text = `SPOGMAI FLAGSHIP BOUTIQUE • ${BRAND_INFO.address.full.toUpperCase()} • SIGNATURE MEN'S TRACKSUIT NOW LIVE AT PKR 3,500`;
  const items = [text, text, text, text];

  return (
    <aside
      aria-label="Store Announcement"
      className="relative w-full bg-[#FFFFFF] text-[#000000] overflow-hidden select-none z-50 h-7 sm:h-8 flex items-center border-b border-black/10"
    >
      <div className="flex w-full overflow-hidden">
        <div className="flex whitespace-nowrap items-center will-change-transform animate-marquee-rtl">
          <div className="flex items-center shrink-0">
            {items.map((item, idx) => (
              <span key={`a-${idx}`} className="inline-flex items-center mx-6 sm:mx-10">
                <span className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.2em] text-black uppercase">
                  {item}
                </span>
                <span
                  className="inline-block w-1 h-1 bg-black/50 ml-6 sm:ml-10"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>

          <div className="flex items-center shrink-0" aria-hidden="true">
            {items.map((item, idx) => (
              <span key={`b-${idx}`} className="inline-flex items-center mx-6 sm:mx-10">
                <span className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.2em] text-black uppercase">
                  {item}
                </span>
                <span
                  className="inline-block w-1 h-1 bg-black/50 ml-6 sm:ml-10"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
