/**
 * Oxlint JS Plugin: Vibe Internal Boundary
 *
 * Keeps page modules inside their route area and framework code independent
 * of application pages and relative paths outside src/vibe/.
 * Applies to all import forms:
 * - Static import declarations:  import ... from '...'
 * - Dynamic import expressions:  await import('...')
 * - require() calls:             require('...')
 *
 * External packages (bare specifiers, e.g. "react", "zod") are always
 * allowed. Application page aliases are forbidden.
 * Absolute paths starting with "next-vibe/" or "@next-vibe/" are also
 * allowed (they re-enter through the package alias, not a cross-boundary
 * relative path).
 *
 * Opt out per-line with:
 *   // oxlint-disable-next-line oxlint-plugin-vibe-boundary/vibe-internal-boundary
 */

import type {
  OxlintASTNode,
  OxlintComment,
  OxlintRuleContext,
} from "../../../types";

// ============================================================
// Types
// ============================================================

interface RuleContext extends OxlintRuleContext {
  options?: { deferredPageFolders?: readonly string[] }[];
  getFilename?: () => string;
  filename?: string;
  getCommentsBefore?: (node: OxlintASTNode) => OxlintComment[];
  sourceCode?: {
    getCommentsBefore?: (node: OxlintASTNode) => OxlintComment[];
  };
}

interface ModuleSourceNode extends OxlintASTNode {
  source?: LiteralNode | null;
  expression?: LiteralNode | null;
}

interface ImportExpressionNode extends OxlintASTNode {
  type: "ImportExpression";
  source?: OxlintASTNode;
}

interface CallExpressionNode extends OxlintASTNode {
  type: "CallExpression";
  callee?: OxlintASTNode;
  arguments?: OxlintASTNode[];
}

interface IdentifierNode extends OxlintASTNode {
  type: "Identifier";
  name: string;
}

interface LiteralNode extends OxlintASTNode {
  type: "Literal";
  value?: string | number | boolean | null;
}

// ============================================================
// Helpers
// ============================================================

const VIBE_PATH_FRAGMENT = "/src/vibe/";
const RULE_NAME = "vibe-internal-boundary";

function getFilename(context: RuleContext): string {
  if (typeof context.getFilename === "function") {
    return context.getFilename();
  }
  if (typeof context.filename === "string") {
    return context.filename;
  }
  return "";
}

const PAGES_PATH_FRAGMENT = "/src/_pages/";

function resolveImportPath(
  specifier: string,
  importingFile: string,
): string | null {
  let combined: string;
  if (specifier.startsWith("@/")) {
    combined = `/src/${specifier.slice(2)}`;
  } else if (specifier.startsWith("@root-layout/")) {
    combined = `${PAGES_PATH_FRAGMENT}${specifier.slice("@root-layout/".length)}`;
  } else if (specifier.startsWith(".")) {
    combined = `${importingFile.slice(0, importingFile.lastIndexOf("/"))}/${specifier}`;
  } else if (specifier.startsWith("/") || specifier.startsWith("src/")) {
    combined = specifier;
  } else {
    return null;
  }

  const stack: string[] = [];
  for (const part of combined.split("/")) {
    if (part === "" || part === ".") {
      continue;
    }
    if (part === "..") {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return `/${stack.join("/")}`;
}

/** Top-level route area, or the locale root for files directly in _pages. */
function pageFolder(path: string): string | null {
  const offset = path.lastIndexOf(PAGES_PATH_FRAGMENT);
  if (offset === -1) {
    return path.endsWith("/src/_pages") ? "" : null;
  }
  const routePath = path.slice(offset + PAGES_PATH_FRAGMENT.length);
  const slash = routePath.indexOf("/");
  return slash === -1 ? "" : routePath.slice(0, slash);
}

function isPageEntryAdapter(filename: string): boolean {
  return (
    filename.includes("/src/app/") ||
    filename.includes("/src/generated/") ||
    /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(filename)
  );
}

function isLiteralNode(node: OxlintASTNode): node is LiteralNode {
  return node.type === "Literal";
}

function isImportExpressionNode(
  node: OxlintASTNode,
): node is ImportExpressionNode {
  return node.type === "ImportExpression";
}

function isCallExpressionNode(node: OxlintASTNode): node is CallExpressionNode {
  return node.type === "CallExpression";
}

function isIdentifierNode(node: OxlintASTNode): node is IdentifierNode {
  return node.type === "Identifier" && typeof node.name === "string";
}

function getLiteralString(node: OxlintASTNode): string | null {
  if (isLiteralNode(node)) {
    const v = node.value;
    if (typeof v === "string") {
      return v;
    }
  }
  return null;
}

function hasDisableComment(context: RuleContext, node: OxlintASTNode): boolean {
  const getComments =
    context.getCommentsBefore ?? context.sourceCode?.getCommentsBefore;
  if (typeof getComments !== "function") {
    return false;
  }
  try {
    const comments = getComments(node);
    if (!comments || !Array.isArray(comments)) {
      return false;
    }
    for (const comment of comments) {
      if (typeof comment?.value !== "string") {
        continue;
      }
      const text = comment.value.trim();
      if (
        (text.includes("eslint-disable-next-line") ||
          text.includes("oxlint-disable-next-line")) &&
        text.includes(RULE_NAME)
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

const MESSAGE =
  "Files inside src/vibe/ must not import application pages or use relative imports outside src/vibe/. " +
  "Move shared code to its owning module and import it from there.";

const PAGE_MESSAGE =
  "Page modules may only be imported within their own route folder. " +
  "Move shared code to its owning module and import it from there.";

// ============================================================
// Rule
// ============================================================

const vibeBoundaryRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforces framework and application page import boundaries",
      category: "Best Practices",
      recommended: true,
    },
    schema: [
      {
        type: "object",
        properties: {
          deferredPageFolders: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context: RuleContext): Record<string, (node: OxlintASTNode) => void> {
    const filename = `/${getFilename(context).replaceAll("\\", "/")}`;
    const inFramework = filename.includes(VIBE_PATH_FRAGMENT);
    const deferredPageFolders = new Set<string>(
      context.options?.[0]?.deferredPageFolders,
    );
    const importingFolder = pageFolder(filename);
    const entryAdapter = isPageEntryAdapter(filename);
    const checkAppPages =
      !entryAdapter &&
      (importingFolder === null || !deferredPageFolders.has(importingFolder));
    if (!inFramework && !checkAppPages) {
      return {};
    }

    function check(node: OxlintASTNode, specifier: string): void {
      const resolved = resolveImportPath(specifier, filename);
      if (resolved === null) {
        return;
      }
      const targetFolder = pageFolder(resolved);
      // Imports can name a top-level directory without its index module.
      const targetArea =
        targetFolder === ""
          ? resolved.slice(resolved.lastIndexOf("/") + 1)
          : targetFolder;
      const violatesFramework =
        inFramework &&
        ((!entryAdapter && targetFolder !== null) ||
          (specifier.startsWith(".") &&
            !resolved.includes(VIBE_PATH_FRAGMENT)));
      const violatesPageFolder =
        checkAppPages &&
        targetFolder !== null &&
        targetFolder !== importingFolder &&
        targetArea !== null &&
        !deferredPageFolders.has(targetArea);
      if (
        (violatesFramework || violatesPageFolder) &&
        !hasDisableComment(context, node)
      ) {
        context.report({
          node,
          message: violatesFramework ? MESSAGE : PAGE_MESSAGE,
        });
      }
    }

    function checkModuleSource(node: ModuleSourceNode): void {
      const source = node.source ?? node.expression;
      if (source) {
        const specifier = getLiteralString(source);
        if (specifier !== null) {
          check(node, specifier);
        }
      }
    }

    return {
      ImportDeclaration: checkModuleSource,
      ExportNamedDeclaration: checkModuleSource,
      ExportAllDeclaration: checkModuleSource,
      TSImportType: checkModuleSource,
      TSExternalModuleReference: checkModuleSource,

      // Dynamic imports: import('./outside')
      ImportExpression(node: OxlintASTNode): void {
        if (!isImportExpressionNode(node) || !node.source) {
          return;
        }
        const specifier = getLiteralString(node.source);
        if (specifier !== null) {
          check(node, specifier);
        }
      },

      // require('./outside')
      CallExpression(node: OxlintASTNode): void {
        if (!isCallExpressionNode(node)) {
          return;
        }
        if (
          !node.callee ||
          !isIdentifierNode(node.callee) ||
          node.callee.name !== "require"
        ) {
          return;
        }
        const args = node.arguments;
        if (!args || args.length === 0) {
          return;
        }
        const specifier = getLiteralString(args[0]);
        if (specifier !== null) {
          check(node, specifier);
        }
      },
    };
  },
};

// ============================================================
// Plugin Export
// ============================================================

export default {
  meta: {
    name: "oxlint-plugin-vibe-boundary",
    version: "1.0.0",
  },
  rules: {
    [RULE_NAME]: vibeBoundaryRule,
  },
};
