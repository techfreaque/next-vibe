"use client";

import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import { type JSX, lazy, Suspense, useEffect, useRef, useState } from "react";

import type { ContactEndpointFormProps } from "@/contact/contact-endpoint-form";

const LazyContactEndpointForm = lazy(() =>
  import("@/contact/contact-endpoint-form").then((mod) => ({
    default: mod.ContactEndpointForm,
  })),
);

/**
 * Defer the form runtime on marketing pages until it approaches the viewport.
 */
export function ContactFormSection({
  locale,
  user,
  platform,
  embedded = false,
  subject,
}: ContactEndpointFormProps): JSX.Element {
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
          <LazyContactEndpointForm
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
