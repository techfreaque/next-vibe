/**
 * A rollout looks at the hoster's status page. The announcements are the ones
 * a hoster published around the reboot of every server on 29 December 2026.
 */

import { afterAll, expect, it } from "bun:test";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { hosterRefusal, readHosterNotices } from "./hoster-gate";
import { blockingNotices } from "./hoster-status";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const match = String.raw`^(?!.*\bPHP\b).*\bVPS\b`;
const during = Date.parse("2026-12-29T21:43:00Z");

const reboot = {
  name: "Emergency Maintenance of VPS orders",
  status: "investigating",
  created_at: "2026-12-29T21:08:28.982Z",
  components: [{ name: "Hostinger VPS API" }],
  incident_updates: [
    {
      body: "We are performing an emergency maintenance for all VPS clients.\nAll VPS orders will be rebooted.",
    },
  ],
};
const php = {
  name: "PHP security release, 17 December 2026",
  status: "identified",
  created_at: "2026-12-17T13:35:18.812Z",
  components: [],
  incident_updates: [{ body: "VPS: PHP is customer-managed." }],
};
const websites = {
  name: "Scheduled Maintenance in NL-519",
  status: "scheduled",
  scheduled_for: "2026-12-29T22:00:00.000Z",
  scheduled_until: "2026-12-30T00:00:00.000Z",
  components: [],
  incident_updates: [
    { body: "The server NL-519 will undergo scheduled maintenance." },
  ],
};
const node = {
  name: "Server Node221 Maintenance",
  status: "scheduled",
  scheduled_for: "2026-12-30T00:00:00.000Z",
  scheduled_until: "2026-12-30T02:00:00.000Z",
  components: [],
  incident_updates: [{ body: "VPS could be temporarily inaccessible." }],
};

let answer: () => Response = () => new Response("", { status: 500 });
const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  fetch: () => answer(),
});
afterAll(() => server.stop(true));
const page = { url: server.url.href, match };

function announce(
  incidents: (typeof reboot)[],
  scheduled: (typeof node)[] = [],
): void {
  answer = () =>
    Response.json({ incidents, scheduled_maintenances: scheduled });
}

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

async function refusal(
  reason?: string,
): Promise<{ lines: string[] | null; warnings: string[] }> {
  const warnings: string[] = [];
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    warn: (message: string) => {
      warnings.push(message);
    },
  };
  return { lines: await hosterRefusal(reason, logger, t, page), warnings };
}

it("reads the emergency reboot, which the hoster files as an incident", async () => {
  announce([reboot, php], [websites, node]);
  const notices = await readHosterNotices(during, page);
  expect(notices).toEqual({
    data: [
      {
        name: reboot.name,
        startsAt: reboot.created_at,
        endsAt: null,
        started: true,
      },
      {
        name: node.name,
        startsAt: node.scheduled_for,
        endsAt: node.scheduled_until,
        started: false,
      },
    ],
  });
  if (notices && "data" in notices) {
    expect(blockingNotices(notices.data, during)).toHaveLength(1);
    // 22:00 is within two hours of the start at midnight.
    expect(
      blockingNotices(notices.data, Date.parse(websites.scheduled_for)),
    ).toHaveLength(2);
  }
});

it("counts every announcement without a pattern", async () => {
  announce([reboot, php], [websites, node]);
  const notices = await readHosterNotices(during, { ...page, match: undefined });
  expect(notices).toHaveProperty("data.length", 4);
});

it("ignores finished work and a window that passed without a start", async () => {
  announce(
    [{ ...reboot, status: "resolved" }],
    [{ ...node, status: "completed" }, node],
  );
  expect(
    await readHosterNotices(Date.parse("2026-12-30T03:00:00Z"), page),
  ).toEqual({ data: [] });
});

it("names the work and its end when it stops a rollout", async () => {
  const soon = {
    ...node,
    scheduled_for: hoursFromNow(1),
    scheduled_until: hoursFromNow(3),
  };
  announce([reboot], [soon]);
  const { lines } = await refusal();
  expect(lines).toHaveLength(2);
  expect(lines?.[0]).toContain(reboot.name);
  expect(lines?.[1]).toContain(soon.name);
  expect(lines?.[1]).toContain(soon.scheduled_until);
});

it("lets a rollout go on well before planned work", async () => {
  announce(
    [],
    [
      {
        ...node,
        scheduled_for: hoursFromNow(3),
        scheduled_until: hoursFromNow(5),
      },
    ],
  );
  expect(await refusal()).toEqual({ lines: null, warnings: [] });
});

it("goes on during the work only for a stated reason, and logs both", async () => {
  announce([reboot]);
  const { lines, warnings } = await refusal("the site is down");
  expect(lines).toBeNull();
  expect(warnings).toHaveLength(1);
  expect(warnings[0]).toContain(reboot.name);
  expect(warnings[0]).toContain("the site is down");
});

it("warns and goes on when the page is unreadable", async () => {
  for (const broken of [
    () => new Response("", { status: 503 }),
    () => new Response("<html>"),
    () => Response.json({ page: {} }),
  ]) {
    answer = broken;
    const { lines, warnings } = await refusal();
    expect(lines).toBeNull();
    expect(warnings).toHaveLength(1);
  }
});

it("checks nothing without a configured page", async () => {
  expect(await readHosterNotices(during, { url: undefined, match })).toBeNull();
});
