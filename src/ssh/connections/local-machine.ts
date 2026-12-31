import "server-only";

import { and, eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { db } from "next-vibe/database";
import { VibeMode } from "next-vibe/env/env-util";

import { sshConnections } from "../db";
import { SshAuthType } from "../enum";
import { sshEnv } from "../env";
import { ensureDefaultMount } from "./mounts-bootstrap";

/** The name this computer starts with. */
export const LOCAL_MACHINE_LABEL = "Local Machine";

/**
 * Whether admins and their agents reach the computer this server runs on. On a
 * cloud installation that computer holds everybody's data and all keys.
 */
export function isLocalMachineOffered(): boolean {
  return (
    sshEnv.SSH_LOCAL_MACHINE ?? coreEnv.NEXT_PUBLIC_VIBE_MODE !== VibeMode.CLOUD
  );
}

/** The saved entry of this computer, made at its first use. */
export async function ensureLocalMachine(
  userId: string,
): Promise<typeof sshConnections.$inferSelect | null> {
  if (!isLocalMachineOffered()) {
    return null;
  }
  const [saved] = await db
    .select()
    .from(sshConnections)
    .where(
      and(
        eq(sshConnections.userId, userId),
        eq(sshConnections.authType, SshAuthType.LOCAL),
      ),
    )
    .limit(1);
  const local = saved ?? (await saveLocalMachine(userId));
  if (local) {
    await ensureDefaultMount(local.id, userId);
  }
  return local;
}

async function saveLocalMachine(
  userId: string,
): Promise<typeof sshConnections.$inferSelect | null> {
  const [standard] = await db
    .select({ id: sshConnections.id })
    .from(sshConnections)
    .where(
      and(
        eq(sshConnections.userId, userId),
        eq(sshConnections.isDefault, true),
      ),
    )
    .limit(1);
  const [made] = await db
    .insert(sshConnections)
    .values({
      userId,
      label: LOCAL_MACHINE_LABEL,
      host: "localhost",
      port: 0,
      username: process.env["USER"] ?? "local",
      authType: SshAuthType.LOCAL,
      encryptedSecret: "",
      isDefault: !standard,
      notes: "Built-in local shell - no SSH credentials needed",
    })
    .returning();
  return made ?? null;
}
