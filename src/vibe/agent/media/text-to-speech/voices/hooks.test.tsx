import { beforeAll, beforeEach, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { JSX } from "react";
import { renderToString } from "react-dom/server";

import { DEFAULT_TTS_VOICE_ID } from "../constants";
import type {
  useMyVoices as UseMyVoices,
  useReadAloudEstimate as UseReadAloudEstimate,
} from "./hooks";

// Records whether each render would send GET /vibe/agent/text-to-speech/voices.
const enabledFlags: boolean[] = [];

void mock.module("next-vibe/unified-ui/hooks/use-api-query", () => ({
  useApiQuery: ({
    options,
  }: {
    options: { enabled: boolean };
  }): { data: undefined } => {
    enabledFlags.push(options.enabled);
    return { data: undefined };
  },
}));

// Loaded after the mock above so the hooks bind to the mocked query.
let useMyVoices: typeof UseMyVoices;
let useReadAloudEstimate: typeof UseReadAloudEstimate;
beforeAll(async () => {
  ({ useMyVoices, useReadAloudEstimate } = await import("./hooks"));
});

const logger = createEndpointLogger(false, defaultLocale);
const signedIn: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
};
const guest: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000003",
  roles: [UserPermissionRole.PUBLIC],
};

function Voices({
  user,
  enabled,
}: {
  user: JwtPayloadType;
  enabled?: boolean;
}): JSX.Element {
  const { available } = useMyVoices(
    user,
    logger,
    enabled === undefined ? undefined : { enabled },
  );
  return <span>{String(available)}</span>;
}

function Estimate({ enabled }: { enabled: boolean }): JSX.Element {
  const credits = useReadAloudEstimate(
    "Read this reply aloud.",
    DEFAULT_TTS_VOICE_ID,
    signedIn,
    logger,
    { enabled },
  );
  return <span>{credits}</span>;
}

beforeEach(() => {
  enabledFlags.length = 0;
});

it("queries the account's voices for signed-in users by default", () => {
  renderToString(<Voices user={signedIn} />);
  expect(enabledFlags).toEqual([true]);
});

it("never queries for guests", () => {
  renderToString(<Voices user={guest} />);
  expect(enabledFlags).toEqual([false]);
});

it("skips the query when a read-only surface disables it", () => {
  renderToString(<Voices user={signedIn} enabled={false} />);
  renderToString(<Estimate enabled={false} />);
  expect(enabledFlags).toEqual([false, false]);
});

it("still prices read-aloud without the voices query", () => {
  const html = renderToString(<Estimate enabled={false} />);
  expect(Number(html.replace(/<[^>]+>/g, ""))).toBeGreaterThan(0);
});
