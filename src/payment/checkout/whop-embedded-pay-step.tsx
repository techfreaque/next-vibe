"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseUrl } from "next-vibe/core/utils/parse-url";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { scopedTranslation } from "./whop-embedded-pay-step/i18n";

const ELEMENTS_SCRIPT = "https://cdn.whop.com/elements/amber/elements.js";

interface CheckoutHandle {
  create(
    type: "checkout",
    options: { buyerEmail?: string; onError: () => void },
  ): { mount(target: HTMLElement): void };
  destroy(): void;
}

type WhopElements = (options: {
  environment: "sandbox";
  locale: string;
  skipPixel: true;
}) => {
  checkout: {
    create(options: {
      checkoutConfiguration: string;
      onComplete: (completion: { result: string }) => void;
      onError: () => void;
      onLoadingChange: (loading: boolean) => void;
    }): CheckoutHandle;
  };
};

declare global {
  interface Window {
    WhopElements?: WhopElements;
  }
}

let scriptLoad: Promise<WhopElements | undefined> | undefined;

function loadElements(): Promise<WhopElements | undefined> {
  if (window.WhopElements) {
    return Promise.resolve(window.WhopElements);
  }
  scriptLoad ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = ELEMENTS_SCRIPT;
    script.async = true;
    script.dataset.whopElements = "";
    script.onload = () => resolve(window.WhopElements);
    script.onerror = () => {
      script.remove();
      scriptLoad = undefined;
      resolve(undefined);
    };
    document.head.append(script);
  });
  return scriptLoad;
}

interface WhopEmbeddedPayStepProps {
  locale: CountryLanguage;
  checkout: { sessionId: string; checkoutUrl: string };
  /** Same-account status page. The webhook remains the source of truth. */
  orderStatusHref: string;
  /** The parent supplies its selected catalog offer summary. */
  planSummary: ReactNode;
  onClose: () => void;
}

type SurfaceState = "loading" | "ready" | "unavailable" | "confirming";

/** Sandbox prototype. Instantiate only after the existing checkout opener succeeds. */
export function WhopEmbeddedPayStep(
  props: WhopEmbeddedPayStepProps,
): ReactNode {
  const { checkout } = props;
  const hosted = parseUrl(checkout.checkoutUrl);
  if (
    hosted?.origin !== "https://sandbox.whop.com" ||
    !hosted.pathname.startsWith("/checkout/") ||
    !checkout.sessionId
  ) {
    return null;
  }
  return (
    <SandboxWhopPayStep key={checkout.sessionId} {...props} hosted={hosted} />
  );
}

function SandboxWhopPayStep({
  checkout,
  hosted,
  locale,
  orderStatusHref,
  planSummary,
  onClose,
}: WhopEmbeddedPayStepProps & { hosted: URL }): ReactNode {
  const { t } = scopedTranslation.scopedT(locale);
  const target = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<SurfaceState>("loading");
  const buyerEmail = hosted.searchParams.get("email") ?? undefined;
  const checkoutConfiguration = checkout.sessionId;

  useEffect(() => {
    const mount = target.current;
    if (!mount) {
      return;
    }
    let disposed = false;
    let handle: CheckoutHandle | undefined;
    function update(next: SurfaceState): void {
      if (!disposed) {
        setState((current) => (current === "confirming" ? current : next));
      }
    }
    const unavailable = (): void => update("unavailable");

    void loadElements()
      .then((elements) => {
        if (disposed) {
          return;
        }
        if (!elements) {
          unavailable();
          return;
        }
        handle = elements({
          environment: "sandbox",
          locale: locale.split("-")[0] ?? "en",
          skipPixel: true,
        }).checkout.create({
          checkoutConfiguration,
          onComplete: ({ result }) => {
            if (result === "payment") {
              update("confirming");
            }
          },
          onError: unavailable,
          onLoadingChange: (loading) => {
            if (!loading && !disposed) {
              setState((current) =>
                current === "loading" ? "ready" : current,
              );
            }
          },
        });
        handle
          .create("checkout", { buyerEmail, onError: unavailable })
          .mount(mount);
      })
      .catch(unavailable);

    return () => {
      disposed = true;
      handle?.destroy();
    };
  }, [buyerEmail, checkoutConfiguration, locale]);

  return (
    <section
      aria-label={t("title")}
      className="fixed inset-0 z-50 overflow-y-auto bg-background text-foreground md:static md:z-auto md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8 md:rounded-xl md:border"
    >
      <div className="flex items-center justify-between gap-3 border-b p-4 md:flex-col md:items-start md:justify-start md:border-r md:border-b-0 md:p-6">
        <button
          type="button"
          className="self-start rounded-md border px-3 py-2 text-sm"
          onClick={onClose}
        >
          {t("back")}
        </button>
        {planSummary}
      </div>
      <div className="min-w-0 p-4 md:p-6">
        <div className="sticky top-0 z-10 mb-3 bg-background pb-2">
          <h2 className="mb-2 text-lg font-semibold">{t("title")}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {state !== "confirming" && (
              <a
                className="rounded-sm underline underline-offset-4"
                href={checkout.checkoutUrl}
              >
                {t("otherMethods")}
              </a>
            )}
            <a
              className="rounded-sm underline underline-offset-4"
              href={orderStatusHref}
            >
              {t("status")}
            </a>
          </div>
        </div>
        {state !== "ready" && (
          <p role="status" className="py-2 text-sm text-muted-foreground">
            {t(state)}
          </p>
        )}
        <div ref={target} hidden={state === "confirming"} />
      </div>
    </section>
  );
}
