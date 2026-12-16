import { describe, expect, it } from "bun:test";

import {
  type FocusableControlLike,
  type InvalidFieldFormLike,
  type InvalidFieldScopeLike,
  listUntouchedInvalidFields,
  resolveInvalidFieldTarget,
} from "./invalid-field-focus";

class FakeElement
  implements
    FocusableControlLike,
    InvalidFieldFormLike,
    InvalidFieldScopeLike<FakeElement>
{
  isConnected = true;
  id = "";
  private readonly attrs: Record<string, string>;
  private readonly selectorMatches: ReadonlySet<string>;
  private readonly rectCount: number;
  private readonly children: FakeElement[];

  constructor(options: {
    id?: string;
    attrs?: Record<string, string>;
    matches?: string[];
    rectCount?: number;
    children?: FakeElement[];
  }) {
    this.id = options.id ?? "";
    this.attrs = options.attrs ?? {};
    this.selectorMatches = new Set(options.matches ?? []);
    this.rectCount = options.rectCount ?? 1;
    this.children = options.children ?? [];
  }

  getAttribute(name: string): string | null {
    return this.attrs[name] ?? null;
  }

  getClientRects(): { readonly length: number } {
    return { length: this.rectCount };
  }

  matches(selector: string): boolean {
    return this.selectorMatches.has(selector);
  }

  contains(other: FocusableControlLike): boolean {
    return other === this || this.children.some((child) => child === other);
  }

  querySelectorAll(): Iterable<FakeElement> {
    return this.children;
  }
}

const FOCUSABLE_SELECTOR =
  "input,button,select,textarea,[tabindex],[contenteditable=true]";

describe("resolveInvalidFieldTarget", () => {
  it("focuses react-hook-form fieldRef directly for Radix SelectTrigger controls", () => {
    const hiddenSelect = new FakeElement({
      attrs: { name: "category", "aria-hidden": "true" },
      matches: [FOCUSABLE_SELECTOR],
    });
    const selectTrigger = new FakeElement({
      id: ":r12:-form-item",
      attrs: { "aria-invalid": "true" },
      matches: [FOCUSABLE_SELECTOR],
    });
    const otherInvalid = new FakeElement({
      id: "name",
      attrs: { name: "name", "aria-invalid": "true" },
      matches: [FOCUSABLE_SELECTOR],
    });
    const form = new FakeElement({
      children: [otherInvalid, hiddenSelect, selectTrigger],
    });

    const resolved = resolveInvalidFieldTarget({
      scope: form,
      activeForm: form,
      firstInvalidField: "category",
      fieldRef: selectTrigger,
    });

    expect(resolved.target).toBe(selectTrigger);
    expect(resolved.isFirstField).toBe(true);
  });

  it("falls back to matching named/id controls when fieldRef is absent or hidden", () => {
    const hiddenInput = new FakeElement({
      attrs: { name: "category", "aria-hidden": "true" },
      matches: [FOCUSABLE_SELECTOR],
    });
    const visibleNamed = new FakeElement({
      id: "category",
      attrs: { name: "category", "aria-invalid": "true" },
      matches: [FOCUSABLE_SELECTOR],
    });
    const form = new FakeElement({
      children: [hiddenInput, visibleNamed],
    });

    const resolved = resolveInvalidFieldTarget({
      scope: form,
      activeForm: form,
      firstInvalidField: "category",
      fieldRef: hiddenInput,
    });

    expect(resolved.target).toBe(visibleNamed);
    expect(resolved.isFirstField).toBe(true);
  });
});

describe("listUntouchedInvalidFields", () => {
  it("lists only invalid fields the user never focused or edited", () => {
    expect(
      listUntouchedInvalidFields(
        ["privateName", "publicName", "acceptTerms", "email"],
        { privateName: true, email: true },
        { privateName: true },
        // email: focused then left empty -> touched, not untouched
      ),
    ).toBe("publicName, acceptTerms");
  });

  it("resolves nested paths and treats a touched subtree as touched", () => {
    expect(
      listUntouchedInvalidFields(
        ["config.nodes", "config.trigger", "name"],
        { config: { nodes: true } },
        { name: true },
      ),
    ).toBe("config.trigger");
  });

  it("returns an empty string when every invalid field was touched", () => {
    expect(listUntouchedInvalidFields(["query"], { query: true }, {})).toBe(
      "",
    );
  });
});
