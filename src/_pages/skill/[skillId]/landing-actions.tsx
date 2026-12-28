"use client";

import { SkillIsland } from "next-vibe/agent/skills/[id]/landing/landing-actions";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { LeadCaptureForm } from "@/lead-magnet/capture/widget";

export function LeadCaptureIsland({
  locale,
  user,
  platform,
  skillId,
  headline,
  buttonText,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  skillId: string;
  headline: string | null;
  buttonText: string | null;
}): JSX.Element {
  return (
    <SkillIsland locale={locale} user={user} platform={platform}>
      <LeadCaptureForm
        skillId={skillId}
        headline={headline}
        buttonText={buttonText}
        layout="inline"
      />
    </SkillIsland>
  );
}
