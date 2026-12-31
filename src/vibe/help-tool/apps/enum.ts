import { launcherGroupOrder } from "../shell/apps";

/** The sections of the start page, and what only administrators switch. */
export const appCardGroups = [...launcherGroupOrder, "installation"] as const;

/** `off`: switched off for everyone. Only administrators get to see it. */
export const appStates = ["mine", "hidden", "off"] as const;
