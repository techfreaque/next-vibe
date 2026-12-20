import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { renderToStaticMarkup } from "react-dom/server";

import { CryptoCheckoutOption } from "./crypto-checkout-option";
import { scopedTranslation } from "./i18n";

function render(amountUsd: number, acceptsCards: boolean): string {
  return renderToStaticMarkup(
    <CryptoCheckoutOption
      locale={defaultLocale}
      amountUsd={amountUsd}
      minimumUsd={6}
      acceptsCards={acceptsCards}
      title="Crypto"
      description="Bitcoin and more"
      belowMinimumNotice="Too low"
      onSelect={() => undefined}
    />,
  );
}

describe("CryptoCheckoutOption email prefill box", () => {
  it("keeps the ChangeNOW email box hidden until crypto is selected", () => {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const html = render(20, false);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('data-testid="crypto-prefill-email"');
    expect(html).not.toContain(t("availability.prefillEmail"));
    expect(html).not.toContain(t("availability.continueToPayment"));
  });

  it("hides the box when no coin accepts the amount", () => {
    const html = render(1, false);
    expect(html).toContain('data-testid="crypto-below-minimum"');
    expect(html).not.toContain('data-testid="crypto-prefill-email"');
  });
});
