import type { EndpointLogger } from "../../../logger/types";

export const copyToClipboard: (
  text: string,
  logger: EndpointLogger,
) => Promise<boolean> = async (text: string): Promise<boolean> => {
  const Clipboard = await import("@react-native-clipboard/clipboard");
  Clipboard.default.setString(text);
  return true;
};

export async function copyImageToClipboard(
  url: string,
  _logger: EndpointLogger,
): Promise<boolean> {
  return copyToClipboard(url, _logger);
}

export const canCopyPictures: () => boolean = () => false;

export const copyPngToClipboard: (
  png: Blob,
  logger: EndpointLogger,
) => Promise<boolean> = () => Promise.resolve(false);

export function hasClipboardAccess(): boolean {
  return true;
}
