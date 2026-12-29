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

/** Pick one of the order's warehouses. Hidden when there is only one. */
export function WarehouseChoice({
  label,
  placeholder,
  warehouses,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  warehouses: readonly { id: string; name: string }[];
  value: string | undefined;
  onChange: (warehouseId: string) => void;
}): JSX.Element | null {
  if (warehouses.length < 2) {
    return null;
  }
  return (
    <Div className="flex flex-col gap-2">
      <Label htmlFor="order-warehouse">{label}</Label>
      <Select value={value ?? ""} onValueChange={onChange}>
        <SelectTrigger id="order-warehouse" className="h-10 w-full">
          <SelectValue placeholder={placeholder}>
            {warehouses.find(({ id }) => id === value)?.name ?? placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {warehouses.map(({ id, name }) => (
            <SelectItem key={id} value={id} label={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}
