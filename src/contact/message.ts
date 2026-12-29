export function isContactMessageEmpty(message: string): boolean {
  return /^[\s\p{Default_Ignorable_Code_Point}\p{Cc}]*$/u.test(message);
}

export function isContactMessageMissing(input: {
  message: string;
  shareThread?: boolean;
}): boolean {
  return !input.shareThread && isContactMessageEmpty(input.message);
}
