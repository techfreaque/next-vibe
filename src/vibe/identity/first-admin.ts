/**
 * The first administrator of an installation. A person creates it with an own
 * password. Nothing in the app creates one with a password that ships with it.
 */
import "server-only";

import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";

import type { CountryLanguage } from "../core/i18n/core/config";
import { db } from "../database";
import { hashPassword } from "./auth/password";
import { DEFAULT_ADMIN_EMAIL } from "./default-admin-password";
import { identityEnv } from "./env";
import { hasShippedAdminPassword } from "./placeholder-admin";
import { UserRole } from "./roles/enum";
import { sessions } from "./session/db";
import { userRoles, users } from "./user/db";
import {
  freePublicName,
  publicNameColumns,
  retryPublicNameRace,
} from "./user/public-name";

interface AdminLogin {
  id: string;
  email: string;
  password: string;
}

export type FirstAdminResult = "created" | "emailTaken" | "closed";

type Reader = Pick<typeof db, "select">;
type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export class FirstAdminRepository {
  /** True while nobody owns the installation: no administrator, or one the app made with a shipped password. */
  static async isOpen(): Promise<boolean> {
    const { hasAdmin, shipped } = await FirstAdminRepository.readAdmins(db);
    return !hasAdmin || shipped !== undefined;
  }

  /** The caller has checked the one-time code. */
  static async create(login: {
    email: string;
    password: string;
    locale: CountryLanguage;
  }): Promise<FirstAdminResult> {
    const password = await hashPassword(login.password);
    const create = async (tx: DbTransaction): Promise<FirstAdminResult> => {
      // Two people with the same code: the second one finds an owner.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext('vibe-first-admin'))`,
      );
      const { hasAdmin, shipped: target } =
        await FirstAdminRepository.readAdmins(tx);
      if (hasAdmin && !target) {
        return "closed";
      }

      const sameEmail = eq(sql<string>`lower(${users.email})`, login.email);
      const [other] = await tx
        .select({ id: users.id })
        .from(users)
        .where(target ? and(sameEmail, ne(users.id, target.id)) : sameEmail)
        .limit(1);
      if (other) {
        return "emailTaken";
      }

      if (target) {
        await tx
          .update(users)
          .set({
            email: login.email,
            password,
            credentialsChangedAt: sql`now()`,
            emailVerified: true,
          })
          .where(eq(users.id, target.id));
        // Whoever signed in with the shipped password is out.
        await tx.delete(sessions).where(eq(sessions.userId, target.id));
      } else {
        const name = login.email.slice(0, login.email.indexOf("@"));
        const [created] = await tx
          .insert(users)
          .values({
            email: login.email,
            password,
            privateName: name,
            ...publicNameColumns(await freePublicName(tx, name)),
            locale: login.locale,
            emailVerified: true,
          })
          .returning({ id: users.id });
        await tx
          .insert(userRoles)
          .values({ userId: created.id, role: UserRole.ADMIN });
      }
      return "created";
    };
    return retryPublicNameRace(() => db.transaction(create));
  }

  /** Only the seeds made accounts with a shipped password: the placeholder, or the email from the settings. */
  private static async readAdmins(
    database: Reader,
  ): Promise<{ hasAdmin: boolean; shipped: AdminLogin | undefined }> {
    const seeded = [identityEnv.VIBE_ADMIN_USER_EMAIL, DEFAULT_ADMIN_EMAIL];
    const isSeeded = inArray(users.email, seeded);
    const admins = await database
      .select({ id: users.id, email: users.email, password: users.password })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.userId, users.id))
      .where(
        and(
          eq(userRoles.role, UserRole.ADMIN),
          eq(users.isActive, true),
          eq(users.isBanned, false),
        ),
      )
      .orderBy(desc(isSeeded))
      .limit(seeded.length);
    for (const admin of admins) {
      if (
        seeded.includes(admin.email) &&
        (await hasShippedAdminPassword(admin.password))
      ) {
        return { hasAdmin: true, shipped: admin };
      }
    }
    return { hasAdmin: admins.length > 0, shipped: undefined };
  }
}
