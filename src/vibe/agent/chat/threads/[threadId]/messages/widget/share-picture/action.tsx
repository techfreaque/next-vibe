"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { supportsPictures } from "next-vibe/ui/components/picture-frame";
import { useWidgetValue } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, lazy, type ReactNode, Suspense, useState } from "react";

import type messagesDefinition from "../../definition";
import { scopedTranslation } from "./i18n";

const SharePictureDialog = lazy(() =>
  import("./dialog").then((module) => ({ default: module.SharePictureDialog })),
);

interface SharePictureActionProps {
  messageId: string;
  threadId: string;
  rootFolderId: DefaultFolderId | null;
  locale: CountryLanguage;
  /** The control in the look of the view it stands in. */
  children: (control: { label: string; open: () => void }) => ReactNode;
}

/** "Share as picture" for one answer, wherever its actions are shown. */
export function SharePictureAction({
  children,
  ...answer
}: SharePictureActionProps): JSX.Element | null {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = scopedTranslation.scopedT(answer.locale);
  if (!supportsPictures) {
    return null;
  }
  return (
    <>
      {children({ label: t("title"), open: () => setIsOpen(true) })}
      {isOpen && <OpenPicture {...answer} onClose={() => setIsOpen(false)} />}
    </>
  );
}

/** Reads the thread only while the dialog is open. */
function OpenPicture(
  props: Omit<SharePictureActionProps, "children"> & { onClose: () => void },
): JSX.Element {
  const data = useWidgetValue<typeof messagesDefinition.GET>();
  return (
    <Suspense>
      <SharePictureDialog {...props} messages={data?.messages ?? []} />
    </Suspense>
  );
}
