import type { Element, ElementContent, Root, RootContent } from "hast";
import {
  cortexDownloadUrl,
  isCortexDownloadUrl,
} from "next-vibe/agent/cortex/_shared/document-download";
import { linkedFileId } from "next-vibe/agent/cortex/_shared/file-link";
import {
  cortexLinkDestination,
  cortexViewerHref,
  cortexViewerPath,
  cortexViewerRoots,
} from "next-vibe/agent/cortex/_shared/viewer-link";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

const BARE_PATH = /(^|[\s([{>"'“‘])(\/[^\s<>"'“”‘’`{}[\](),;!?]+)/gu;
const TRAILING_PUNCTUATION = /[.:。…]+$/u;

/** Use markdown's parsed tree so fenced code, images and existing links stay intact. */
export function rehypeCortexLinks(
  locale: CountryLanguage,
  origin: string | undefined,
  streaming: boolean,
  /** The link of each file the chat's tools made, by its name. */
  files?: ReadonlyMap<string, string>,
): (tree: Root) => void {
  const roots = cortexViewerRoots(locale);

  return (tree): void => {
    const paths = new Set<string>();

    /** A download link stays one; every other mention opens the file's page. */
    function annotateLink(link: Element, path: string, from: string): Element {
      paths.add(path);
      const isDownload = isCortexDownloadUrl(from);
      link.properties.href = isDownload
        ? cortexDownloadUrl("", locale, path)
        : cortexViewerHref(locale, path);
      link.properties.dataCortexPath = path;
      if (isDownload) {
        link.properties.dataCortexDownload = "true";
      }
      for (const child of link.children) {
        if (child.type === "element" && child.tagName === "code") {
          child.properties.dataCortexLinked = "true";
        }
      }
      return link;
    }

    function linkTo(
      path: string,
      child: ElementContent,
      from: string = path,
    ): Element {
      return annotateLink(
        { type: "element", tagName: "a", properties: {}, children: [child] },
        path,
        from,
      );
    }

    function visit(node: ElementContent): ElementContent[] {
      if (node.type === "text") {
        const children: ElementContent[] = [];
        let end = 0;
        for (const match of node.value.matchAll(BARE_PATH)) {
          const candidate = match[2]?.replace(TRAILING_PUNCTUATION, "");
          const path = candidate && cortexViewerPath(candidate, roots);
          if (!path) {
            continue;
          }
          const start = match.index + (match[1]?.length ?? 0);
          if (start > end) {
            children.push({
              type: "text",
              value: node.value.slice(end, start),
            });
          }
          children.push(linkTo(path, { type: "text", value: path }));
          end = start + path.length;
        }
        if (end === 0) {
          return [node];
        }
        if (end < node.value.length) {
          children.push({ type: "text", value: node.value.slice(end) });
        }
        return children;
      }

      if (node.type !== "element") {
        return [node];
      }
      if (node.tagName === "a") {
        const href = node.properties.href;
        const path =
          typeof href === "string" &&
          cortexLinkDestination(href, origin, roots);
        return [path ? annotateLink(node, path, href) : node];
      }
      if (node.tagName === "img") {
        const { src } = node.properties;
        if (typeof src === "string" && linkedFileId(src)) {
          node.properties.src = cortexDownloadUrl("", locale, src);
        }
        return [node];
      }
      if (node.tagName === "code") {
        const code = node.children[0];
        if (node.children.length === 1 && code?.type === "text") {
          const value = code.value.trim();
          const path =
            cortexViewerPath(value, roots) ??
            cortexLinkDestination(value, origin, roots);
          if (path) {
            return [linkTo(path, node, value)];
          }
          // The bare name of a file of this chat: its link says where it lies.
          const file = files?.get(value.split("/").pop() ?? "");
          const filePath = file && cortexLinkDestination(file, origin, roots);
          if (filePath) {
            return [linkTo(filePath, node, file)];
          }
        }
        return [node];
      }
      if (node.tagName !== "pre") {
        node.children = node.children.flatMap(visit);
      }
      return [node];
    }

    const children = tree.children.flatMap<RootContent>((node) =>
      node.type === "doctype" ? [node] : visit(node),
    );
    tree.children =
      paths.size === 0
        ? children
        : [
            {
              type: "element",
              tagName: "div",
              properties: {
                dataCortexPaths: [...paths].join("\n"),
                dataCortexStreaming: String(streaming),
              },
              children: children.filter((node) => node.type !== "doctype"),
            },
          ];
  };
}
