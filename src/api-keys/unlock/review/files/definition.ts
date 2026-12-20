/**
 * API unlock review photos (admin, web only) - endpoint definition
 * GET /api-keys/unlock/review/files  the document and selfie of an ID check
 *                                    the user sent to a person instead of
 *                                    Thea, with the account and payment
 *                                    details to compare against. AI tools,
 *                                    MCP, CLI and skills never get them.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { API_UNLOCK_REVIEW_FILE_ALIAS } from "../../constants";
import { API_UNLOCK_ERROR_TYPES } from "../../definition";
import { scopedTranslation } from "../../i18n";

const ApiUnlockReviewFilesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ApiUnlockReviewFilesWidget })),
);

const imageSchema = z.object({
  mime: z.string(),
  /** Base64 of the image bytes. */
  base64: z.string(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["api-keys", "unlock", "review", "files"],
  aliases: [API_UNLOCK_REVIEW_FILE_ALIAS] as const,
  title: "review.files.title",
  titleShort: "review.files.titleShort",
  description: "review.files.description",
  icon: "shield",
  category: "account",
  tags: ["tag"],
  // A person looks at these photos: never an AI tool, MCP, CLI or skill
  // caller. The repository also refuses every non-web platform.
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.CLI_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  fields: customWidgetObject({
    render: ApiUnlockReviewFilesWidget,
    noFormElement: true,
    usage: { request: "data", response: true } as const,
    children: {
      verificationId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "review.files.fields.verificationId.label",
        description: "review.files.fields.verificationId.description",
        schema: z.string().uuid(),
        includeInCacheKey: true,
      }),
      backButton: backButton(scopedTranslation, {
        label: "review.files.backButton",
        icon: "arrow-left",
        variant: "outline",
        usage: { response: true },
      }),
      refundAppealId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "review.files.response.details",
        schema: z.uuid().nullable(),
      }),
      cardDetailsMatch: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "review.files.response.details",
        schema: z.boolean().nullable(),
      }),
      document: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "review.files.response.document",
        schema: imageSchema.nullable(),
      }),
      selfie: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "review.files.response.selfie",
        schema: imageSchema.nullable(),
      }),
      /** Account, code, duplicate-file and card payment lines (English, ops). */
      details: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "review.files.response.details",
        schema: z.array(z.string()),
      }),
    },
  }),
  errorTypes: API_UNLOCK_ERROR_TYPES,
  successTypes: {
    title: "review.files.success.title",
    description: "review.files.success.description",
  },
  examples: {
    requests: {
      default: { verificationId: "00000000-0000-0000-0000-000000000000" },
    },
    responses: {
      default: {
        refundAppealId: null,
        cardDetailsMatch: null,
        document: {
          mime: "image/png",
          base64:
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==",
        },
        selfie: null,
        details: [
          "Account: buyer@example.com (name on account: Alex Example), created 2026-12-01, user 00000000-0000-0000-0000-000000000001",
        ],
      },
    },
  },
});

const apiUnlockReviewFilesEndpoints = { GET } as const;
export default apiUnlockReviewFilesEndpoints;

export type ApiUnlockReviewFilesGetResponseOutput =
  typeof GET.types.ResponseOutput;
