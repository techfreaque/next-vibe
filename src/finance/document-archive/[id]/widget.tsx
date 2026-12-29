"use client";

import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import definition from "./definition";
import { ArchiveEvidence } from "./shared/evidence";

export function ArchiveRecordWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("original.title")}
        state={{ kind: "loading", label: t("original.title") }}
      />
    );
  }
  return (
    <AdminRecordDetail
      wideBody
      title={data.original.filename}
      subtitle={data.original.billNumber}
    >
      <ArchiveEvidence
        data={data}
        onNext={(before) =>
          navigation.replace(definition.GET, {
            urlPathParams: { id: data.original.id },
            data: { before },
          })
        }
      />
    </AdminRecordDetail>
  );
}
