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
  owner = false,
  onChange,
}: {
  companyId: string | undefined;
  value: string | null | undefined;
  savedName?: string | null;
  create?: boolean;
  /** Picks who owns a deal instead of who does an activity. */
  owner?: boolean;
  onChange: (value: string | null | undefined) => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const id = useId();
  const text = owner
    ? {
        label: t("fields.ownerUserId.label"),
        placeholder: t("fields.ownerUserId.placeholder"),
        self: t("fields.ownerUserId.self"),
        unassigned: t("fields.ownerUserId.unassigned"),
      }
    : {
        label: t("fields.assignedUserId.label"),
        placeholder: t("fields.assignedUserId.placeholder"),
        self: t("fields.assignedUserId.self"),
        unassigned: t("fields.assignedUserId.unassigned"),
      };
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
      <Label htmlFor={id} className="flex min-h-5 items-center">{text.label}</Label>
      <Select
        value={selection}
        disabled={!companyId || !read?.data}
        onValueChange={(next) =>
          onChange(
            next === SELF ? undefined : next === UNASSIGNED ? null : next,
          )
        }
      >
        <SelectTrigger id={id} className="h-10 w-full">
          <SelectValue placeholder={text.placeholder}>
            {selection === SELF
              ? text.self
              : selection === UNASSIGNED
                ? text.unassigned
                : (displayName ?? text.placeholder)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {create && (
            <SelectItem value={SELF} label={text.self}>
              {text.self}
            </SelectItem>
          )}
          <SelectItem
            value={UNASSIGNED}
            label={text.unassigned}
          >
            {text.unassigned}
          </SelectItem>
          {members.map((member) => {
            const name =
              member.name ??
              member.email ??
              text.placeholder;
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
