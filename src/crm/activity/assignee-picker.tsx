"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useId, useMemo } from "react";

import membersDefinition from "@/companies/[companyId]/members/list/definition";

import { scopedTranslation } from "../i18n";

const SELF = "self";
const UNASSIGNED = "unassigned";

export function ActivityAssigneePicker({
  companyId,
  value,
  savedName,
  create,
  onChange,
}: {
  companyId: string | undefined;
  value: string | null | undefined;
  savedName?: string | null;
  create?: boolean;
  onChange: (value: string | null | undefined) => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const id = useId();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId: companyId ?? "" },
        queryOptions: { enabled: !!companyId },
      },
    }),
    [companyId],
  );
  const { read } = useEndpoint(membersDefinition, options, logger, user);
  const members = read?.data?.members ?? [];
  const selected = members.find((member) => member.userId === value);
  const displayName = selected?.name ?? selected?.email ?? savedName;
  const selection =
    value ?? (value === undefined && create ? SELF : UNASSIGNED);

  return (
    <Div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{t("fields.assignedUserId.label")}</Label>
      <Select
        value={selection}
        disabled={!companyId || !read?.data}
        onValueChange={(next) =>
          onChange(
            next === SELF ? undefined : next === UNASSIGNED ? null : next,
          )
        }
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={t("fields.assignedUserId.placeholder")}>
            {selection === SELF
              ? t("fields.assignedUserId.self")
              : selection === UNASSIGNED
                ? t("fields.assignedUserId.unassigned")
                : (displayName ?? t("fields.assignedUserId.placeholder"))}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {create && (
            <SelectItem value={SELF} label={t("fields.assignedUserId.self")}>
              {t("fields.assignedUserId.self")}
            </SelectItem>
          )}
          <SelectItem
            value={UNASSIGNED}
            label={t("fields.assignedUserId.unassigned")}
          >
            {t("fields.assignedUserId.unassigned")}
          </SelectItem>
          {members.map((member) => {
            const name =
              member.name ??
              member.email ??
              t("fields.assignedUserId.placeholder");
            return (
              <SelectItem
                key={member.userId}
                value={member.userId}
                label={name}
              >
                {name}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      {read?.error && (
        <Span role="alert" className="text-sm text-destructive">
          {read.error.message}
        </Span>
      )}
    </Div>
  );
}
