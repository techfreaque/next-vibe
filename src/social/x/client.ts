/**
 * The requests to X (API v2, OAuth 2.0). Knows nothing about our tables.
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import { z } from "zod";

const API = "https://api.x.com/2";
const TIMEOUT_MS = 30_000;

/** The smallest set that allows posting, reading answers and pictures. */
export const X_SCOPES = [
  "tweet.read",
  "tweet.write",
  "users.read",
  "media.write",
  "offline.access",
] as const;

/**
 * "unclear" means that X may have carried out the request: no answer came,
 * or a server error. Everything else is a definite no.
 */
export type XFailure = {
  kind: "signedOut" | "credits" | "limit" | "refused" | "unclear";
  detail: string;
};
export type XResult<T> =
  | { ok: true; data: T }
  | { ok: false; failure: XFailure };

const problemSchema = z.object({
  detail: z.string().optional(),
  title: z.string().optional(),
  error_description: z.string().optional(),
});

const tokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  expires_in: z.number(),
});
export type XTokens = z.infer<typeof tokensSchema>;

const metricsSchema = z.object({
  impression_count: z.number().default(0),
  like_count: z.number().default(0),
  reply_count: z.number().default(0),
  repost_count: z.number().default(0),
});
const postSchema = z.object({
  id: z.string(),
  text: z.string(),
  author_id: z.string().optional(),
  conversation_id: z.string().optional(),
  created_at: z.coerce.date(),
  lang: z.string().optional(),
  public_metrics: metricsSchema.optional(),
});
const postsSchema = z.object({
  data: z.array(postSchema).default([]),
  includes: z
    .object({
      users: z
        .array(
          z.object({ id: z.string(), username: z.string(), name: z.string() }),
        )
        .default([]),
    })
    .optional(),
  meta: z.object({ next_token: z.string().optional() }).optional(),
});
export type XTimeline = z.infer<typeof postsSchema>;

function failureOf(status: number, detail: string): XFailure {
  const kind =
    status === 401
      ? "signedOut"
      : status === 402
        ? "credits"
        : status === 429
          ? "limit"
          : status >= 500
            ? "unclear"
            : "refused";
  return { kind, detail: detail || `HTTP ${status}` };
}

async function request<T>(
  url: string,
  init: RequestInit,
  schema: z.ZodType<T>,
): Promise<XResult<T>> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = await response.text();
    if (!response.ok) {
      let detail = "";
      try {
        const problem = problemSchema.safeParse(JSON.parse(body));
        detail =
          problem.data?.detail ??
          problem.data?.error_description ??
          problem.data?.title ??
          "";
      } catch {
        // Not JSON: the status says enough.
      }
      return { ok: false, failure: failureOf(response.status, detail) };
    }
    const parsed = schema.safeParse(JSON.parse(body));
    return parsed.success
      ? { ok: true, data: parsed.data }
      : {
          ok: false,
          failure: { kind: "unclear", detail: parsed.error.message },
        };
  } catch (error) {
    return {
      ok: false,
      failure: { kind: "unclear", detail: parseError(error).message },
    };
  }
}

function bearer(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export interface XClientKeys {
  id: string;
  secret: string;
}

export function authorizeUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
  challenge: string;
}): string {
  const query = new URLSearchParams({
    response_type: "code",
    client_id: params.clientId,
    redirect_uri: params.redirectUri,
    scope: X_SCOPES.join(" "),
    state: params.state,
    code_challenge: params.challenge,
    code_challenge_method: "S256",
  });
  return `https://x.com/i/oauth2/authorize?${query.toString()}`;
}

export function requestTokens(
  keys: XClientKeys,
  grant:
    | { code: string; redirectUri: string; verifier: string }
    | { refreshToken: string },
): Promise<XResult<XTokens>> {
  const body: Record<string, string> =
    "code" in grant
      ? {
          grant_type: "authorization_code",
          code: grant.code,
          redirect_uri: grant.redirectUri,
          code_verifier: grant.verifier,
        }
      : { grant_type: "refresh_token", refresh_token: grant.refreshToken };
  return request(
    `${API}/oauth2/token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(
          `${encodeURIComponent(keys.id)}:${encodeURIComponent(keys.secret)}`,
        ).toString("base64")}`,
      },
      body: new URLSearchParams(body),
    },
    tokensSchema,
  );
}

export async function readOwnUser(
  token: string,
): Promise<XResult<{ id: string; username: string }>> {
  const result = await request(
    `${API}/users/me`,
    { headers: bearer(token) },
    z.object({ data: z.object({ id: z.string(), username: z.string() }) }),
  );
  return result.ok ? { ok: true, data: result.data.data } : result;
}

export async function createPost(
  token: string,
  post: {
    key: string;
    text: string;
    replyToId: string | null;
    mediaId: string | null;
  },
): Promise<XResult<{ id: string }>> {
  const result = await request(
    `${API}/tweets`,
    {
      method: "POST",
      headers: {
        ...bearer(token),
        "Content-Type": "application/json",
        "Idempotency-Key": post.key,
      },
      body: JSON.stringify({
        text: post.text,
        ...(post.replyToId
          ? { reply: { in_reply_to_tweet_id: post.replyToId } }
          : {}),
        ...(post.mediaId
          ? { media: { media_ids: [post.mediaId] }, made_with_ai: true }
          : {}),
      }),
    },
    z.object({ data: z.object({ id: z.string() }) }),
  );
  return result.ok ? { ok: true, data: result.data.data } : result;
}

export function deletePost(
  token: string,
  id: string,
): Promise<XResult<{ data: { deleted: boolean } }>> {
  return request(
    `${API}/tweets/${encodeURIComponent(id)}`,
    { method: "DELETE", headers: bearer(token) },
    z.object({ data: z.object({ deleted: z.boolean() }) }),
  );
}

export async function uploadImage(
  token: string,
  image: { bytes: Uint8Array<ArrayBuffer>; mimeType: string },
): Promise<XResult<{ id: string }>> {
  const form = new FormData();
  form.set("media", new Blob([image.bytes], { type: image.mimeType }));
  form.set("media_category", "tweet_image");
  form.set("media_type", image.mimeType);
  const result = await request(
    `${API}/media/upload`,
    { method: "POST", headers: bearer(token), body: form },
    z.object({ data: z.object({ id: z.string() }) }),
  );
  return result.ok ? { ok: true, data: result.data.data } : result;
}

export function readTimeline(
  token: string,
  userId: string,
  kind: "own" | "mentions",
  options: { limit: number; sinceId?: string; pageToken?: string },
): Promise<XResult<XTimeline>> {
  const query = new URLSearchParams({
    max_results: String(options.limit),
    "post.fields": "conversation_id,created_at,lang,public_metrics",
    ...(kind === "mentions"
      ? { expansions: "author_id", "user.fields": "name,username" }
      : {}),
    ...(options.sinceId ? { since_id: options.sinceId } : {}),
    ...(options.pageToken ? { pagination_token: options.pageToken } : {}),
  });
  return request(
    `${API}/users/${encodeURIComponent(userId)}/${kind === "own" ? "tweets" : "mentions"}?${query.toString()}`,
    { headers: bearer(token) },
    postsSchema,
  );
}
