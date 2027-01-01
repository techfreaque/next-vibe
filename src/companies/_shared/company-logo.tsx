import { Image } from "next-vibe/ui/components/image";
import type { JSX } from "react";

/** White behind it in dark mode too: a logo is drawn for paper. */
export function CompanyLogo({
  src,
  name,
}: {
  src: string;
  name: string;
}): JSX.Element {
  return (
    <Image
      src={src}
      alt={name}
      width={120}
      height={48}
      unoptimized
      className="h-12 w-auto max-w-32 rounded border bg-white object-contain p-1"
    />
  );
}
