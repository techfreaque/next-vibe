import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { PageLayout } from "next-vibe/ui/components/page-layout";
import type { JSX, ReactNode } from "react";

import type { AnswerAverages } from "@/credits/answer-averages";
import { AnswerAveragesProvider } from "@/credits/answer-averages-context";

export const dynamic = "force-dynamic";

export interface ThreadsLayoutData {
  answerAverages: AnswerAverages | null;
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
  };
}

export function TanstackPage({
  answerAverages,
  children,
}: ThreadsLayoutData): JSX.Element {
  return (
    <AnswerAveragesProvider value={answerAverages}>
      <PageLayout
        scrollable={false}
        className="flex flex-col h-dvh w-full overflow-hidden"
      >
        {children}
      </PageLayout>
    </AnswerAveragesProvider>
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
