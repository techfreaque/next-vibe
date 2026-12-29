/**
 * Generate the voice preview clips (one per voice and language it speaks).
 *
 *   bun src/vibe/agent/media/text-to-speech/voice-samples/generate.ts \
 *     [--out=.tmp/voice-samples] [--batch-size=50] [--concurrency=4] \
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
 * `/voice-samples/<provider>/<voice>-<language>.mp3` by every build) and writes manifest.ts from the
 * published audio. Commit both; the clips ship with the code, never through storage.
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

import { getEnvAvailability } from "../../../availability/env-availability";
import { resolveWalletProviderApiKey } from "../../../env";
import { ApiProvider, isModelProviderAvailable } from "../../../models/models";
import { ModelSelectionType } from "../../../skills/enum";
import { parseBase64DataUri } from "../../shared/media-generation";
import { scopedTranslation } from "../i18n";
import { supportsTtsLanguage } from "../language";
import { TtsModelId, type TtsModelOption } from "../models";
import type { TtsFetchImpl } from "../provider-retry";
import { TtsSynthesis } from "../synthesis";
import {
  VOICE_SAMPLE_LANGUAGES,
  VOICE_SAMPLE_PUBLIC_DIR,
  type VoiceSampleLanguage,
} from "./constants";
import { voiceSampleFilename } from "./filenames";
import { manifestSource, voiceSampleAudioVersion } from "./manifest-source";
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
  filename: z.string(),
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
    out: value("out") ?? ".tmp/voice-samples",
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

async function nanoBalanceUsd(): Promise<number | null> {
  const apiKey = resolveWalletProviderApiKey("nanoGPT");
  if (!apiKey) {
    return null;
  }
  // oxlint-disable-next-line restricted/no-raw-fetch -- external API
  const response = await fetch("https://nano-gpt.com/api/check-balance", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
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

async function writeSampleFile(
  destination: string,
  bytes: Uint8Array,
): Promise<void> {
  await fs.mkdir(path.dirname(destination), { recursive: true });
  const temporary = `${destination}.${randomUUID()}.tmp`;
  await fs.writeFile(temporary, bytes, { flag: "wx" });
  await fs.rename(temporary, destination);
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
  const publicDir = path.resolve(VOICE_SAMPLE_PUBLIC_DIR);
  const latest = new Map<string, VoiceSampleLedgerRow>();
  for (const row of ledger) {
    latest.set(row.filename, row);
  }

  const done = new Set<string>();
  const manifest: Record<
    string,
    Partial<Record<VoiceSampleLanguage, string>>
  > = {};
  let copied = 0;
  for (const voiceId of Object.values(TtsModelId)) {
    for (const language of VOICE_SAMPLE_LANGUAGES) {
      const filename = voiceSampleFilename(voiceId, language);
      if (!filename) {
        continue;
      }
      const staged = path.join(clipDir, filename);
      const published = path.join(publicDir, filename);
      const source = existsSync(staged) ? staged : published;
      if (!existsSync(source)) {
        continue;
      }
      done.add(filename);
      if (!args.writeManifestOnly) {
        continue;
      }
      const bytes = await fs.readFile(source);
      if (
        source !== published &&
        (!existsSync(published) || !bytes.equals(await fs.readFile(published)))
      ) {
        await writeSampleFile(published, bytes);
        copied++;
      }
      (manifest[voiceId] ??= {})[language] = voiceSampleAudioVersion(bytes);
    }
  }

  if (args.writeManifestOnly) {
    const target = path.join(import.meta.dir, "manifest.ts");
    await writeSampleFile(target, Buffer.from(manifestSource(manifest)));
    process.stdout.write(
      `manifest: ${done.size} clips, ${copied} copied -> ${target}\n`,
    );
    return 0;
  }

  const allJobs = planVoiceSampleJobs();
  const jobs = allJobs.filter(
    (job) =>
      !done.has(job.filename) &&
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
      filename: job.filename,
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
        if (init?.method === "POST") {
          lastStatus = response.status;
          generationId =
            response.headers.get("x-generation-id") ?? generationId;
        }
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
      await writeSampleFile(path.join(clipDir, job.filename), bytes);
      const listUsd = listCostUsd(used, job.chars);
      const reported = result.data.providerCostUsd;
      const unpricedUsd = listCostUsd(
        used,
        result.data.unpricedCharacters ?? 0,
      );
      return {
        row: {
          ...base,
          ok: true,
          provider: used.apiProvider,
          providerModel: used.providerModel,
          listUsd,
          actualUsd: reported === undefined ? listUsd : reported + unpricedUsd,
          costSource:
            reported === undefined
              ? "list"
              : unpricedUsd > 0
                ? "provider-reported-and-list"
                : used.apiProvider === ApiProvider.OPENROUTER
                  ? "openrouter-generation"
                  : "provider-reported",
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
