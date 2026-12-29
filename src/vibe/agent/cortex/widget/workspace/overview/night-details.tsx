import dreamDefinitions, {
  type LastMemoryRun,
} from "next-vibe/agent/cortex/dream/definition";
import { DREAM_LOG } from "next-vibe/agent/cortex/dream/paths";
import { MemoryRunReceipt } from "next-vibe/agent/cortex/dream/receipt";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";

/** One object: a new one would ask again on every render. */
export const DREAM = { read: {} };

/** The file a run wrote about itself. */
export function reportOf(run: LastMemoryRun["run"]): string | undefined {
  return run.changed.find((path) => path.startsWith(`${DREAM_LOG}/`));
}

/** What the assistant could not decide alone that night. */
export function openQuestions(run: LastMemoryRun["run"]): number {
  return run.lines?.filter(({ state }) => state === "open").length ?? 0;
}

/** What the last night came to. Its report has the rest, and the questions. */
export function NightBrief({
  last: { run, text },
  locale,
  onOpenReport,
}: {
  last: LastMemoryRun;
  locale: CountryLanguage;
  onOpenReport: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const questions = openQuestions(run);
  return (
    <Div className="flex min-w-0 flex-col items-start gap-3">
      {typeof text === "string" && text !== "" ? (
        <P className="m-0 line-clamp-3 whitespace-pre-line text-sm [overflow-wrap:anywhere]">
          {text}
        </P>
      ) : null}
      {questions > 0 ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenReport}
        >
          {t(questions === 1 ? "start.question" : "start.questions", {
            count: questions,
          })}
        </Button>
      ) : null}
    </Div>
  );
}

/** Below the report of the last night: its questions, files and way back. */
export function NightDetails({
  path,
  locale,
  user,
  logger,
}: {
  path: string;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): JSX.Element | null {
  const last = useEndpoint(dreamDefinitions, DREAM, logger, user).read?.data
    ?.last;
  const { t } = scopedTranslation.scopedT(locale);
  return last?.run.changed.includes(path) ? (
    <MemoryRunReceipt
      // The report itself is what is read here.
      run={{
        ...last.run,
        changed: last.run.changed.filter((changed) => changed !== path),
        changedCount:
          last.run.changedCount === undefined
            ? undefined
            : last.run.changedCount - 1,
      }}
      text=""
      credits={last.credits}
      canUndo
      undoLabel={t("start.undoNight")}
      framed={false}
    />
  ) : null;
}
