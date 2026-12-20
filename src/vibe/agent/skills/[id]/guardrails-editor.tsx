"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { useState } from "react";

import type { SkillToolGuardrails } from "../db";
import { scopedTranslation } from "./i18n";

interface SkillGuardrailsEditorProps {
  value: SkillToolGuardrails | null;
  onChange: (value: SkillToolGuardrails | null) => void;
  locale: CountryLanguage;
}

function normalizeGuardrails(
  next: SkillToolGuardrails,
): SkillToolGuardrails | null {
  const cleaned: SkillToolGuardrails = {
    ...(next.forbiddenTools && next.forbiddenTools.length > 0
      ? { forbiddenTools: next.forbiddenTools }
      : {}),
    ...(next.forbiddenArgPatterns && next.forbiddenArgPatterns.length > 0
      ? { forbiddenArgPatterns: next.forbiddenArgPatterns }
      : {}),
    ...(next.requiredOrder && next.requiredOrder.length > 0
      ? { requiredOrder: next.requiredOrder }
      : {}),
    ...(next.protectedPaths && next.protectedPaths.length > 0
      ? { protectedPaths: next.protectedPaths }
      : {}),
    ...(next.verbatimFragments && next.verbatimFragments.length > 0
      ? { verbatimFragments: next.verbatimFragments }
      : {}),
  };
  return Object.keys(cleaned).length > 0 ? cleaned : null;
}

export function SkillGuardrailsEditor({
  value,
  onChange,
  locale,
}: SkillGuardrailsEditorProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const current: SkillToolGuardrails = value ?? {};

  // Forbidden tool draft
  const [forbiddenToolId, setForbiddenToolId] = useState("");
  const [forbiddenReason, setForbiddenReason] = useState("");

  // Forbidden arg pattern draft
  const [patternToolId, setPatternToolId] = useState("*");
  const [patternField, setPatternField] = useState("");
  const [patternValue, setPatternValue] = useState("");
  const [patternReason, setPatternReason] = useState("");

  // Required order draft
  const [orderToolId, setOrderToolId] = useState("");
  const [orderMustFollow, setOrderMustFollow] = useState("");
  const [orderReason, setOrderReason] = useState("");

  // Protected Cortex path draft
  const [protectedPrefix, setProtectedPrefix] = useState("");
  const [protectedMode, setProtectedMode] = useState<"block" | "confirm">(
    "block",
  );
  const [protectedReason, setProtectedReason] = useState("");

  // Verbatim fragment draft
  const [verbatimLabel, setVerbatimLabel] = useState("");
  const [verbatimFragment, setVerbatimFragment] = useState("");
  const [verbatimToolIds, setVerbatimToolIds] = useState("");

  const addForbiddenTool = (): void => {
    const toolId = forbiddenToolId.trim();
    if (!toolId) {
      return;
    }
    const nextList = [
      ...(current.forbiddenTools ?? []),
      {
        toolId,
        ...(forbiddenReason.trim() ? { reason: forbiddenReason.trim() } : {}),
      },
    ];
    onChange(normalizeGuardrails({ ...current, forbiddenTools: nextList }));
    setForbiddenToolId("");
    setForbiddenReason("");
  };

  const removeForbiddenTool = (index: number): void => {
    const nextList = (current.forbiddenTools ?? []).filter(
      (rule, i) => Boolean(rule) && i !== index,
    );
    onChange(normalizeGuardrails({ ...current, forbiddenTools: nextList }));
  };

  const addArgPattern = (): void => {
    const toolId = patternToolId.trim() || "*";
    const pattern = patternValue.trim();
    if (!pattern) {
      return;
    }
    const nextList = [
      ...(current.forbiddenArgPatterns ?? []),
      {
        toolId,
        ...(patternField.trim() ? { field: patternField.trim() } : {}),
        pattern,
        ...(patternReason.trim() ? { reason: patternReason.trim() } : {}),
      },
    ];
    onChange(
      normalizeGuardrails({ ...current, forbiddenArgPatterns: nextList }),
    );
    setPatternField("");
    setPatternValue("");
    setPatternReason("");
  };

  const removeArgPattern = (index: number): void => {
    const nextList = (current.forbiddenArgPatterns ?? []).filter(
      (rule, i) => Boolean(rule) && i !== index,
    );
    onChange(
      normalizeGuardrails({ ...current, forbiddenArgPatterns: nextList }),
    );
  };

  const addRequiredOrder = (): void => {
    const toolId = orderToolId.trim();
    const mustFollow = orderMustFollow.trim();
    if (!toolId || !mustFollow) {
      return;
    }
    const nextList = [
      ...(current.requiredOrder ?? []),
      {
        toolId,
        mustFollow,
        ...(orderReason.trim() ? { reason: orderReason.trim() } : {}),
      },
    ];
    onChange(normalizeGuardrails({ ...current, requiredOrder: nextList }));
    setOrderToolId("");
    setOrderMustFollow("");
    setOrderReason("");
  };

  const removeRequiredOrder = (index: number): void => {
    const nextList = (current.requiredOrder ?? []).filter(
      (rule, i) => Boolean(rule) && i !== index,
    );
    onChange(normalizeGuardrails({ ...current, requiredOrder: nextList }));
  };

  const addProtectedPath = (): void => {
    const pathPrefix = protectedPrefix.trim();
    if (!pathPrefix) {
      return;
    }
    const nextList = [
      ...(current.protectedPaths ?? []),
      {
        pathPrefix,
        mode: protectedMode,
        ...(protectedReason.trim() ? { reason: protectedReason.trim() } : {}),
      },
    ];
    onChange(normalizeGuardrails({ ...current, protectedPaths: nextList }));
    setProtectedPrefix("");
    setProtectedReason("");
  };

  const removeProtectedPath = (index: number): void => {
    const nextList = (current.protectedPaths ?? []).filter(
      (rule, i) => Boolean(rule) && i !== index,
    );
    onChange(normalizeGuardrails({ ...current, protectedPaths: nextList }));
  };

  const addVerbatimFragment = (): void => {
    const fragment = verbatimFragment;
    if (!fragment.trim()) {
      return;
    }
    const parsedToolIds = verbatimToolIds
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const nextList = [
      ...(current.verbatimFragments ?? []),
      {
        ...(verbatimLabel.trim() ? { label: verbatimLabel.trim() } : {}),
        fragment,
        ...(parsedToolIds.length > 0 ? { toolIds: parsedToolIds } : {}),
      },
    ];
    onChange(normalizeGuardrails({ ...current, verbatimFragments: nextList }));
    setVerbatimLabel("");
    setVerbatimFragment("");
    setVerbatimToolIds("");
  };

  const removeVerbatimFragment = (index: number): void => {
    const nextList = (current.verbatimFragments ?? []).filter(
      (rule, i) => Boolean(rule) && i !== index,
    );
    onChange(normalizeGuardrails({ ...current, verbatimFragments: nextList }));
  };

  const totalRules =
    (current.forbiddenTools?.length ?? 0) +
    (current.forbiddenArgPatterns?.length ?? 0) +
    (current.requiredOrder?.length ?? 0) +
    (current.protectedPaths?.length ?? 0) +
    (current.verbatimFragments?.length ?? 0);

  return (
    <Div
      className="flex flex-col gap-4 rounded-lg border border-border/60 bg-muted/15 p-4"
      data-testid="skill-guardrails-editor"
    >
      <Div className="flex items-center justify-between gap-2">
        <Div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          <Span className="text-sm font-semibold">
            {t("patch.toolGuardrails.label")}
          </Span>
        </Div>
        <Badge variant="outline" className="text-xs font-mono">
          {totalRules}
        </Badge>
      </Div>
      <Span className="text-xs text-muted-foreground">
        {t("patch.toolGuardrails.description")}
      </Span>

      {/* 1. Forbidden Tools */}
      <Div className="flex flex-col gap-2 pt-2 border-t border-border/40">
        <Span className="text-xs font-medium">
          {t("patch.toolGuardrails.forbiddenTools.title")}
        </Span>
        {(current.forbiddenTools ?? []).map((rule, idx) => (
          <Div
            key={`${rule.toolId}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-md border border-border/50 bg-background/60 px-2.5 py-1.5 text-xs"
            data-testid={`guardrail-forbidden-tool-${idx}`}
          >
            <Div className="flex items-center gap-2 min-w-0">
              <Badge variant="destructive" className="text-[11px] font-mono">
                {rule.toolId}
              </Badge>
              {rule.reason && (
                <Span className="text-muted-foreground truncate">
                  {rule.reason}
                </Span>
              )}
            </Div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => removeForbiddenTool(idx)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Div>
        ))}
        <Div className="grid grid-cols-12 gap-2">
          <Input
            className="col-span-5 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.forbiddenTools.toolPlaceholder",
            )}
            value={forbiddenToolId}
            onChange={(e) => setForbiddenToolId(e.target.value)}
            data-testid="guardrail-forbidden-tool-input"
          />
          <Input
            className="col-span-5 h-8 text-xs"
            placeholder={t("patch.toolGuardrails.reasonPlaceholder")}
            value={forbiddenReason}
            onChange={(e) => setForbiddenReason(e.target.value)}
            data-testid="guardrail-forbidden-tool-reason"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="col-span-2 h-8 text-xs"
            onClick={addForbiddenTool}
            data-testid="guardrail-forbidden-tool-add"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </Div>
      </Div>

      {/* 2. Forbidden Argument Patterns */}
      <Div className="flex flex-col gap-2 pt-2 border-t border-border/40">
        <Span className="text-xs font-medium">
          {t("patch.toolGuardrails.forbiddenArgPatterns.title")}
        </Span>
        {(current.forbiddenArgPatterns ?? []).map((rule, idx) => (
          <Div
            key={`${rule.toolId}-${rule.pattern}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-md border border-border/50 bg-background/60 px-2.5 py-1.5 text-xs"
            data-testid={`guardrail-arg-pattern-${idx}`}
          >
            <Div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Badge variant="outline" className="text-[11px] font-mono">
                {rule.toolId}
              </Badge>
              {rule.field && (
                <Span className="font-mono text-muted-foreground">
                  {rule.field}
                </Span>
              )}
              <Badge variant="destructive" className="text-[11px] font-mono">
                {rule.pattern}
              </Badge>
              {rule.reason && (
                <Span className="text-muted-foreground truncate">
                  {rule.reason}
                </Span>
              )}
            </Div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 shrink-0"
              onClick={() => removeArgPattern(idx)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Div>
        ))}
        <Div className="grid grid-cols-12 gap-2">
          <Input
            className="col-span-3 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.forbiddenArgPatterns.toolPlaceholder",
            )}
            value={patternToolId}
            onChange={(e) => setPatternToolId(e.target.value)}
            data-testid="guardrail-pattern-tool-input"
          />
          <Input
            className="col-span-3 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.forbiddenArgPatterns.fieldPlaceholder",
            )}
            value={patternField}
            onChange={(e) => setPatternField(e.target.value)}
            data-testid="guardrail-pattern-field-input"
          />
          <Input
            className="col-span-4 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.forbiddenArgPatterns.patternPlaceholder",
            )}
            value={patternValue}
            onChange={(e) => setPatternValue(e.target.value)}
            data-testid="guardrail-pattern-value-input"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="col-span-2 h-8 text-xs"
            onClick={addArgPattern}
            data-testid="guardrail-pattern-add"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </Div>
      </Div>

      {/* 3. Required Tool Order */}
      <Div className="flex flex-col gap-2 pt-2 border-t border-border/40">
        <Span className="text-xs font-medium">
          {t("patch.toolGuardrails.requiredOrder.title")}
        </Span>
        {(current.requiredOrder ?? []).map((rule, idx) => (
          <Div
            key={`${rule.toolId}-${rule.mustFollow}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-md border border-border/50 bg-background/60 px-2.5 py-1.5 text-xs"
            data-testid={`guardrail-order-${idx}`}
          >
            <Div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Badge variant="outline" className="text-[11px] font-mono">
                {rule.toolId}
              </Badge>
              <Span className="text-muted-foreground">
                {t("patch.toolGuardrails.requiredOrder.afterLabel")}
              </Span>
              <Badge variant="secondary" className="text-[11px] font-mono">
                {rule.mustFollow}
              </Badge>
            </Div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 shrink-0"
              onClick={() => removeRequiredOrder(idx)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Div>
        ))}
        <Div className="grid grid-cols-12 gap-2">
          <Input
            className="col-span-5 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.requiredOrder.toolPlaceholder",
            )}
            value={orderToolId}
            onChange={(e) => setOrderToolId(e.target.value)}
            data-testid="guardrail-order-tool-input"
          />
          <Input
            className="col-span-5 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.requiredOrder.mustFollowPlaceholder",
            )}
            value={orderMustFollow}
            onChange={(e) => setOrderMustFollow(e.target.value)}
            data-testid="guardrail-order-must-follow-input"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="col-span-2 h-8 text-xs"
            onClick={addRequiredOrder}
            data-testid="guardrail-order-add"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </Div>
      </Div>

      {/* 4. Protected Cortex Paths */}
      <Div className="flex flex-col gap-2 pt-2 border-t border-border/40">
        <Div className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
          <Span className="text-xs font-medium">
            {t("patch.toolGuardrails.protectedPaths.title")}
          </Span>
        </Div>
        {(current.protectedPaths ?? []).map((rule, idx) => (
          <Div
            key={`${rule.pathPrefix}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-md border border-border/50 bg-background/60 px-2.5 py-1.5 text-xs"
            data-testid={`guardrail-protected-path-${idx}`}
          >
            <Div className="flex items-center gap-2 min-w-0">
              <Span className="font-mono truncate">{rule.pathPrefix}</Span>
              <Badge
                variant={rule.mode === "block" ? "destructive" : "secondary"}
                className="text-[11px]"
              >
                {rule.mode === "block"
                  ? t("patch.toolGuardrails.protectedPaths.modeBlock")
                  : t("patch.toolGuardrails.protectedPaths.modeConfirm")}
              </Badge>
            </Div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 shrink-0"
              onClick={() => removeProtectedPath(idx)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Div>
        ))}
        <Div className="grid grid-cols-12 gap-2">
          <Input
            className="col-span-6 h-8 text-xs font-mono"
            placeholder={t(
              "patch.toolGuardrails.protectedPaths.pathPlaceholder",
            )}
            value={protectedPrefix}
            onChange={(e) => setProtectedPrefix(e.target.value)}
            data-testid="guardrail-protected-path-input"
          />
          <Div className="col-span-4 flex items-center gap-1">
            <Button
              type="button"
              variant={protectedMode === "block" ? "destructive" : "outline"}
              size="sm"
              className="flex-1 h-8 text-xs px-2"
              onClick={() => setProtectedMode("block")}
              data-testid="guardrail-protected-mode-block"
            >
              {t("patch.toolGuardrails.protectedPaths.modeBlock")}
            </Button>
            <Button
              type="button"
              variant={protectedMode === "confirm" ? "secondary" : "outline"}
              size="sm"
              className="flex-1 h-8 text-xs px-2"
              onClick={() => setProtectedMode("confirm")}
              data-testid="guardrail-protected-mode-confirm"
            >
              {t("patch.toolGuardrails.protectedPaths.modeConfirm")}
            </Button>
          </Div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="col-span-2 h-8 text-xs"
            onClick={addProtectedPath}
            data-testid="guardrail-protected-path-add"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </Div>
      </Div>

      {/* 5. Verbatim Fragments */}
      <Div className="flex flex-col gap-2 pt-2 border-t border-border/40">
        <Span className="text-xs font-medium">
          {t("patch.toolGuardrails.verbatimFragments.title")}
        </Span>
        {(current.verbatimFragments ?? []).map((rule, idx) => (
          <Div
            key={`${rule.label ?? "frag"}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-md border border-border/50 bg-background/60 px-2.5 py-1.5 text-xs"
            data-testid={`guardrail-verbatim-${idx}`}
          >
            <Div className="flex flex-col gap-0.5 min-w-0">
              {rule.label && <Span className="font-medium">{rule.label}</Span>}
              <Span className="font-mono text-muted-foreground truncate">
                {rule.fragment}
              </Span>
            </Div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 shrink-0"
              onClick={() => removeVerbatimFragment(idx)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Div>
        ))}
        <Div className="flex flex-col gap-2">
          <Div className="grid grid-cols-12 gap-2">
            <Input
              className="col-span-6 h-8 text-xs"
              placeholder={t(
                "patch.toolGuardrails.verbatimFragments.labelPlaceholder",
              )}
              value={verbatimLabel}
              onChange={(e) => setVerbatimLabel(e.target.value)}
              data-testid="guardrail-verbatim-label-input"
            />
            <Input
              className="col-span-6 h-8 text-xs font-mono"
              placeholder={t(
                "patch.toolGuardrails.verbatimFragments.toolsPlaceholder",
              )}
              value={verbatimToolIds}
              onChange={(e) => setVerbatimToolIds(e.target.value)}
              data-testid="guardrail-verbatim-tools-input"
            />
          </Div>
          <Div className="flex gap-2">
            <Textarea
              className="flex-1 min-h-[56px] text-xs font-mono"
              placeholder={t(
                "patch.toolGuardrails.verbatimFragments.fragmentPlaceholder",
              )}
              value={verbatimFragment}
              onChange={(e) => setVerbatimFragment(e.target.value)}
              data-testid="guardrail-verbatim-fragment-input"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-8 px-3 self-end text-xs"
              onClick={addVerbatimFragment}
              data-testid="guardrail-verbatim-add"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </Div>
        </Div>
      </Div>
    </Div>
  );
}
