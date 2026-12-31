"use client";

import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Form } from "next-vibe/ui/components/form/form";
import { P } from "next-vibe/ui/components/typography";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import {
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, type ReactNode, useEffect } from "react";

import { CALLBACK_URL_PARAM } from "../../login/callback-url";
import type definition from "../definition";
import { SignupConfirmationStep } from "./confirmation";
import { finishBrowserSignup } from "./finish-browser-signup";

/** The way through a sign-up: the given fields, the emailed code, signed in. */
export function SignupSteps({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const platform = useWidgetPlatform();
  const data = useWidgetValue<typeof definition.POST>();
  const submit = useWidgetOnSubmit();
  const logger = useWidgetLogger();
  const searchParams = useSearchParams();
  const pendingId = data?.pendingId ?? searchParams.get("pending");
  const magicLink = searchParams.get("confirm") === "1";
  const redirectTo = data?.redirectTo;
  const incognitoAccountId = data?.incognitoAccountId;
  useEffect(() => {
    if (redirectTo && platform !== Platform.CLI && platform !== Platform.MCP) {
      void finishBrowserSignup(redirectTo, incognitoAccountId, logger);
    }
  }, [redirectTo, incognitoAccountId, logger, platform]);
  if (data && redirectTo) {
    return <P>{data.message}</P>;
  }
  if (platform === Platform.CLI || platform === Platform.MCP) {
    if (data?.pendingId) {
      return (
        <Div>
          <P>{data.message}</P>
          <P>{`vibe signup-confirm --pendingId=${data.pendingId} --code=XXXXXX`}</P>
        </Div>
      );
    }
  } else if (pendingId || magicLink) {
    return (
      <SignupConfirmationStep
        pendingId={pendingId ?? undefined}
        magicLink={magicLink}
        callbackUrl={searchParams.get(CALLBACK_URL_PARAM)}
      />
    );
  }
  return <Form onSubmit={submit}>{children}</Form>;
}
