"use client";

import React from "react";
import { BRAND_INFO } from "@/lib/constants/store";

export function AnnouncementBar() {
  const text = `VISIT OUR KARACHI STORE: ${BRAND_INFO.address.full.toUpperCase()}  •  CASH ON DELIVERY ACROSS PAKISTAN  •  FREE SHIPPING OVER PKR ${BRAND_INFO.shipping.freeThreshold.toLocaleString()}`;
  const items = [text, text, text, text];

  return (
    <aside
      aria-label="Store Announcement"
      className="relative w-full bg-[#D71920] text-[#FFFFFF] overflow-hidden select-none z-50 h-8 flex items-center border-b border-black/15"
    >
      <div className="flex w-full overflow-hidden">
        <div className="flex whitespace-nowrap items-center will-change-transform animate-marquee-rtl">
          <div className="flex items-center shrink-0">
            {items.map((item, idx) => (
              <span key={`a-${idx}`} className="inline-flex items-center mx-8 sm:mx-12">
                <span className="text-[11px] font-sans font-semibold tracking-[0.14em] sm:tracking-[0.16em] text-white uppercase">
                  {item}
                </span>
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full bg-white/80 ml-8 sm:ml-12"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>

          <div className="flex items-center shrink-0" aria-hidden="true">
            {items.map((item, idx) => (
              <span key={`b-${idx}`} className="inline-flex items-center mx-8 sm:mx-12">
                <span className="text-[11px] font-sans font-semibold tracking-[0.14em] sm:tracking-[0.16em] text-white uppercase">
                  {item}
                </span>
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full bg-white/80 ml-8 sm:ml-12"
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
