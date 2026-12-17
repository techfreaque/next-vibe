import { GITHUB_REPO_URL } from "@/env/constants";

export const QUICKSTART_COMMANDS = [
  { key: "clone", command: `git clone ${GITHUB_REPO_URL}` },
  { key: "install", command: "bun i" },
  { key: "dev", command: "vibe dev" },
] as const;
