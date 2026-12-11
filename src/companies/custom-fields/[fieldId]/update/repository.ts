/**
 * Custom field update: rename, change choices, order, list column, archive.
 * The key stays, so stored values keep belonging to the field.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  customFieldDefinitions,
  type NewCustomFieldDefinition,
} from "../../db";
import { CustomFieldType } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  cleanOptions,
  CUSTOM_FIELD_MANAGE_ROLE,
  requireCustomFieldRole,
} from "../../repository";
import type {
  CustomFieldUpdateRequestOutput,
  CustomFieldUpdateResponseOutput,
} from "./definition";

export class CustomFieldUpdateRepository {
  static async update(
    fieldId: string,
    data: CustomFieldUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CustomFieldUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [field] = await db
        .select()
        .from(customFieldDefinitions)
        .where(eq(customFieldDefinitions.id, fieldId))
        .limit(1);
      if (!field) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await requireCustomFieldRole(
        userId,
        field.companyId,
        null,
        logger,
        locale,
      );
      if (!member.success) {
        // Other companies' fields stay invisible.
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const manager = await requireCustomFieldRole(
        userId,
        field.companyId,
        CUSTOM_FIELD_MANAGE_ROLE,
        logger,
        locale,
      );
      if (!manager.success) {
        return manager;
      }
      const patch: Partial<NewCustomFieldDefinition> & { updatedAt: Date } = {
        updatedAt: new Date(),
      };
      if (data.label !== undefined) {
        const label = data.label.trim();
        const others = await db
          .select({ label: customFieldDefinitions.label })
          .from(customFieldDefinitions)
          .where(
            and(
              eq(customFieldDefinitions.companyId, field.companyId),
              eq(customFieldDefinitions.entity, field.entity),
              ne(customFieldDefinitions.id, field.id),
            ),
          );
        const clash = others.some(
          (other) => other.label.toLowerCase() === label.toLowerCase(),
        );
        if (clash) {
          return fail({
            message: t("errors.conflict.title"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        patch.label = label;
      }
      if (data.optionsText !== undefined) {
        if (field.fieldType === CustomFieldType.CHOICE) {
          const options = cleanOptions(data.optionsText.split("\n"));
          if (options.length === 0) {
            return fail({
              message: t("errors.optionsRequired"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          patch.options = options;
        }
      }
      if (data.required !== undefined) {
        patch.required = data.required;
      }
      if (data.showInList !== undefined) {
        patch.showInList = data.showInList;
      }
      if (data.position !== undefined) {
        patch.position = data.position;
      }
      if (data.isActive !== undefined) {
        patch.isActive = data.isActive;
      }
      const [row] = await db
        .update(customFieldDefinitions)
        .set(patch)
        .where(eq(customFieldDefinitions.id, field.id))
        .returning({
          id: customFieldDefinitions.id,
          label: customFieldDefinitions.label,
        });
      if (!row) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Custom field updated", { fieldId: row.id });
      return success({ id: row.id, savedLabel: row.label });
    } catch (error) {
      logger.error("Failed to update a custom field", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
