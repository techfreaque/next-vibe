"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetIsInteractive } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";
import { useState } from "react";

export function VideoActionDialog({
  title,
  description,
  label,
  icon,
  compact = false,
  className,
  children,
}: {
  title: string;
  description: string;
  label: string;
  icon: JSX.Element;
  compact?: boolean;
  className?: string;
  children: ReactNode;
}): JSX.Element | null {
  const interactive = useWidgetIsInteractive();
  const [open, setOpen] = useState(false);
  if (!interactive) {
    return null;
  }

  return (
    <>
      <Button
        type="button"
        variant={compact ? "ghost" : "secondary"}
        size={compact ? "unset" : "sm"}
        className={cn(compact ? undefined : "gap-1.5", className)}
        title={description}
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        {icon}
        {!compact && <Span>{label}</Span>}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-[560px]">
          <DialogHeader className="sr-only">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {open && children}
        </DialogContent>
      </Dialog>
    </>
  );
}
