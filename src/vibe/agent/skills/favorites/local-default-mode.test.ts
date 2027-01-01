import { beforeAll, beforeEach, expect, it, mock } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

const memory = new Map<string, string>();
void mock.module("next-vibe/ui/lib/storage", () => ({
  storage: {
    getItem: (key: string) => Promise.resolve(memory.get(key) ?? null),
    setItem: (key: string, value: string) => { memory.set(key, value); return Promise.resolve(); },
    removeItem: (key: string) => { memory.delete(key); return Promise.resolve(); },
  },
  getLocalItem: (key: string) => memory.get(key) ?? null,
}));
let completeLocalDefaultModes: typeof import("./local-default-mode").completeLocalDefaultModes;
beforeAll(async () => {
  ({ completeLocalDefaultModes } = await import("./local-default-mode"));
});
const logger = createEndpointLogger(false, "en-GLOBAL");
const FAVORITES = "chat-favorites-v2";
const SETTINGS = "chat-settings-v5";
const row = (skillId: string, position: number, extra = {}) => ({ id: skillId.replace("__", "-"), skillId, position, customIcon: null, voiceModelSelection: null, modelSelection: null, memoryEnabled: true, ...extra });
const save = (favorites: object[], settings?: object) => { memory.set(FAVORITES, JSON.stringify(favorites)); if (settings) memory.set(SETTINGS, JSON.stringify(settings)); };
const order = () => z
  .array(z.object({ id: z.string(), position: z.number() }))
  .parse(JSON.parse(memory.get(FAVORITES) ?? "[]"))
  .toSorted((a, b) => a.position - b.position).map((f) => f.id);
const settings = () =>
  z
    .record(z.string(), z.unknown())
    .parse(JSON.parse(memory.get(SETTINGS) ?? "{}"));
beforeEach(() => { memory.clear(); });

it("puts the new mode first once and moves a guest who never chose", async () => {
  save([row("thea__cheap", 0), row("thea__hacker", 1), row("coder__cheap", 2)], { activeFavoriteId: "thea-cheap", selectedSkill: "thea__cheap", selectedModel: "kimi-k3", ttsAutoplay: true });
  await completeLocalDefaultModes(logger);
  expect(order()).toEqual(["thea-smart-cheap", "thea-cheap", "thea-hacker", "coder-cheap"]);
  expect(settings()).toEqual({ ttsAutoplay: true, activeFavoriteId: "thea-smart-cheap", selectedSkill: "thea__smart-cheap" });
  // Deleted by the guest: it stays away.
  save([row("thea__cheap", 0)]);
  await completeLocalDefaultModes(logger);
  expect(order()).toEqual(["thea-cheap"]);
});
it.each([
  [{ activeFavoriteId: "thea-hacker", selectedSkill: "thea__hacker", selectedModel: "glm-5.3-uncensored" }, {}],
  [{ activeFavoriteId: "thea-cheap", selectedSkill: "thea__cheap", selectedModel: "glm-5.3-uncensored" }, {}],
  [{ activeFavoriteId: "thea-cheap", selectedSkill: "thea__cheap" }, { customVariantName: "Mine" }],
  [{ activeFavoriteId: null, selectedModel: "kimi-k3" }, {}],
])("leaves a choice alone: %j", async (chosen, own) => {
  save([row("thea__hacker", 0), row("thea__cheap", 1, own)], chosen);
  await completeLocalDefaultModes(logger);
  expect(order()).toEqual(["thea-smart-cheap", "thea-hacker", "thea-cheap"]);
  expect(settings()).toEqual(chosen);
});
it("adds nothing for a guest who saves one mode later", async () => {
  await completeLocalDefaultModes(logger);
  save([row("hermes__hacker", 0)]);
  await completeLocalDefaultModes(logger);
  expect(order()).toEqual(["hermes-hacker"]);
});
