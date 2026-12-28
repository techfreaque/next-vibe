"use client";

/**
 * Interactive islands of the skill landing page: share & earn, add to my
 * skills. Everything else on the page is static markup.
 *
 * The shared dialogs read user + logger from the widget context, so the
 * islands run inside a small widget context built for the skill GET endpoint.
 */

import skillDefinitions from "next-vibe/agent/skills/[id]/definition";
import { ShareSkillDialog } from "next-vibe/agent/skills/[id]/share-skill";
import type { FavoriteCreateRequestOutput } from "next-vibe/agent/skills/favorites/create/definition";
import { useFavoriteCreate } from "next-vibe/agent/skills/favorites/create/hooks";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Check } from "next-vibe/ui/components/icons/Check";
import { DollarSign } from "next-vibe/ui/components/icons/DollarSign";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { WidgetIsland } from "next-vibe/unified-ui/_shared/widget-island";
import { type ComponentProps, type JSX, useState } from "react";

import { scopedTranslation } from "./i18n";
import { LANDING_ACTION_CLASS } from "./landing-action-style";

/** Widget context for one interactive island. */
export function SkillIsland(
  props: Omit<ComponentProps<typeof WidgetIsland>, "endpoint">,
): JSX.Element {
  return <WidgetIsland endpoint={skillDefinitions.GET} {...props} />;
}

export function ShareEarnAction({
  locale,
  user,
  platform,
  skillId,
  skillName,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  skillId: string;
  skillName: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [open, setOpen] = useState(false);
  return (
    <SkillIsland locale={locale} user={user} platform={platform}>
      <Button
        variant="ghost"
        size="sm"
        className={LANDING_ACTION_CLASS}
        onClick={() => setOpen(true)}
      >
        <DollarSign className="h-4 w-4" />
        {t("actions.shareEarn")}
      </Button>
      <ShareSkillDialog
        skillId={skillId}
        skillName={skillName}
        locale={locale}
        open={open}
        onOpenChange={setOpen}
      />
    </SkillIsland>
  );
}

/** Signed-in only: save this skill (variant) to the user's chat skills. */
export function AddToSkillsAction({
  locale,
  user,
  data,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  data: FavoriteCreateRequestOutput;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const { addFavorite, isLoading } = useFavoriteCreate(user, logger);
  const [state, setState] = useState<"idle" | "added" | "failed">("idle");

  const handleAdd = (): void => {
    void addFavorite(data)
      .then((id) => {
        setState(id ? "added" : "failed");
        return undefined;
      })
      .catch((error: Error) => {
        logger.error("Skill page: add to my skills failed", parseError(error), {
          page: "skill",
          skillId: data.skillId,
        });
        setState("failed");
      });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className={LANDING_ACTION_CLASS}
      onClick={handleAdd}
      disabled={isLoading || state === "added"}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : state === "added" ? (
        <Check className="h-4 w-4 text-success" />
      ) : (
        <Plus className="h-4 w-4" />
      )}
      {state === "added"
        ? t("actions.added")
        : state === "failed"
          ? t("actions.addFailed")
          : t("actions.addToSkills")}
    </Button>
  );
}
