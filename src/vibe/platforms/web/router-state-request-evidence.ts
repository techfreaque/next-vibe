interface RouterStateRequestEvidence {
  refusal: "unparseable" | "multiple-values" | "size";
  headerShape:
    | "missing"
    | "multiple-values"
    | "uri-encoded-array"
    | "array"
    | "other";
  headerChars: number | null;
  rsc: boolean;
  prefetch: boolean;
  fetchSite: "same-origin" | "same-site" | "cross-site" | "none" | null;
}

/** Retain request shape for Next router-state refusals without header contents. */
export function routerStateRequestEvidence(
  message: string,
  headers: NodeJS.Dict<string | string[]>,
): RouterStateRequestEvidence | undefined {
  let refusal: RouterStateRequestEvidence["refusal"];
  switch (message) {
    case "The router state header was sent but could not be parsed.":
      refusal = "unparseable";
      break;
    case "Multiple router state headers were sent. This is not allowed.":
      refusal = "multiple-values";
      break;
    case "The router state header was too large.":
      refusal = "size";
      break;
    default:
      return undefined;
  }
  const header = headers["next-router-state-tree"];
  let headerShape: RouterStateRequestEvidence["headerShape"] = "missing";
  if (typeof header === "string") {
    if (/^%5b/i.test(header)) {
      headerShape = "uri-encoded-array";
    } else {
      headerShape = header.startsWith("[") ? "array" : "other";
    }
  } else if (header) {
    headerShape = "multiple-values";
  }
  const fetchSite = headers["sec-fetch-site"];
  return {
    refusal,
    headerShape,
    headerChars: typeof header === "string" ? header.length : null,
    rsc: headers["rsc"] === "1",
    prefetch:
      headers["next-router-prefetch"] === "1" ||
      headers["next-router-segment-prefetch"] !== undefined,
    fetchSite:
      fetchSite === "same-origin" ||
      fetchSite === "same-site" ||
      fetchSite === "cross-site" ||
      fetchSite === "none"
        ? fetchSite
        : null,
  };
}
