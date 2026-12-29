/**
 * Employee Create Repository
 * OWNER/ADMIN add employees; private fields are stored as given.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { hrEmployees } from "../../db";
import { EmploymentType } from "../../enum";
import { hrServerError, requireHrMember } from "../../shared/access";
import { prepareEmployeeValues } from "../shared/write";
import type {
  EmployeeCreateRequestOutput,
  EmployeeCreateResponseOutput,
} from "./definition";

export class EmployeeCreateRepository {
  static async createEmployee(
    data: EmployeeCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EmployeeCreateResponseOutput>> {
    try {
      const member = await requireHrMember(
        userId,
        data.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      return await db.transaction(async (tx) => {
        const prepared = await prepareEmployeeValues(
          tx,
          data.companyId,
          null,
          data,
          locale,
        );
        if (!prepared.success) {
          return prepared;
        }
        const values = prepared.data;
        const [created] = await tx
          .insert(hrEmployees)
          .values({
            ...values,
            companyId: data.companyId,
            name: data.name.trim(),
            employmentType: values.employmentType ?? EmploymentType.FULL_TIME,
          })
          .returning({
            id: hrEmployees.id,
            companyId: hrEmployees.companyId,
            name: hrEmployees.name,
            jobTitle: hrEmployees.jobTitle,
            isActive: hrEmployees.isActive,
          });
        if (!created) {
          return hrServerError(locale);
        }
        logger.info("Employee created", {
          employeeId: created.id,
          companyId: data.companyId,
        });
        return success({ employee: created });
      });
    } catch (error) {
      logger.error("Failed to create employee", parseError(error));
      return hrServerError(locale);
    }
  }
}
