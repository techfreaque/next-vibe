/* eslint-disable i18n/no-literal-string */
"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AiStepView } from "next-vibe/env/settings/setup/ai-step";
import { TemplateStepView } from "next-vibe/env/settings/setup/template-step";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { H2, H3 } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";

import { SITE_MODULES } from "@/generated/site/pages";

/** Only opens the admin forms. A request still needs a real sign-in. */
const sampleAdmin: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.ADMIN],
};

const STATES = [
  { title: "Nothing connected", connected: [], problems: [] },
  { title: "Key refused", connected: [], problems: ["OpenRouter"] },
  {
    title: "Model answers",
    connected: ["OpenRouter", "Office server"],
    problems: [],
  },
];

const stay = (): void => undefined;

/** Steps of /setup, which an installation shows only once. Nothing is saved. */
export function SetupPreview({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const logger = useLogger();
  return (
    <Section>
      <H2 className="mb-4">Setup: what to run</H2>
      <Div id="setup-templates" className="max-w-5xl py-4">
        <WidgetShell>
          <TemplateStepView
            locale={locale}
            available={SITE_MODULES}
            error={undefined}
            saving={false}
            onPick={stay}
            onSkip={stay}
          />
        </WidgetShell>
      </Div>
      <H2 className="my-4">Setup: AI step</H2>
      {STATES.map(({ title, connected, problems }, index) => (
        <Div key={title} id={`setup-ai-${index}`} className="max-w-5xl py-4">
          <H3 className="mb-3 text-sm text-muted-foreground">{title}</H3>
          <WidgetShell>
            <AiStepView
              user={sampleAdmin}
              locale={locale}
              logger={logger}
              platform={Platform.NEXT_PAGE}
              connected={connected}
              problems={problems}
              onBack={stay}
              onNext={stay}
            />
          </WidgetShell>
        </Div>
      ))}
    </Section>
  );
}
