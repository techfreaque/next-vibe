"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { deleteCookie } from "next-vibe/ui/lib/cookies";
import {
  assignUrl,
  getCurrentUrl,
  silentReplaceState,
} from "next-vibe/ui/lib/location";
import { type JSX, useEffect, useSyncExternalStore } from "react";

import { coreClientEnv } from "../../../core/env-client";
import { broadcastAuthChange } from "../../../identity/auth/tab-sync";
import { SETUP_CODE_FRAGMENT } from "../../../identity/setup-code-link";
import {
  SETUP_PATH_SEGMENT,
  SETUP_STEP_COOKIE,
} from "../../../identity/setup-state";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "../../../unified-ui/_shared/use-widget-context";
import { EmailFieldWidget } from "../../../unified-ui/widgets/form-fields/email-field/widget";
import { PasswordFieldWidget } from "../../../unified-ui/widgets/form-fields/password-field/widget";
import { TextFieldWidget } from "../../../unified-ui/widgets/form-fields/text-field/widget";
import { Environment } from "../../env-util";
import type endpoints from "./definition";

const DEV_RESTART_MS = 20_000;

let linkCode: string | undefined;

/** The code of the opened link, kept after it left the address bar. */
function readLinkCode(): string {
  linkCode ??= getCurrentUrl().split(SETUP_CODE_FRAGMENT)[1] ?? "";
  return linkCode;
}

const neverChanges = (): (() => void) => () => undefined;

export function FirstAdminForm({
  field,
}: {
  field: (typeof endpoints.POST)["fields"];
}): JSX.Element {
  const { children } = field;
  const t = useWidgetTranslation<typeof endpoints.POST>();
  const form = useWidgetForm<typeof endpoints.POST>();
  const response = useWidgetResponse();
  const submitting = useWidgetIsSubmitting();
  const submit = useWidgetOnSubmit();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const created = useWidgetValue<typeof endpoints.POST>();
  const codeFromLink = useSyncExternalStore(
    neverChanges,
    readLinkCode,
    () => "",
  );

  useEffect(() => {
    if (!form || !codeFromLink) {
      return;
    }
    form.setValue("code", codeFromLink);
    const url = new URL(getCurrentUrl());
    url.hash = "";
    silentReplaceState(url.href);
  }, [form, codeFromLink]);

  useEffect(() => {
    if (!created) {
      return;
    }
    const setupPath = `/${locale}/${SETUP_PATH_SEGMENT}`;
    void (async (): Promise<void> => {
      await deleteCookie(SETUP_STEP_COOKIE, logger);
      if (created.signedIn) {
        broadcastAuthChange("login", logger);
      }
      if (coreClientEnv.NODE_ENV === Environment.DEVELOPMENT) {
        // It restarts with the saved login and then reloads this page itself.
        await new Promise<void>((resolve) => {
          setTimeout(resolve, DEV_RESTART_MS);
        });
      }
      assignUrl(
        created.signedIn
          ? setupPath
          : `/${locale}/user/login?callbackUrl=${encodeURIComponent(setupPath)}`,
      );
    })();
  }, [created, locale, logger]);

  return (
    <Div className="flex flex-col gap-4">
      <P>{t("admin.body")}</P>
      {!codeFromLink && (
        <TextFieldWidget
          fieldName="code"
          field={children.code}
          autoComplete="off"
        />
      )}
      <EmailFieldWidget
        fieldName="email"
        field={children.email}
        autoComplete="username"
      />
      <PasswordFieldWidget
        fieldName="password"
        field={children.password}
        autoComplete="new-password"
      />
      <PasswordFieldWidget
        fieldName="confirmPassword"
        field={children.confirmPassword}
        autoComplete="new-password"
      />
      {response && !response.success && (
        <P role="alert" className="text-sm text-destructive">
          {response.message}
        </P>
      )}
      <Button
        disabled={submitting || Boolean(created)}
        onClick={() => submit?.()}
      >
        {t(
          created
            ? "restart.title"
            : submitting
              ? "admin.saving"
              : "admin.save",
        )}
      </Button>
    </Div>
  );
}
