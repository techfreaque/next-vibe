import { createHmac } from "node:crypto";

import { expect, it } from "bun:test";

import { identityEnv } from "../env";
import { readVisitorPass, signVisitorPass } from "./visitor-pass";

const leadId = crypto.randomUUID();
const otherLeadId = crypto.randomUUID();

it("reads back the visitor it signed", () => {
  for (const version of [0, 1, 42]) {
    const visitor = { leadId, version };
    expect(readVisitorPass(signVisitorPass(visitor))).toEqual(visitor);
  }
  expect(
    readVisitorPass(
      signVisitorPass({ leadId: leadId.toUpperCase(), version: 1 }),
    ),
  ).toEqual({ leadId, version: 1 });
});

it("takes nothing it did not sign for exactly this visitor and version", () => {
  const pass = signVisitorPass({ leadId, version: 1 });
  const sig = pass.split(".")[2];
  const plainKey = createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`${leadId}.1`)
    .digest("base64url");
  for (const forged of [
    undefined,
    "",
    leadId,
    `${leadId}.1`,
    `${leadId}.1.`,
    `${otherLeadId}.1.${sig}`,
    `${leadId}.2.${sig}`,
    `${leadId}.01.${sig}`,
    `${leadId}.1.${sig.slice(0, -1)}`,
    `${leadId}.1.${"A".repeat(43)}`,
    `${leadId}.1.${plainKey}`,
    `${pass} `,
    `${pass}\n`,
  ]) {
    expect(readVisitorPass(forged), String(forged)).toBeNull();
  }
});
