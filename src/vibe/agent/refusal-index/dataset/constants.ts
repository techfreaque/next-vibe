/** Open dataset of the Refusal Index: names shared by export, task and page. */

export const REFUSAL_DATASET_ALIAS = "refusal-index-dataset" as const;
export const REFUSAL_DATASET_PUBLISH_ALIAS =
  "refusal-index-dataset-publish" as const;

/** Licence of our tables and verdicts, not of quoted answers. */
export const DATASET_LICENSE_URL =
  "https://creativecommons.org/licenses/by/4.0/" as const;

export const HUB_URL = "https://huggingface.co";
export const HUB_REQUEST_TIMEOUT_MS = 30_000;
/** Hugging Face works up to 60 s on a commit (docs/hub/storage-limits). */
export const HUB_COMMIT_TIMEOUT_MS = 90_000;

/** platform_kv row with the last release that was read back byte by byte. */
export const PUBLICATION_KV_KEY = "refusal-index:dataset-publication" as const;

export const REFUSAL_DATASET_CRON_ID = "refusal-index-dataset-daily" as const;
/** Daily. Catches what no benchmark run reports: new models, hidden answers. */
export const REFUSAL_DATASET_CRON_SCHEDULE = "41 4 * * *";

/** Public page the dataset describes, below the locale. */
export const REFUSAL_INDEX_PAGE_PATH = "/story/refusal-index" as const;
