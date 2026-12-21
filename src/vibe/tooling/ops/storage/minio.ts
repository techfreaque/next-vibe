import type { StorageReading } from "./schema";

type MinioPayload = {
  store: StorageReading | null;
  chat: StorageReading | null;
};

const maxMetricsBytes = 256 * 1024;
const requestDeadlineMs = 3000;
const usagePath = "/minio/metrics/v3/cluster/usage";

const clusterBytes = /^minio_cluster_usage_objects_total_bytes[ \t]+(\S+)$/gmu;
const clusterAge =
  /^minio_cluster_usage_objects_since_last_update_seconds[ \t]+(\S+)$/gmu;
const bucketBytes =
  /^minio_cluster_usage_buckets_total_bytes\{bucket="([a-z0-9.-]+)"\}[ \t]+(\S+)$/gmu;
const bucketAge =
  /^minio_cluster_usage_buckets_since_last_update_seconds[ \t]+(\S+)$/gmu;
const metricNumber = /^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/iu;

function numberFromMetric(value: string | undefined): number {
  return value !== undefined && metricNumber.test(value) ? Number(value) : NaN;
}

function readSingleSample(metrics: string, pattern: RegExp): number {
  const samples = [...metrics.matchAll(pattern)];
  return numberFromMetric(samples.length === 1 ? samples[0]?.[1] : undefined);
}

function readPayload(
  metrics: string,
  scrapeTime: number,
  bucket?: string,
): MinioPayload {
  const size = readSingleSample(metrics, clusterBytes);
  const ageMs = readSingleSample(metrics, clusterAge) * 1000;
  if (
    !Number.isFinite(ageMs) ||
    !Number.isFinite(scrapeTime) ||
    scrapeTime < ageMs
  ) {
    return { store: null, chat: null };
  }

  const observedAt = new Date(scrapeTime - ageMs).toISOString();
  const store = Number.isSafeInteger(size) ? { bytes: size, observedAt } : null;
  if (bucket === undefined) {
    return { store, chat: null };
  }

  const sizes = [...metrics.matchAll(bucketBytes)].filter(
    (sample) => sample[1] === bucket,
  );
  const chatBytes = numberFromMetric(
    sizes.length === 1 ? sizes[0]?.[2] : undefined,
  );
  const chatAge = readSingleSample(metrics, bucketAge);
  // Upstream emits a Go duration in nanoseconds for the bucket age on some
  // releases despite the seconds suffix. Both groups read the same scanner
  // cache. Require agreement with the cluster age within the scrape deadline.
  const sameScan = [chatAge * 1000, chatAge / 1_000_000].some(
    (candidate) => Math.abs(candidate - ageMs) <= requestDeadlineMs,
  );
  const chat =
    Number.isSafeInteger(chatBytes) &&
    sameScan &&
    (!store || chatBytes <= store.bytes)
      ? { bytes: chatBytes, observedAt }
      : null;
  return { store, chat };
}

export async function readMinioVersionedPayload(
  origin: URL,
  bearer: string | undefined,
  bucket?: string,
): Promise<MinioPayload & { error: string | null }> {
  const url = new URL(usagePath, origin);
  const unavailable = { store: null, chat: null };
  try {
    // Read one cached usage snapshot. Do not follow redirects or list any objects.
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(url, {
      headers: {
        Accept: "text/plain; version=0.0.4",
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      },
      redirect: "error",
      signal: AbortSignal.timeout(requestDeadlineMs),
    });
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      return { ...unavailable, error: `metrics_http_${response.status}` };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let metrics = "";
    let received = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      received += value.byteLength;
      if (received > maxMetricsBytes) {
        await reader.cancel();
        return { ...unavailable, error: "metrics_response_too_large" };
      }
      metrics += decoder.decode(value, { stream: true });
    }
    metrics += decoder.decode();
    // MinIO reports scanner age relative to server time. Its HTTP Date has second precision.
    const scrapeTime = Date.parse(response.headers.get("date") ?? "");
    return { ...readPayload(metrics, scrapeTime, bucket), error: null };
  } catch {
    return { ...unavailable, error: "metrics_request_failed" };
  }
}
