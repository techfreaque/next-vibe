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
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useId, useMemo } from "react";

import membersDefinition from "@/companies/[companyId]/members/list/definition";

import type definition from "./definition";

const EVERYONE = "everyone";

/** Who the rate is for: one member of the company, or everyone else. */
export function SalespersonPicker({
  companyId,
  value,
  onChange,
}: {
  companyId: string | undefined;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const t = useWidgetTranslation<typeof definition.POST>();
  const id = useId();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId: companyId ?? "" },
        queryOptions: { enabled: Boolean(companyId) },
      },
    }),
    [companyId],
  );
  const { read } = useEndpoint(membersDefinition, options, logger, user);
  const members = (read?.data?.members ?? []).map((member) => ({
    id: member.userId,
    name: member.name ?? member.email ?? member.userId,
  }));
  return (
    <Div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="flex min-h-5 items-center">
        {t("fields.salesperson")}
      </Label>
      <Select
        value={value ?? EVERYONE}
        disabled={!companyId || !read?.data}
        onValueChange={(next) => onChange(next === EVERYONE ? undefined : next)}
      >
        <SelectTrigger id={id} className="h-10 w-full">
          <SelectValue>
            {value
              ? members.find((member) => member.id === value)?.name
              : t("plan.everyone")}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EVERYONE} label={t("plan.everyone")}>
            {t("plan.everyone")}
          </SelectItem>
          {members.map((member) => (
            <SelectItem key={member.id} value={member.id} label={member.name}>
              {member.name}
            </SelectItem>
          ))}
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
