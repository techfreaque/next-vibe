import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { renderToStaticMarkup } from "react-dom/server";

import {
  CreditUsageChannel,
  type CreditUsageChannelValue,
} from "@/credits/usage-channel";

import { scopedTranslation } from "../i18n";
import { informativeUsageChannel } from "../usage-visibility";
import { StatsBar } from "./assistant-message-actions";

function line(
  channel: typeof CreditUsageChannelValue | undefined,
  creditCost: number | null = 7.3,
): string {
  return renderToStaticMarkup(
    <StatsBar
      locale={defaultLocale}
      creditCost={creditCost}
      crowded={false}
      ownerUsage={null}
      channelLabel={informativeUsageChannel(channel, "chat")}
      promptTokens={21_112}
      completionTokens={287}
      cachedInputTokens={null}
      cacheWriteTokens={null}
      timeToFirstToken={3300}
      streamingTime={9100}
      t={scopedTranslation.scopedT(defaultLocale).t}
    />,
  ).replaceAll(/<[^>]*>/g, "");
}

// The live chat showed "7.3 Credits Unknown • 21,399 Tokens" on answers stored
// before the channel was recorded and on every public or shared answer.
it("shows cost, tokens and speed without a missing or obvious channel", () => {
  for (const channel of [
    undefined,
    CreditUsageChannel.UNKNOWN,
    CreditUsageChannel.WEB,
    CreditUsageChannel.GUEST,
    CreditUsageChannel.INCOGNITO,
  ]) {
    const text = line(channel);
    expect(text).toStartWith("7.3 Credits•");
    expect(text).toContain("21,399");
    expect(text).toContain("3.3s to first token");
    expect(text).not.toMatch(/unknown|web chat|enums\./i);
  }
});

it("still says where an answer from outside the chat came from", () => {
  expect(line(CreditUsageChannel.TASK).length).toBeGreaterThan(
    line(CreditUsageChannel.WEB).length,
  );
});

it("leaves the cost out for a reader who did not pay", () => {
  const text = line(undefined, null);
  expect(text).not.toContain("Credits");
  expect(text).not.toStartWith("•");
});
