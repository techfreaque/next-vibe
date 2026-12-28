"use client";

import { Script } from "next-vibe/ui/components/script";
import type { JSX, ReactNode } from "react";
import { useEffect, useRef } from "react";

interface EarlyTap {
  element: HTMLElement;
  /** Shows that the tap counted; stopped once it is carried out. */
  pulse: Animation | null;
}

declare global {
  interface Window {
    __vibeEarlyTaps?: { taps: EarlyTap[]; ready: WeakSet<Element> };
  }
}

export interface EarlyTapsProps {
  children: ReactNode;
  className?: string;
}

// Runs while the document parses. A lone tap on a link stays the browser's.
const KEEP_TAPS_SCRIPT = `(function(){if(window.__vibeEarlyTaps)return;var s=window.__vibeEarlyTaps={taps:[],ready:new WeakSet()};document.addEventListener("click",function(e){var b=e.target instanceof Element&&e.target.closest("[data-early-taps]");if(!b||s.ready.has(b)||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;var x=e.target.closest("button,a,label");if(!x||!b.contains(x)||x.disabled)return;if(x.tagName==="A"&&!s.taps.some(function(p){return b.contains(p.element)}))return;e.preventDefault();e.stopPropagation();s.taps.push({element:x,pulse:x.animate?x.animate([{opacity:1},{opacity:.5},{opacity:1}],{duration:900,iterations:Infinity}):null})},true)})()`;

/**
 * Buttons that must work from the first paint: taps made before the page code
 * runs are kept and carried out in order as soon as it does. Render it in the
 * component that owns the buttons, so both become interactive together.
 */
export function EarlyTaps({
  children,
  className,
}: EarlyTapsProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const store = window.__vibeEarlyTaps;
    if (!box || !store || store.ready.has(box)) {
      return;
    }
    store.ready.add(box);
    const taps = store.taps.filter(({ element }) => box.contains(element));
    store.taps = store.taps.filter((tap) => !taps.includes(tap));
    const carryOut = async (): Promise<void> => {
      for (const { element, pulse } of taps) {
        pulse?.cancel();
        element.click();
        // The next tap builds on what this one changed.
        await new Promise((resolve) => {
          setTimeout(resolve, 50);
        });
      }
    };
    void carryOut();
  }, []);
  return (
    <div ref={ref} data-early-taps="" className={className}>
      <Script
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: KEEP_TAPS_SCRIPT }}
      />
      {children}
    </div>
  );
}
