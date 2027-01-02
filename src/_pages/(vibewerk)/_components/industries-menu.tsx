"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Link } from "next-vibe/ui/components/link";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

/** Every entry of the menu, one that opens a list included. */
export const MENU_ITEM =
  "inline-flex min-h-11 items-center text-sm font-medium underline-offset-8 hover:underline sm:text-base";

/** Everybody finds the page of their own trade in the menu. */
export function IndustriesMenu({
  label,
  items,
  className,
}: {
  label: string;
  items: readonly { href: string; label: string }[];
  /** The list opens outside the page: it needs the colours of the site. */
  className?: string;
}): JSX.Element {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            MENU_ITEM,
            "h-auto gap-1 rounded-none p-0 hover:bg-transparent",
          )}
        >
          {label}
          <ChevronDown className="size-4 max-sm:hidden" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className={cn("min-w-48", className)}>
        {items.map((item) => (
          <DropdownMenuItem key={item.href} asChild>
            <Link
              href={item.href}
              className="flex min-h-11 cursor-pointer items-center px-3 text-base"
            >
              {item.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
