#!/usr/bin/env bash
# List pricing-related tests from the candidate source tree. The CI gate applies
# its usual exclusions for suites that require a running app or external services.
set -euo pipefail

test_glob='*.test.{ts,tsx}'
pricing_symbols='get(ProviderMarkupFactor|RouteMarkupFactor|FreeTierCreditRatio|ModelPrice|PricingParams)|MARKUP_PERCENTAGE|PAID_NET_CASH_PER_CREDIT_USD|providerUsdToCredits|upstreamCostToCredits|listedCostToCredits|chargeFor(Provider|Route)Credits|calculate(CreditCost|TtsCreditCost|SttCreditCost)|estimateTurnCredits'
{
  rg --files src/products src/credits src/finance/margin-guard src/v1 \
    src/vibe/agent/models src/vibe/agent/usage-meter src/_pages/models \
    -g "$test_glob"
  rg --files src -g "$test_glob" |
    rg '/[^/]*(pric(e|ing)|billing|credit|cost-cap|cost-gate|token-accumulator|turn-meter|turn-limits|margin)[^/]*\.test\.tsx?$'
  rg --files-with-matches "$pricing_symbols" src -g "$test_glob"
} | sort -u
