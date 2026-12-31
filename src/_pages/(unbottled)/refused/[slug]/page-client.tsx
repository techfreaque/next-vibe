"use client";

import { AdultAnswers } from "next-vibe/agent/refusal-index/answers/[slug]/adult-answers";
import type { QuestionAnswersResponseOutput } from "next-vibe/agent/refusal-index/answers/[slug]/definition";
import type { QuestionSummary } from "next-vibe/agent/refusal-index/answers/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { JSX } from "react";

import { useSiteSession } from "@/_pages/(unbottled)/story/_components/site-session";

/** The page is the same for everybody; the reader is known in the browser. */
const GUEST: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
};

/** Adult answers open for the account or guest that agreed to the terms. */
export function RefusedAdultAnswers(props: {
  data: QuestionAnswersResponseOutput;
  more: readonly QuestionSummary[];
  locale: CountryLanguage;
}): JSX.Element {
  const { user } = useSiteSession({
    user: GUEST,
    userProfile: undefined,
    totalModelCount: 0,
  });
  return <AdultAnswers {...props} user={user} />;
}
