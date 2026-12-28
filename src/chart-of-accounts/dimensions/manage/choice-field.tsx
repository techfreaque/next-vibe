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
import type { JSX } from "react";

/** A labelled list of records that are already loaded, next to form fields. */
export function ChoiceField({
  id,
  label,
  value,
  choices,
  onChoose,
}: {
  id: string;
  label: string;
  value: string | undefined;
  choices: readonly { id: string; label: string }[];
  onChoose: (id: string) => void;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-1">
      <Label htmlFor={id} className="flex min-h-6 items-center">
        {label}
      </Label>
      <Select value={value ?? ""} onValueChange={onChoose}>
        <SelectTrigger id={id} className="h-10">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {choices.map((choice) => (
            <SelectItem key={choice.id} value={choice.id}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}
