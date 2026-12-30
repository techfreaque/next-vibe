import { GITHUB_REPO_URL } from "@/env/constants";

const checkoutDirectory = new URL(GITHUB_REPO_URL).pathname
  .split("/")
  .filter(Boolean)
  .at(-1)
  ?.replace(/\.git$/, "");

export const QUICKSTART_COMMANDS = [
  { key: "clone", command: `git clone ${GITHUB_REPO_URL}` },
  { key: "install", command: "bun i" },
  { key: "dev", command: "vibe dev" },
] as const;

// Keep the directory change in the copied install step for a fresh checkout.
export const QUICKSTART_FROM_PARENT = QUICKSTART_COMMANDS.map(
  ({ key, command }) => ({
    key,
    command:
      key === "install" && checkoutDirectory
        ? `cd "${checkoutDirectory}" && ${command}`
        : command,
  }),
);
