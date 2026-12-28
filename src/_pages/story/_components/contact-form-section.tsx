"use client";

import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import { type JSX, lazy, Suspense, useEffect, useRef, useState } from "react";

import type { ContactFormSectionProps } from "./contact-form-section-inner";

const LazyContactFormInner = lazy(() =>
  import("./contact-form-section-inner").then((mod) => ({
    default: mod.ContactFormSectionInner,
  })),
);

/**
 * Contact form wrapper. Embedded instances sit at the bottom of long marketing
 * pages (/story/framework, /story/business, /story/self-host), so we defer the
 * heavy EndpointsPage + form runtime until the section approaches the viewport.
 */
export function ContactFormSection({
  locale,
  user,
  platform,
  embedded = false,
  subject,
}: ContactFormSectionProps): JSX.Element {
  const containerRef = useRef<DivRefObject>(null);
  const [shouldLoad, setShouldLoad] = useState(!embedded);

  useEffect(() => {
    if (shouldLoad) {
      return undefined;
    }
    const node = containerRef.current;
    if (!(node instanceof Element)) {
      setShouldLoad(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return (): void => {
      observer.disconnect();
    };
  }, [shouldLoad]);

  return (
    <Div ref={containerRef} className={embedded ? "min-h-[420px]" : undefined}>
      {shouldLoad ? (
        <Suspense
          fallback={
            <Div className="min-h-[420px] rounded-xl border border-border/50 bg-muted/20" />
          }
        >
          <LazyContactFormInner
            locale={locale}
            user={user}
            platform={platform}
            embedded={embedded}
            subject={subject}
          />
        </Suspense>
      ) : (
        <Div className="min-h-[420px] rounded-xl border border-border/50 bg-muted/20" />
      )}
    </Div>
  );
}
