import "server-only";

import type { CountryLanguage } from "../../core/i18n/core/config";

// Formerly even a stored literal loaded the endpoint and, for unknown routes,
// the entire task registry. A task label never needs its runner when both
// fields are already display text.
const TRANSLATION_CANDIDATE_RE = /^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/;
const I18N_KEY_RE = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/;

export interface TaskNameSource {
  id: string;
  routeId: string;
  displayName: string;
  userId: string | null;
}

type TaskTranslation = (key: string) => string;

async function getTaskTranslation(
  routeId: string,
  locale: CountryLanguage,
): Promise<TaskTranslation | undefined> {
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");
  let endpoint = await getEndpoint(routeId);
  if (!endpoint) {
    // The full definition index includes task endpoints omitted from the
    // public catalog. Loading the task registry instead imports every
    // runner just to render a label.
    const { getEndpoint: getDevEndpoint } =
      await import("@/generated/endpoints/endpoint-dev");
    endpoint = await getDevEndpoint(routeId);
  }
  const scoped = endpoint?.scopedTranslation.scopedT(locale);
  return scoped ? (key: string) => scoped.t(key) : undefined;
}

function resolveName(
  task: TaskNameSource,
  t: TaskTranslation | undefined,
): string {
  const translated: string | undefined = t?.(task.displayName);
  if (translated && translated !== task.displayName) {
    return translated;
  }
  return I18N_KEY_RE.test(task.displayName) ? task.id : task.displayName;
}

export async function translateTaskName(
  task: TaskNameSource,
  locale: CountryLanguage,
): Promise<string> {
  if (
    task.userId !== null ||
    !TRANSLATION_CANDIDATE_RE.test(task.displayName)
  ) {
    return task.displayName;
  }
  return resolveName(task, await getTaskTranslation(task.routeId, locale));
}

export async function translateTaskFields<
  T extends {
    id: string;
    routeId: string;
    displayName: string;
    description: string | null;
  },
>(task: T, userId: string | null, locale: CountryLanguage): Promise<T> {
  if (
    userId !== null ||
    (!TRANSLATION_CANDIDATE_RE.test(task.displayName) &&
      !(task.description && TRANSLATION_CANDIDATE_RE.test(task.description)))
  ) {
    return task;
  }

  const t = await getTaskTranslation(task.routeId, locale);
  const translatedDescription: string | undefined = task.description
    ? t?.(task.description)
    : undefined;
  return {
    ...task,
    displayName: resolveName({ ...task, userId }, t),
    description:
      translatedDescription !== task.description && translatedDescription
        ? translatedDescription
        : task.description && !I18N_KEY_RE.test(task.description)
          ? task.description
          : null,
  };
}

/** Map of task id to display name in the viewer's locale. */
export async function translateTaskNames(
  rows: readonly TaskNameSource[],
  locale: CountryLanguage,
): Promise<Map<string, string>> {
  const unique = new Map(rows.map((row) => [row.id, row]));
  const names = await Promise.all(
    [...unique.values()].map(async (row): Promise<[string, string]> => [
      row.id,
      await translateTaskName(row, locale),
    ]),
  );
  return new Map(names);
}
