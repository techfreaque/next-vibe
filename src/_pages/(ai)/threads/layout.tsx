import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { PageLayout } from "next-vibe/ui/components/page-layout";
import { readViewerTimeZone } from "next-vibe/unified-ui/hooks/read-viewer-time-zone";
import { ViewerTimeZoneProvider } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX, ReactNode } from "react";

import type { AnswerAverages } from "@/credits/answer-averages";
import { AnswerAveragesProvider } from "@/credits/answer-averages-context";

export const dynamic = "force-dynamic";

export interface ThreadsLayoutData {
  answerAverages: AnswerAverages | null;
  /** The browser's time zone from its cookie, null on a first visit. */
  timeZone: string | null;
  /** When the server wrote the page, in ms. */
  renderedAt: number;
  children?: ReactNode;
}

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function tanstackLoader({
  params,
}: Props): Promise<Omit<ThreadsLayoutData, "children">> {
  const { locale } = await params;
  const { readAnswerAverages } =
    await import("@/credits/answer-averages-repository");
  return {
    answerAverages: await readAnswerAverages(
      createEndpointLogger(false, locale),
    ),
    timeZone: await readViewerTimeZone(),
    renderedAt: Date.now(),
  };
}

export function TanstackPage({
  answerAverages,
  timeZone,
  renderedAt,
  children,
}: ThreadsLayoutData): JSX.Element {
  return (
    <ViewerTimeZoneProvider timeZone={timeZone} renderedAt={renderedAt}>
      <AnswerAveragesProvider value={answerAverages}>
        <PageLayout
          scrollable={false}
          className="flex flex-col h-dvh w-full overflow-hidden"
        >
          {children}
        </PageLayout>
      </AnswerAveragesProvider>
    </ViewerTimeZoneProvider>
  );
}

export default async function ThreadsLayout({
  params,
  children,
}: Props & { children: ReactNode }): Promise<JSX.Element> {
  return (
    <TanstackPage {...await tanstackLoader({ params })}>
      {children}
    </TanstackPage>
  );
}
