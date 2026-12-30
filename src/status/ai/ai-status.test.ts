/**
 * AI status: the makers' feeds as they are written (shortened copies of real
 * entries, 2026-12), the rules on top of them, and one read for all visitors.
 */

import { afterEach, describe, expect, it, mock, setSystemTime } from "bun:test";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import type { ModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import { listModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ComponentState } from "../enum";
import {
  type AiIncident,
  parseFlashduty,
  parseGoogle,
  parseIncidentIo,
  parseStatuspageAtom,
  parseXai,
} from "./feeds";
import {
  aiDays,
  aiState,
  answeredWithinHours,
  pickAlternative,
  shownIncidents,
} from "./model";
import { AI_SERVICE_IDS, AI_SERVICES, type AiFeed } from "./services";

function feedOf<K extends AiFeed["kind"]>(
  feed: AiFeed,
  kind: K,
): Extract<AiFeed, { kind: K }> {
  if (feed.kind !== kind) {
    // oxlint-disable-next-line restricted/restricted-syntax -- a wrong fixture stops the test
    throw new Error(`expected ${kind}`);
  }
  // The kind was compared above.
  return feed as Extract<AiFeed, { kind: K }>;
}

function openAiItem(id: string, parts: string): string {
  return `<item><title><![CDATA[x]]></title><link>https://status.openai.com//incidents/${id}</link><description><![CDATA[<b>Status: Investigating</b><br/>Text<br/><b>Affected components</b><ul>${parts}</ul>]]></description></item>`;
}

function openAiIncident(
  id: string,
  name: string,
  resolvedAt: string | null,
): Record<string, string | null> {
  return {
    id,
    name,
    created_at: "2026-12-20T01:03:17Z",
    updated_at: "2026-12-20T03:45:50Z",
    resolved_at: resolvedAt,
  };
}

const OPEN: AiIncident = {
  latest: "We are looking into it.",
  parts: [],
  title: "Elevated errors",
  url: "https://status.example.com/1",
  startedAt: "2026-12-30T10:00:00.000Z",
  updatedAt: "2026-12-30T10:05:00.000Z",
  resolvedAt: null,
  outage: false,
};
const NOW = new Date("2026-12-30T12:00:00.000Z");

describe("feeds", () => {
  const openAi = feedOf(AI_SERVICES.chatgpt.feed, "incident-io");

  it("counts for ChatGPT only what names ChatGPT or one of its parts", () => {
    const xml = `<rss><channel>${openAiItem("A", "<li>Chat Completions (Full outage)</li>")}${openAiItem("B", "<li>Conversations (Full outage)</li>")}${openAiItem("C", "")}</channel></rss>`;
    const json = JSON.stringify({
      incidents: [
        openAiIncident("A", "Errors in several APIs", null),
        openAiIncident("B", "Elevated errors", null),
        openAiIncident("C", "Sign-in in ChatGPT", "2026-12-20T03:45:50Z"),
      ],
    });
    const incidents = parseIncidentIo(openAi, xml, json);
    expect(incidents?.map(({ url }) => url.slice(-1))).toEqual(["B", "C"]);
    expect(incidents?.[0]).toMatchObject({
      url: "https://status.openai.com/incidents/B",
      startedAt: "2026-12-20T01:03:17.000Z",
      latest: "Text",
      parts: ["Conversations"],
      resolvedAt: null,
      outage: true,
    });
    expect(incidents?.[1]?.resolvedAt).toBe("2026-12-20T03:45:50.000Z");
  });

  it("reads start and end of a Claude incident, also over new year", () => {
    const entry = (updated: string, steps: string): string =>
      `<feed><entry><updated>${updated}</updated><link rel="alternate" type="text/html" href="https://status.claude.com/incidents/a"/><title>Errors &amp;amp; delays</title><content type="html">${steps}</content></entry></feed>`;
    const step = (day: string, time: string, name: string): string =>
      `&lt;p&gt; &lt;small&gt;${day.slice(0, 3)} &lt;var data-var='date'&gt;${day.slice(4)}&lt;/var&gt;, &lt;var data-var='time'&gt;${time}&lt;/var&gt; UTC&lt;/small&gt;&lt;br&gt; &lt;strong&gt;${name}&lt;/strong&gt; - Text. &lt;/p&gt;`;
    expect(
      parseStatuspageAtom(
        entry(
          "2027-01-01T00:40:00Z",
          step("Jan 1", "00:40", "Resolved") +
            step("Dec 31", "23:10", "Investigating"),
        ),
      ),
    ).toEqual([
      {
        title: "Errors & delays",
        latest: "Text.",
        parts: [],
        url: "https://status.claude.com/incidents/a",
        startedAt: "2026-12-31T23:10:00.000Z",
        updatedAt: "2027-01-01T00:40:00.000Z",
        resolvedAt: "2027-01-01T00:40:00.000Z",
        outage: false,
      },
    ]);
    const open = parseStatuspageAtom(
      entry(
        "2026-12-30T11:00:00Z",
        step("Dec 30", "11:00", "Monitoring") +
          step("Dec 30", "10:00", "Investigating"),
      ),
    );
    expect(open?.[0]?.resolvedAt).toBeNull();
    expect(
      parseStatuspageAtom(
        entry("2026-12-30T11:00:00Z", step("Dec 30", "11:00", "Scheduled")),
      ),
    ).toEqual([]);
  });

  it("takes only Gemini from Google's list, with a readable title", () => {
    const google = feedOf(AI_SERVICES.gemini.feed, "google");
    const incident = (
      id: string,
      end: string | null,
    ): Record<string, string | null | { id: string }[]> => ({
      begin: "2026-12-30T10:00:00+00:00",
      end,
      modified: "2026-12-30T11:00:00+00:00",
      external_desc:
        "**Summary:**\nElevated error rates with Gemini.\n**Description:**\nWork is underway.",
      status_impact: "SERVICE_OUTAGE",
      affected_products: [{ id }],
      uri: "incidents/x",
    });
    const incidents = parseGoogle(
      google,
      JSON.stringify([incident(google.productId, null), incident("gmail", null)]),
    );
    expect(incidents).toHaveLength(1);
    expect(incidents?.[0]).toMatchObject({
      title: "Elevated error rates with Gemini.",
      latest: "Work is underway.",
      url: "https://www.google.com/appsstatus/dashboard/incidents/x",
      resolvedAt: null,
      outage: true,
    });
  });

  it("joins the parts of one Grok incident and skips other xAI products", () => {
    const item = (part: string, guid: string, categories: string): string =>
      `<item><title>[${part}] Slow answers</title><link>https://status.x.ai/a/${guid}</link><guid isPermaLink="false">${guid}</guid><description><![CDATA[<p>Resolved: Mon, 28 Dec 2026 19:05:56 GMT</p><h4>Updates:</h4><div><p><strong>Mon</strong></p><h3>Resolved</h3><p>All fixed.</p></div>]]></description><pubDate>Mon, 28 Dec 2026 13:53:01 GMT</pubDate>${categories}</item>`;
    const resolved =
      "<category>disruption</category><category>resolved</category>";
    const incidents = parseXai(
      feedOf(AI_SERVICES.grok.feed, "xai"),
      `<rss><channel>${item("Grok: iOS", "1", resolved)}${item("Grok: grok.com", "1", resolved)}${item("Grok API: Chat", "2", "<category>outage</category>")}</channel></rss>`,
    );
    expect(incidents).toHaveLength(1);
    expect(incidents?.[0]).toMatchObject({
      title: "Slow answers",
      latest: "All fixed.",
      startedAt: "2026-12-28T13:53:01.000Z",
      resolvedAt: "2026-12-28T19:05:56.000Z",
      parts: ["iOS", "grok.com"],
      outage: false,
    });
  });

  it("shows the English half of a DeepSeek title and claims no start", () => {
    const [incident] =
      parseFlashduty(
        "<rss><channel><item><title>DeepSeek 性能下降（DeepSeek Web Degraded Performance）</title><link>https://status.deepseek.com/incidents/1</link><description>&lt;p&gt;&lt;strong&gt;Status:&lt;/strong&gt; Investigating&lt;/p&gt;&lt;p&gt;正在调查。&#xA;&#xA;We are looking into it.&lt;/p&gt;</description><pubDate>Tue, 29 Dec 2026 19:54:44 +0800</pubDate></item></channel></rss>",
      ) ?? [];
    expect(incident).toMatchObject({
      title: "DeepSeek Web Degraded Performance",
      latest: "We are looking into it.",
      startedAt: null,
      updatedAt: "2026-12-29T11:54:44.000Z",
      resolvedAt: null,
    });
  });

  it("says that a page which is no feed could not be read", () => {
    const html = "<!doctype html><title>Just a moment</title>";
    expect(parseIncidentIo(openAi, html, html)).toBeNull();
    expect(parseStatuspageAtom(html)).toBeNull();
    expect(
      parseGoogle(feedOf(AI_SERVICES.gemini.feed, "google"), html),
    ).toBeNull();
    expect(parseXai(feedOf(AI_SERVICES.grok.feed, "xai"), html)).toBeNull();
    expect(parseFlashduty(html)).toBeNull();
  });

  it("links only to https pages", () => {
    expect(
      parseFlashduty(
        "<rss><channel><item><title>a</title><link>javascript:alert(1)</link><description></description><pubDate>Tue, 29 Dec 2026 19:54:44 +0800</pubDate></item></channel></rss>",
      ),
    ).toEqual([]);
  });
});

describe("rules", () => {
  it("puts an open outage before a newer open problem", () => {
    expect(aiState([])).toBe(ComponentState.OPERATIONAL);
    expect(aiState([OPEN])).toBe(ComponentState.DEGRADED);
    expect(aiState([OPEN, { ...OPEN, outage: true }])).toBe(
      ComponentState.DOWN,
    );
    expect(aiState([{ ...OPEN, resolvedAt: OPEN.updatedAt }])).toBe(
      ComponentState.OPERATIONAL,
    );
  });

  it("marks every touched day and nothing before the feed begins", () => {
    const incident = {
      ...OPEN,
      startedAt: "2026-12-27T23:00:00.000Z",
      resolvedAt: "2026-12-28T01:00:00.000Z",
    };
    const days = aiDays([incident], "2026-12-26T08:00:00.000Z", NOW);
    expect(days).toHaveLength(14);
    expect(days.slice(-6).map(({ state }) => state)).toEqual([
      ComponentState.NO_DATA,
      ComponentState.OPERATIONAL,
      ComponentState.DEGRADED,
      ComponentState.DEGRADED,
      ComponentState.OPERATIONAL,
      ComponentState.OPERATIONAL,
    ]);
  });

  it("keeps an old incident that is still open, drops an old solved one", () => {
    const old = { ...OPEN, startedAt: "2026-11-01T00:00:00.000Z" };
    const solved = { ...old, resolvedAt: "2026-11-02T00:00:00.000Z" };
    expect(shownIncidents([OPEN, old, solved], NOW)).toEqual([OPEN, old]);
  });
});

describe("the model to use meanwhile", () => {
  const facts = listModelFacts({
    ...envAvailability,
    openRouter: true,
    nanoGPT: true,
    veniceAI: true,
    aimlApi: true,
  });
  const minutesAgo = (minutes: number): number =>
    NOW.getTime() - minutes * 60_000;
  const all = (minutes: number): Map<string, number> =>
    new Map(facts.map(({ id }) => [id, minutesAgo(minutes)]));
  const pick = (
    answers: ReadonlyMap<string, number>,
    troubled: readonly string[] = [],
    problemSince: string | null = OPEN.startedAt,
  ): ReturnType<typeof pickAlternative> =>
    pickAlternative({
      facts,
      labName: "OpenAI",
      problemSince,
      hasProblem: problemSince !== null,
      troubledLabs: new Set(troubled),
      answers,
      now: NOW,
    });

  it("offers the same maker only when it answered after the start", () => {
    expect(pick(all(30))).toMatchObject({
      sameMaker: true,
      model: { labName: "OpenAI" },
    });
    const before = all(30);
    for (const { id, labName } of facts) {
      if (labName === "OpenAI") {
        before.set(id, minutesAgo(180));
      }
    }
    expect(pick(before)?.sameMaker).toBe(false);
  });

  it("never offers a troubled maker, or anything when nobody was answered", () => {
    const first = pick(all(30), [], null)?.model.labName ?? "";
    expect(first).not.toBe("OpenAI");
    expect(pick(all(30), [first], null)?.model.labName).not.toBe(first);
    expect(pick(all(90))).toBeNull();
    expect(pick(new Map())).toBeNull();
  });

  it("prefers a model that answered within the hour to a cheaper one", () => {
    const cheapest = pick(all(30), [], null)?.model;
    const answers = all(30).set(cheapest?.id ?? "", minutesAgo(120));
    expect(pick(answers, [], null)?.model.id).not.toBe(cheapest?.id);
    expect(pick(answers, [], null)?.answeredWithinHours).toBe(1);
  });

  it("publishes classes instead of times", () => {
    const hours = (minutes: number): number | null =>
      answeredWithinHours(facts, "OpenAI", all(minutes), NOW);
    expect([hours(59), hours(61), hours(25 * 60)]).toEqual([1, 24, null]);
  });
});

describe("one read for all", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
    setSystemTime();
  });

  it("still says what the makers report when our database is down", async () => {
    globalThis.fetch = Object.assign(
      async () => new Response("<rss><channel></channel></rss>"),
      { preconnect: realFetch.preconnect },
    );
    const where = (): Promise<never> & { groupBy: () => Promise<never> } => {
      const down = Promise.reject(new Error("connection refused"));
      return Object.assign(down, { groupBy: () => down });
    };
    void mock.module("next-vibe/database", () => ({
      db: { select: () => ({ from: () => ({ where }) }) },
    }));
    const { AiStatusRepository } = await import("./repository");
    const report = await AiStatusRepository.report(
      { service: "grok" },
      createEndpointLogger(false, defaultLocale),
    );
    const grok =
      report.success && report.data.services.find(({ id }) => id === "grok");
    expect(grok).toMatchObject({
      state: ComponentState.OPERATIONAL,
      alternative: null,
      answeredWithinHours: null,
    });
  });

  it("reads each feed once for 200 visitors and shows an unread one as unknown", async () => {
    // Past the shared answer and the kept reading of the test above.
    setSystemTime(new Date(Date.now() + 16 * 60_000));
    const fetched: string[] = [];
    let queries = 0;
    globalThis.fetch = Object.assign(
      async (input: string | URL | Request) => {
        fetched.push(input instanceof Request ? input.url : String(input));
        return new Response("<html></html>");
      },
      { preconnect: realFetch.preconnect },
    );
    // Awaited as a plain read by the availability, grouped by the status.
    const where = (): never[] & { groupBy: () => Promise<never[]> } =>
      Object.assign([], {
        groupBy: async () => {
          queries += 1;
          return [];
        },
      });
    void mock.module("next-vibe/database", () => ({
      db: { select: () => ({ from: () => ({ where }) }) },
    }));
    const { AiStatusRepository } = await import("./repository");
    const logger = createEndpointLogger(false, defaultLocale);
    const reports = await Promise.all(
      Array.from({ length: 200 }, () =>
        AiStatusRepository.report({ service: "chatgpt" }, logger),
      ),
    );
    // Other modules may fetch in the background: only the feeds count.
    const feeds = AI_SERVICE_IDS.flatMap((id) => {
      const { feed } = AI_SERVICES[id];
      return feed.kind === "incident-io"
        ? [feed.feedUrl, feed.incidentsUrl]
        : [feed.feedUrl];
    });
    expect(fetched.filter((url) => feeds.includes(url)).toSorted()).toEqual(
      feeds.toSorted(),
    );
    expect(queries).toBe(2);
    const [report] = reports;
    expect(report?.success && report.data.selected).toBe("chatgpt");
    expect(
      report?.success && report.data.services.map(({ state }) => state),
    ).toEqual(AI_SERVICE_IDS.map(() => ComponentState.NO_DATA));
  });
});
