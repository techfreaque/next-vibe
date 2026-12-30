import { describe, expect, it } from "bun:test";
import { Methods } from "next-vibe/core/definition/enums";
import { validateCsrf } from "next-vibe/core/route/csrf";
import {
  getVisitorTelemetryEndpoint,
  isEngagementEndpointPath,
  isFunnelBeaconPath,
} from "next-vibe/logger/document-lead-timing";
import { NextRequest } from "next-vibe/ui/lib/request";

import { CSRF_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import trackingEndpoints from "../tracking/definition";
import eventEndpoints from "./definition";

const appOrigin = "https://app.example";

describe("engagement URL compatibility", () => {
  it("only lists the canonical engagement action in the web catalog", () => {
    expect(eventEndpoints.POST.navigation?.web).toBe(false);
    expect(trackingEndpoints.POST.navigation?.web).not.toBe(false);
    expect(trackingEndpoints.POST.aliases).toContain("record-engagement");
  });

  it.each(["leads/events", "leads/tracking"])(
    "applies the same guest POST policy to %s",
    (path) => {
      const pathname = `/api/en-US/${path}`;
      expect(getVisitorTelemetryEndpoint(Methods.POST, pathname)).toBe(path);
      expect(getVisitorTelemetryEndpoint(Methods.GET, pathname)).toBeNull();

      const check = (origin: string, referer: string) =>
        validateCsrf(
          new NextRequest(new URL(pathname, appOrigin), {
            method: Methods.POST,
            headers: {
              cookie: `${CSRF_TOKEN_COOKIE_NAME}=${"a".repeat(32)}; ${LEAD_ID_COOKIE_NAME}=lead`,
              origin,
              referer,
            },
          }),
          Methods.POST,
          appOrigin,
          isEngagementEndpointPath(path),
        );

      expect(check(appOrigin, `${appOrigin}/story`).valid).toBe(true);
      expect(check("https://other.example", `${appOrigin}/story`).valid).toBe(false);
      expect(check(appOrigin, "https://other.example/story").valid).toBe(false);
    },
  );

  it("limits the engagement policy to the two exact paths", () => {
    expect(isEngagementEndpointPath("leads/tracking/pixel")).toBe(false);
    expect(isEngagementEndpointPath("leads/events-extra")).toBe(false);
  });

  it("treats only the exact free-tier funnel path as a funnel beacon", () => {
    expect(isFunnelBeaconPath("credits/public-cap/funnel")).toBe(true);
    expect(isFunnelBeaconPath("credits/public-cap")).toBe(false);
    expect(isFunnelBeaconPath("credits/public-cap/funnel/x")).toBe(false);
  });
});
