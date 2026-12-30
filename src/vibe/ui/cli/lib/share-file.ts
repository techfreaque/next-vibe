import type { EndpointLogger } from "../../../logger/types";

export const canShareFile: (file: File) => boolean = () => false;

export const shareFile: (
  file: File,
  logger: EndpointLogger,
) => Promise<boolean> = () => Promise.resolve(false);
