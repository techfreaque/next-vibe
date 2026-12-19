/**
 * Generate the voice preview clips (one per voice and language it speaks).
 *
 *   bun src/vibe/agent/text-to-speech/voice-samples/generate.ts \
 *     [--out=data/voice-samples] [--batch-size=50] [--concurrency=4] \
 *     [--provider=openrouter] [--max-batches=N] [--dry-run] [--write-manifest]
 *
 * Synthesis runs through TtsSynthesis.run, the read-aloud code path: the same
 * voice ids, the same provider clients, same-voice provider failover only and
 * never another voice. Batches never mix providers. After each batch the real
 * cost is compared with the estimate: OpenRouter's per-generation invoice,
 * NanoGPT's wallet drop (corrected for the drift measured just before), the
 * provider-reported cost (Eden AI), else the list rate. A batch above 1.2x its
 * estimate, or a run total above $8, stops the run. An insufficient-balance
 * answer waits for the wallet auto top-up and retries.
 *
 * Resume-safe: `ledger.jsonl` in the output folder records every clip; a
 * clip already on disk is skipped. WAV answers are re-encoded to MP3 (ffmpeg).
 * `--write-manifest` publishes the finished clips: it copies them into the
 * committed static folder `public/voice-samples/` (served as
 * `/voice-samples/<file>.mp3` by every build) and writes manifest.ts from the
 * ledger. Commit both; the clips ship with the code, never through storage.
 */

import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";

import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { getEnvAvailability } from "../../env-availability";
import { ApiProvider, isModelProviderAvailable } from "../../models/models";
import { parseBase64DataUri } from "../../shared/media-generation";
import { ModelSelectionType } from "../../skills/enum";
import { scopedTranslation } from "../i18n";
import { supportsTtsLanguage } from "../language";
import type { TtsModelOption } from "../models";
import type { TtsFetchImpl } from "../provider-retry";
import { TtsSynthesis } from "../synthesis";
import {
  VOICE_SAMPLE_EXTENSION,
  VOICE_SAMPLE_LANGUAGES,
  VOICE_SAMPLE_PUBLIC_DIR,
} from "./constants";
import {
  batchJobsByProvider,
  DEFAULT_COST_GUARD,
  directVoiceRoutes,
  evaluateBatchCost,
  fitsUnderCap,
  isInsufficientBalance,
  listCostUsd,
  planVoiceSampleJobs,
  type VoiceSampleJob,
} from "./plan";

const ledgerRowSchema = z.object({
  voiceId: z.string(),
  language: z.string(),
  fileId: z.string(),
  ok: z.boolean(),
  provider: z.string().optional(),
  providerModel: z.string().optional(),
  chars: z.number().optional(),
  estimateUsd: z.number().optional(),
  listUsd: z.number().optional(),
  actualUsd: z.number().optional(),
  costSource: z.string().optional(),
  generationId: z.string().optional(),
  bytes: z.number().optional(),
  error: z.string().optional(),
  at: z.string(),
});
export type VoiceSampleLedgerRow = z.infer<typeof ledgerRowSchema>;

const openRouterGenerationSchema = z.object({
  data: z.object({ total_cost: z.number() }),
});
const nanoBalanceSchema = z.object({
  usd_balance: z.union([z.number(), z.string()]),
});

const providerArgSchema = z.enum(ApiProvider).nullable();

interface Args {
  out: string;
  batchSize: number;
  concurrency: number;
  provider: string | null;
  maxBatches: number;
  dryRun: boolean;
  writeManifestOnly: boolean;
}

function parseArgs(argv: readonly string[]): Args {
  const value = (name: string): string | undefined =>
    argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  return {
    out: value("out") ?? "data/voice-samples",
    batchSize: Number(value("batch-size") ?? 50),
    concurrency: Math.max(1, Number(value("concurrency") ?? 4)),
    provider: value("provider") ?? null,
    maxBatches: Number(value("max-batches") ?? Infinity),
    dryRun: argv.includes("--dry-run"),
    writeManifestOnly: argv.includes("--write-manifest"),
  };
}

export async function readLedger(
  file: string,
): Promise<VoiceSampleLedgerRow[]> {
  if (!existsSync(file)) {
    return [];
  }
  const text = await fs.readFile(file, "utf8");
  return text
    .split("\n")
    .filter((line) => line.trim())
    .flatMap((line) => {
      let json: JsonValue = null;
      try {
        json = parseJsonData(line);
      } catch {
        return [];
      }
      const parsed = ledgerRowSchema.safeParse(json);
      return parsed.success ? [parsed.data] : [];
    });
}

const usd = (value: number): string => `$${value.toFixed(4)}`;
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

async function openRouterGenerationCost(
  generationId: string,
): Promise<number | null> {
  for (let attempt = 0; attempt < 12; attempt++) {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(
      `https://openrouter.ai/api/v1/generation?id=${encodeURIComponent(generationId)}`,
      {
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${process.env["OPENROUTER_API_KEY"] ?? ""}`,
        },
      },
    );
    if (response.ok) {
      const parsed = openRouterGenerationSchema.safeParse(
        await response.json(),
      );
      return parsed.success ? parsed.data.data.total_cost : null;
    }
    await response.body?.cancel();
    await sleep(2500);
  }
  return null;
}

async function nanoBalanceUsd(): Promise<number | null> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- external API
  const response = await fetch("https://nano-gpt.com/api/check-balance", {
    method: "POST",
    headers: {
      "x-api-key": process.env["NANO_GPT_API_KEY"] ?? "",
      "Content-Type": "application/json",
    },
    body: "{}",
  });
  if (!response.ok) {
    await response.body?.cancel();
    return null;
  }
  const parsed = nanoBalanceSchema.safeParse(await response.json());
  const balance = parsed.success ? Number(parsed.data.usd_balance) : NaN;
  return Number.isFinite(balance) ? balance : null;
}

/** Re-encode a non-MP3 clip; returns null when ffmpeg fails. */
function toMp3(bytes: Buffer): Buffer | null {
  const result = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      "pipe:0",
      "-codec:a",
      "libmp3lame",
      "-b:a",
      "96k",
      "-f",
      "mp3",
      "pipe:1",
    ],
    { input: bytes, maxBuffer: 64 * 1024 * 1024 },
  );
  return result.status === 0 && result.stdout.length > 0 ? result.stdout : null;
}

function languageOrder(language: string): number {
  return VOICE_SAMPLE_LANGUAGES.findIndex((entry) => entry === language);
}

export function manifestSource(rows: readonly VoiceSampleLedgerRow[]): string {
  const languages = new Map<string, Set<string>>();
  for (const row of rows) {
    if (row.ok) {
      languages.set(
        row.voiceId,
        (languages.get(row.voiceId) ?? new Set()).add(row.language),
      );
    }
  }
  const entries = [...languages]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(
      ([voiceId, set]) =>
        `  ${JSON.stringify(voiceId)}: ${JSON.stringify([...set].toSorted((a, b) => languageOrder(a) - languageOrder(b)).join(" "))},`,
    );
  return `/**
 * Voice preview clips committed under public/voice-samples: voice id ->
 * space-separated base languages. Written by \`bun
 * src/vibe/agent/text-to-speech/voice-samples/generate.ts --write-manifest\`;
 * do not edit by hand.
 */
export const VOICE_SAMPLE_MANIFEST: Readonly<Partial<Record<string, string>>> =
  {
${entries.join("\n")}
  };
`;
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  const providerFilter = providerArgSchema.safeParse(args.provider);
  if (!providerFilter.success) {
    process.stderr.write(
      `unknown --provider=${args.provider ?? ""}; use one of ${Object.values(ApiProvider).join(", ")}\n`,
    );
    return 1;
  }
  const outDir = path.resolve(args.out);
  const clipDir = path.join(outDir, "clips");
  const ledgerFile = path.join(outDir, "ledger.jsonl");
  const batchFile = path.join(outDir, "batches.jsonl");
  await fs.mkdir(clipDir, { recursive: true });

  const ledger = await readLedger(ledgerFile);
  const latest = new Map<string, VoiceSampleLedgerRow>();
  for (const row of ledger) {
    latest.set(row.fileId, row);
  }
  const done = new Set(
    [...latest.values()]
      .filter(
        (row) =>
          row.ok &&
          existsSync(
            path.join(clipDir, `${row.fileId}.${VOICE_SAMPLE_EXTENSION}`),
          ),
      )
      .map((row) => row.fileId),
  );

  if (args.writeManifestOnly) {
    const okRows = [...latest.values()].filter((row) => done.has(row.fileId));
    const publicDir = path.resolve(VOICE_SAMPLE_PUBLIC_DIR);
    await fs.mkdir(publicDir, { recursive: true });
    let copied = 0;
    for (const row of okRows) {
      const filename = `${row.fileId}.${VOICE_SAMPLE_EXTENSION}`;
      const source = path.join(clipDir, filename);
      const dest = path.join(publicDir, filename);
      const [from, to] = await Promise.all([
        fs.stat(source),
        fs.stat(dest).catch(() => null),
      ]);
      if (to?.size !== from.size) {
        await fs.copyFile(source, dest);
        copied++;
      }
    }
    process.stdout.write(
      `clips: ${copied} copied, ${okRows.length - copied} already in ${publicDir}\n`,
    );
    const target = path.resolve(
      path.dirname(new URL(import.meta.url).pathname),
      "manifest.ts",
    );
    await fs.writeFile(target, manifestSource(okRows));
    process.stdout.write(
      `manifest: ${okRows.length} clips, ${new Set(okRows.map((row) => row.voiceId)).size} voices -> ${target}\n`,
    );
    return 0;
  }

  const allJobs = planVoiceSampleJobs();
  const jobs = allJobs.filter(
    (job) =>
      !done.has(job.fileId) &&
      (providerFilter.data === null ||
        job.estimateProvider === providerFilter.data),
  );
  const batches = batchJobsByProvider(jobs, args.batchSize);
  const plannedUsd = allJobs.reduce((sum, job) => sum + job.estimateUsd, 0);
  process.stdout.write(
    `plan: ${allJobs.length} clips (${usd(plannedUsd)} list), ${done.size} already done, ${jobs.length} to do in ${batches.length} batches\n`,
  );

  const availability = await getEnvAvailability();
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const { t } = scopedTranslation.scopedT("en-GLOBAL");
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };

  /** The voice's cheapest route this process can call that speaks the language. */
  const routeFor = (job: VoiceSampleJob): TtsModelOption | undefined =>
    directVoiceRoutes(job.voiceId).find(
      (route) =>
        !route.adminOnly &&
        isModelProviderAvailable(route, availability) &&
        supportsTtsLanguage(route, job.language),
    );

  if (args.dryRun) {
    const unroutable = jobs.filter((job) => !routeFor(job));
    process.stdout.write(
      `dry run: ${unroutable.length} clips have no configured route here (${[...new Set(unroutable.map((job) => job.estimateProvider))].join(", ")})\n`,
    );
    return 0;
  }

  // Every earlier ok clip counts toward the $8 cap.
  let totalActual = [...latest.values()]
    .filter((row) => row.ok)
    .reduce((sum, row) => sum + (row.actualUsd ?? 0), 0);

  const appendLedger = (row: VoiceSampleLedgerRow): Promise<void> =>
    fs.appendFile(ledgerFile, `${JSON.stringify(row)}\n`);

  interface ClipResult {
    row: VoiceSampleLedgerRow;
  }

  const generateClip = async (job: VoiceSampleJob): Promise<ClipResult> => {
    const base = {
      voiceId: job.voiceId,
      language: job.language,
      fileId: job.fileId,
      chars: job.chars,
      estimateUsd: job.estimateUsd,
    };
    const primary = routeFor(job);
    if (!primary) {
      return {
        row: {
          ...base,
          ok: false,
          error: `no configured route (estimate route: ${job.estimateProvider})`,
          at: new Date().toISOString(),
        },
      };
    }
    for (let attempt = 0; ; attempt++) {
      let generationId: string | undefined;
      let lastStatus: number | null = null;
      const fetchImpl: TtsFetchImpl = async (url, init) => {
        // oxlint-disable-next-line restricted/no-raw-fetch -- external API
        const response = await fetch(url, init);
        lastStatus = response.status;
        generationId = response.headers.get("x-generation-id") ?? generationId;
        return response;
      };
      const result = await TtsSynthesis.run({
        text: job.text,
        language: job.language,
        requestedLanguage: job.language,
        primary,
        selection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: job.voiceId,
        },
        user,
        availability,
        logger,
        t,
        fetchImpl,
        output: {},
        signal: new AbortController().signal,
        requireMatchingVoice: true,
        caller: { kind: "endpoint", hasHttpRequest: false, hasToolCall: false },
        // Same voice on another provider only; never the relay.
        authorizeFallback: (model) =>
          Promise.resolve(
            model.id === job.voiceId &&
              model.apiProvider !== ApiProvider.UNBOTTLED
              ? undefined
              : fail({
                  message: t("post.errors.providerUnavailable"),
                  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
                }),
          ),
      });
      if (!result.success) {
        const message = result.message;
        if (
          (lastStatus === 402 || isInsufficientBalance(message)) &&
          attempt < 15
        ) {
          process.stdout.write(
            `  ${job.voiceId}/${job.language}: provider balance low, waiting 60 s for the auto top-up (attempt ${attempt + 1})\n`,
          );
          await sleep(60_000);
          continue;
        }
        if (result.availabilityFailure && attempt < 3) {
          await sleep(20_000);
          continue;
        }
        return {
          row: {
            ...base,
            ok: false,
            provider: primary.apiProvider,
            providerModel: primary.providerModel,
            error: message.slice(0, 300),
            at: new Date().toISOString(),
          },
        };
      }
      const used = result.data.model;
      const audio = parseBase64DataUri(result.data.audioUrl);
      const raw = audio ? Buffer.from(audio.base64, "base64") : null;
      const bytes =
        raw && audio?.mimeType === "audio/mpeg" ? raw : raw ? toMp3(raw) : null;
      if (!bytes) {
        return {
          row: {
            ...base,
            ok: false,
            provider: used.apiProvider,
            providerModel: used.providerModel,
            error: `unreadable audio (${audio?.mimeType ?? "no data uri"})`,
            at: new Date().toISOString(),
          },
        };
      }
      await fs.writeFile(
        path.join(clipDir, `${job.fileId}.${VOICE_SAMPLE_EXTENSION}`),
        bytes,
      );
      const listUsd = listCostUsd(used, job.chars);
      const reported = result.data.providerCostUsd;
      return {
        row: {
          ...base,
          ok: true,
          provider: used.apiProvider,
          providerModel: used.providerModel,
          listUsd,
          actualUsd: reported ?? listUsd,
          costSource: reported !== undefined ? "provider-reported" : "list",
          generationId,
          bytes: bytes.length,
          at: new Date().toISOString(),
        },
      };
    }
  };

  const failures: VoiceSampleLedgerRow[] = [];
  let batchIndex = 0;
  for (const batch of batches) {
    if (batchIndex >= args.maxBatches) {
      break;
    }
    batchIndex++;
    const provider = batch[0]?.estimateProvider ?? "?";
    const batchEstimate = batch.reduce((sum, job) => sum + job.estimateUsd, 0);
    if (!fitsUnderCap(totalActual, batchEstimate)) {
      process.stdout.write(
        `STOP: next batch (${usd(batchEstimate)}) would pass the ${usd(DEFAULT_COST_GUARD.maxTotalUsd)} cap at ${usd(totalActual)} spent\n`,
      );
      return 2;
    }

    // NanoGPT has no per-request invoice: measure the wallet drift first.
    let nanoBefore: number | null = null;
    let nanoDriftPerMs = 0;
    if (provider === ApiProvider.NANO_GPT) {
      const first = await nanoBalanceUsd();
      await sleep(30_000);
      nanoBefore = await nanoBalanceUsd();
      if (first !== null && nanoBefore !== null) {
        nanoDriftPerMs = Math.max(0, first - nanoBefore) / 30_000;
      }
    }
    const startedAt = Date.now();

    const results: ClipResult[] = [];
    for (let index = 0; index < batch.length; index += args.concurrency) {
      const slice = batch.slice(index, index + args.concurrency);
      const sliceResults = await Promise.all(slice.map(generateClip));
      for (const result of sliceResults) {
        results.push(result);
        if (!result.row.ok) {
          failures.push(result.row);
        }
      }
    }

    // Real cost: the OpenRouter invoice per generation.
    for (const { row } of results) {
      if (
        row.ok &&
        row.provider === ApiProvider.OPENROUTER &&
        row.generationId
      ) {
        const cost = await openRouterGenerationCost(row.generationId);
        if (cost !== null) {
          row.actualUsd = cost;
          row.costSource = "openrouter-generation";
        }
      }
    }
    for (const { row } of results) {
      await appendLedger(row);
    }

    const okRows = results.map((result) => result.row).filter((row) => row.ok);
    const okEstimate = okRows.reduce(
      (sum, row) => sum + (row.estimateUsd ?? 0),
      0,
    );
    let batchActual = okRows.reduce(
      (sum, row) => sum + (row.actualUsd ?? 0),
      0,
    );
    let walletNote = "";
    if (provider === ApiProvider.NANO_GPT && nanoBefore !== null) {
      await sleep(15_000);
      const after = await nanoBalanceUsd();
      if (after !== null) {
        const elapsed = Date.now() - startedAt;
        const corrected = nanoBefore - after - nanoDriftPerMs * elapsed;
        walletNote = ` wallet drop ${usd(nanoBefore - after)}, drift-corrected ${usd(corrected)}`;
        // A top-up during the batch raises the balance: keep the list figure.
        if (corrected > batchActual) {
          batchActual = corrected;
        }
      }
    }
    totalActual += batchActual;
    const verdict = evaluateBatchCost({
      batchEstimateUsd: okEstimate,
      batchActualUsd: batchActual,
      totalActualUsd: totalActual,
    });
    const summary = {
      batch: batchIndex,
      provider,
      clips: batch.length,
      ok: okRows.length,
      failed: batch.length - okRows.length,
      estimateUsd: okEstimate,
      actualUsd: batchActual,
      totalActualUsd: totalActual,
      verdict: verdict.ok ? "ok" : verdict.reason,
      at: new Date().toISOString(),
    };
    await fs.appendFile(batchFile, `${JSON.stringify(summary)}\n`);
    process.stdout.write(
      `batch ${batchIndex}/${batches.length} ${provider}: ${okRows.length}/${batch.length} ok, estimate ${usd(okEstimate)}, actual ${usd(batchActual)}${walletNote}, total ${usd(totalActual)}\n`,
    );
    if (!verdict.ok) {
      process.stdout.write(`STOP: ${verdict.detail}\n`);
      return 2;
    }
  }

  process.stdout.write(
    `done: total actual ${usd(totalActual)}; ${failures.length} failed this run\n`,
  );
  for (const row of failures) {
    process.stdout.write(
      `  failed ${row.voiceId}/${row.language} (${row.provider ?? "-"}): ${row.error ?? ""}\n`,
    );
  }
  return 0;
}

if (import.meta.main) {
  void main().then(
    (code) => {
      process.exitCode = code;
      return undefined;
    },
    (error: Error) => {
      process.stderr.write(
        `voice sample generation failed: ${error.message}\n`,
      );
      process.exitCode = 1;
    },
  );
}
