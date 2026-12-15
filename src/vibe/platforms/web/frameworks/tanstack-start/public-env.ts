export function publicEnvScript(
  keys: readonly string[],
  env: Readonly<Record<string, string | undefined>>,
): string {
  const values = Object.fromEntries(keys.map((key) => [key, env[key]]));
  // The HTML parser must never see a closing script tag inside a value.
  return `globalThis.__vibePublicEnv=${JSON.stringify(values).replaceAll("<", "\\u003c")};`;
}
