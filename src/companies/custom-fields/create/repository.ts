/**
 * Custom field create: owners and admins add a field to a record type.
 */

import "server-only";

import { and, count, eq, max } from "drizzle-orm";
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

import { customFieldDefinitions } from "../db";
import { CUSTOM_FIELDS_MAX_PER_ENTITY, CustomFieldType } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  cleanOptions,
  CUSTOM_FIELD_MANAGE_ROLE,
  customFieldKey,
  requireCustomFieldRole,
} from "../repository";
import type {
  CustomFieldCreateRequestOutput,
  CustomFieldCreateResponseOutput,
} from "./definition";

export class CustomFieldCreateRepository {
  static async create(
    data: CustomFieldCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CustomFieldCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await requireCustomFieldRole(
        userId,
        data.companyId,
        CUSTOM_FIELD_MANAGE_ROLE,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const options =
        data.fieldType === CustomFieldType.CHOICE
          ? cleanOptions(data.optionsText?.split("\n"))
          : [];
      if (data.fieldType === CustomFieldType.CHOICE && options.length === 0) {
        return fail({
          message: t("errors.optionsRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const scope = and(
        eq(customFieldDefinitions.companyId, data.companyId),
        eq(customFieldDefinitions.entity, data.entity),
      );
      const existing = await db
        .select({
          key: customFieldDefinitions.key,
          label: customFieldDefinitions.label,
        })
        .from(customFieldDefinitions)
        .where(scope);
      if (existing.length >= CUSTOM_FIELDS_MAX_PER_ENTITY) {
        return fail({
          message: t("errors.tooManyFields", {
            max: CUSTOM_FIELDS_MAX_PER_ENTITY,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const label = data.label.trim();
      if (
        existing.some((row) => row.label.toLowerCase() === label.toLowerCase())
      ) {
        return fail({
          message: t("errors.conflict.title"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [last] = await db
        .select({ position: max(customFieldDefinitions.position), n: count() })
        .from(customFieldDefinitions)
        .where(scope);
      const [row] = await db
        .insert(customFieldDefinitions)
        .values({
          companyId: data.companyId,
          entity: data.entity,
          key: customFieldKey(
            label,
            existing.map(({ key }) => key),
          ),
          label,
          fieldType: data.fieldType,
          options,
          required: data.required,
          showInList: data.showInList,
          position: last?.n ? (last.position ?? 0) + 1 : 0,
          createdByUserId: userId,
        })
        .returning({
          id: customFieldDefinitions.id,
          key: customFieldDefinitions.key,
          label: customFieldDefinitions.label,
        });
      if (!row) {
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Custom field created", {
        fieldId: row.id,
        entity: data.entity,
      });
      return success({ id: row.id, key: row.key, savedLabel: row.label });
    } catch (error) {
      logger.error("Failed to create a custom field", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
