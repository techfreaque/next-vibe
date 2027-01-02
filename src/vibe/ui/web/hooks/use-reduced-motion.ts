import { useReducedMotion as usePreference } from "framer-motion";

/** Whether the device asks for less motion. False until the browser answers. */
export function useReducedMotion(): boolean {
  return usePreference() ?? false;
}
