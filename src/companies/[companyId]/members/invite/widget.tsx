"use client";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import { MemberRoleHelp } from "../[memberId]/shared/role-help";
import memberList from "../list/definition";
import type definition from "./definition";

export function MemberInviteWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const response = useWidgetResponse();
  const companyId = form.watch("companyId");
  const email = data?.result?.email;
  const conflict =
    response?.success === false &&
    response.errorType.errorCode === ErrorResponseTypes.CONFLICT.errorCode;

  useEffect(() => {
    if (conflict) {
      form.setError(
        "email",
        { type: "server", message: t("post.errors.conflict.description") },
        { shouldFocus: true },
      );
    }
  }, [conflict, form, t]);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("post.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      width="compact"
      title={t("post.title")}
      description={email ? undefined : t("post.description")}
      backButton={backButton}
      alert={conflict ? <></> : undefined}
      saved={Boolean(email)}
      result={
        email && <MemberInviteResult companyId={companyId} email={email} />
      }
      primaryAction={
        email ? null : <SubmitButtonWidget<typeof definition.POST> field={{}} />
      }
    >
      <EmailFieldWidget
        fieldName="email"
        field={withValue(field.children.email, undefined, null)}
      />
      <SelectFieldWidget
        fieldName="role"
        field={withValue(field.children.role, undefined, null)}
      />
      <MemberRoleHelp role={form.watch("role")} />
    </AdminForm>
  );
}

function MemberInviteResult({
  companyId,
  email,
}: {
  companyId: string;
  email: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const [copied, setCopied] = useState(false);
  const { read } = useEndpoint(
    { GET: memberList.GET },
    {
      read: {
        urlPathParams: { companyId },
        initialState: { search: email, pageSize: 25 },
        queryOptions: { staleTime: 0 },
      },
    },
    logger,
    useWidgetUser(),
  );
  const granted = read?.data?.members.find((entry) => entry.email === email);
  const missing = Boolean(read?.data) && !granted;
  return (
    <ResultBanner
      className="[overflow-wrap:anywhere]"
      variant={granted ? "success" : "info"}
      title={t(
        granted
          ? "post.widget.granted"
          : missing
            ? "post.widget.notInTeam"
            : "post.widget.invited",
      )}
      message={
        granted
          ? t("post.widget.grantedHint", {
              person: email,
              role: t(granted.role),
            })
          : t(
              missing ? "post.widget.notInTeamHint" : "post.widget.invitedHint",
              { email },
            )
      }
    >
      {/* No mail goes out: the person who invites passes the address on. */}
      {missing ? (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            void copyToClipboard(
              `${getCurrentOrigin()}/user/signup`,
              logger,
            ).then(setCopied);
          }}
        >
          {copied ? t("post.widget.signupCopied") : t("post.widget.copySignup")}
        </Button>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant={missing ? "outline" : "default"}
        onClick={() =>
          navigation.replace(memberList.GET, {
            urlPathParams: { companyId },
            data: { search: email },
          })
        }
      >
        {t("post.widget.checkAccess")}
      </Button>
    </ResultBanner>
  );
}
