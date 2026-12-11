/**
 * Custom field values of one record: read with the field definitions, and
 * save checked against them. Exported for the bulk edits of the lists.
 */

import "server-only";

import type { CustomColumnValues } from "next-vibe/core/definition/custom-columns";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CustomFieldEntityValue } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  CUSTOM_FIELD_EDIT_ROLE,
  CUSTOM_FIELD_MANAGE_ROLE,
  hasCustomFieldRole,
  loadFieldDefinitions,
  loadRecordValues,
  mergeFieldValues,
  recordInCompany,
  requireCustomFieldRole,
  toCustomColumn,
  writeRecordValues,
} from "../repository";
import type {
  CustomFieldValuesRequestOutput,
  CustomFieldValuesResponseOutput,
} from "./definition";

export class CustomFieldValuesRepository {
  static async read(
    data: CustomFieldValuesRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CustomFieldValuesResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await requireCustomFieldRole(
        userId,
        data.companyId,
        null,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      if (
        !(await recordInCompany(data.entity, data.recordId, data.companyId))
      ) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const definitions = await loadFieldDefinitions(
        data.companyId,
        data.entity,
      );
      const stored =
        (
          await loadRecordValues(data.companyId, data.entity, [data.recordId])
        ).get(data.recordId) ?? {};
      const keys = new Set(definitions.map(({ key }) => key));
      return success({
        record: {
          companyId: data.companyId,
          entity: data.entity,
          recordId: data.recordId,
        },
        canEdit: await hasCustomFieldRole(
          userId,
          data.companyId,
          CUSTOM_FIELD_EDIT_ROLE,
          logger,
          locale,
        ),
        canManage: await hasCustomFieldRole(
          userId,
          data.companyId,
          CUSTOM_FIELD_MANAGE_ROLE,
          logger,
          locale,
        ),
        fields: definitions.map((row) => ({
          ...toCustomColumn(row),
          required: row.required,
        })),
        values: Object.fromEntries(
          Object.entries(stored).filter(([key]) => keys.has(key)),
        ),
      });
    } catch (error) {
      logger.error("Failed to read custom field values", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Saves the submitted values of one record (keys not submitted keep their
   * value). Members and up; the record must belong to the company.
   */
  static async save(
    params: {
      companyId: string;
      entity: typeof CustomFieldEntityValue;
      recordId: string;
      values: CustomColumnValues;
    },
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ saved: CustomColumnValues }>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await requireCustomFieldRole(
        userId,
        params.companyId,
        CUSTOM_FIELD_EDIT_ROLE,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      if (
        !(await recordInCompany(
          params.entity,
          params.recordId,
          params.companyId,
        ))
      ) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const definitions = await loadFieldDefinitions(
        params.companyId,
        params.entity,
      );
      const current =
        (
          await loadRecordValues(params.companyId, params.entity, [
            params.recordId,
          ])
        ).get(params.recordId) ?? {};
      const merged = mergeFieldValues(
        definitions,
        current,
        params.values,
        locale,
      );
      if (!merged.success) {
        return merged;
      }
      await writeRecordValues(
        params.companyId,
        params.entity,
        params.recordId,
        merged.data,
        userId,
      );
      logger.info("Custom field values saved", {
        entity: params.entity,
        recordId: params.recordId,
      });
      return success({ saved: merged.data });
    } catch (error) {
      logger.error("Failed to save custom field values", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
