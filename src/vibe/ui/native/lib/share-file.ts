import type { EndpointLogger } from "../../../logger/types";

export const canShareFiles: (files: File[]) => boolean = () => false;

export const shareFiles: (
  files: File[],
  logger: EndpointLogger,
) => Promise<boolean> = () => Promise.resolve(false);
