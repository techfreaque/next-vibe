/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import {
  compareHydratedText,
  compareRejectedText,
  foreignCustomElement,
  hasInPlaceChromeScriptTranslation,
  hasTranslatedScriptChanges,
  hostChain,
  hydrationMismatchKind,
  hydrationTextareaStructure,
  isHydrationTextMismatch,
  locateHydrationMismatch,
  readHydrationClientEnvironment,
  textShape,
} from "./hydration-mismatch-evidence";

function page(body: string): Document {
  return new JSDOM(`<!doctype html><body>${body}</body>`).window.document;
}

describe("foreignCustomElement", () => {
  const rejected = (body: string): Element[] => [...page(body).body.children];

  it("names what an extension put into the page before React ran", () => {
    expect(
      foreignCustomElement(
        rejected(
          `<main><div><input data-sharkid="1"><shark-icon-container></shark-icon-container></div></main>`,
        ),
      ),
    ).toBe("shark-icon-container");
  });

  it("leaves our own markup, Next's elements and SVG alone", () => {
    expect(
      foreignCustomElement(
        rejected(
          `<main data-x="a-b"><p>x</p><svg><font-face></font-face></svg></main><next-route-announcer></next-route-announcer>`,
        ),
      ),
    ).toBeNull();
    expect(foreignCustomElement([])).toBeNull();
  });
});

describe("compareRejectedText", () => {
  const header = (brand: string): string =>
    `<main><div><a href="/story"><div></div><span>${brand}</span></a></div><p>Private words</p></main>`;
  const firefox =
    "\nspan@unknown:0:0\n280881/a<@https://example.com/_next/a.js:1:2\na@unknown:0:0\nm@https://example.com/_next/b.js:1:3\ndiv@unknown:0:0\nmain@unknown:0:0\nbody@unknown:0:0";

  it("reads the innermost elements from Firefox and Chromium stacks", () => {
    expect(hostChain(firefox)).toBe("main>div>a>span");
    expect(
      hostChain(
        "\n    at span (<anonymous>)\n    at Logo (https://example.com/a.js:1:2)\n    at a (<anonymous>)",
      ),
    ).toBe("a>span");
    expect(hostChain("\nm@https://example.com/a.js:1:2")).toBeNull();
  });

  it("names the element an add-on changed before hydration, never its text", () => {
    const rejected = page(header('example<mark class="hit">.com</mark> +1'));
    const result = compareRejectedText(
      [...rejected.body.children],
      page(header("example.com")),
      firefox,
    );
    // Paths start below the removed subtree.
    expect(result).toMatchObject({ chain: "main>div>a>span" });
    expect(result?.changed).toEqual([
      {
        path: "div>a>span",
        length: 14,
        shape: "text",
        inside: ["#text", "mark[class]", "#text"],
        serverLengths: [11],
      },
    ]);
    expect(JSON.stringify(result)).not.toContain("example");
  });

  it("says so when the rejected element held what the server sent", () => {
    expect(
      compareRejectedText(
        [...page(header("example.com")).body.children],
        page(header("example.com")),
        firefox,
      ),
    ).toMatchObject({
      rejectedCount: 1,
      serverCount: 1,
      changed: [],
      restructured: [],
      added: null,
    });
  });

  // Prod aJOWq8DA8tBEPZxv: the e-mail field of /user/signup came back with a
  // button our server never sends.
  const field = (extra: string, hint = "Only for signing in."): string =>
    `<form><div class="card"><div class="header"><p>Create</p></div><div class="content"><div class="field"><div class="label">E-mail</div><input class="input"><p class="hint">${hint}</p>${extra}</div><div class="field"><div class="label">Password</div><input class="input"></div></div></div></form>`;
  const fieldStack =
    "\n    at div (<anonymous>)\n    at div (<anonymous>)\n    at div (<anonymous>)\n    at form (<anonymous>)";
  const added = (rejected: string, served = field("")): string[] | null =>
    compareRejectedText(
      [...page(rejected).body.children],
      page(served),
      fieldStack,
    )?.added ?? null;

  it("names the node an add-on put into a field we sent whole", () => {
    expect(
      added(field('<button class="mask-icon" type="button">New mask</button>')),
    ).toEqual(["button[class,type]"]);
  });

  // Prod 3Hya9yB9IaYsj9x_: a password manager's icon carries no class.
  it("names a node that only carries its add-on's data attributes", () => {
    expect(
      added(field('<div data-lastpass-icon-root="" style="x"></div>')),
    ).toEqual(["div[data-lastpass-icon-root,style]"]);
  });

  // Prod I-pSnSYrFyhVSfdG: React removed the form without the page around it.
  it("compares elements that lost their parents with the removal", () => {
    const removed = page(
      field('<button class="mask-icon" type="button">New mask</button>'),
    ).querySelector(".content");
    expect(
      compareRejectedText(
        removed ? [removed] : [],
        page(field("")),
        fieldStack,
      ),
    ).toMatchObject({
      rejectedCount: 0,
      cutCount: 4,
      added: ["button[class,type]"],
    });
  });

  it("keeps every mismatch that can be ours", () => {
    const button = '<button class="mask-icon">New mask</button>';
    expect(added(field(""))).toBeNull();
    // Our own classes, or no class that could tell whose node it is.
    expect(added(field('<p class="hint">Taken</p>'))).toBeNull();
    expect(added(field("<button>New mask</button>"))).toBeNull();
    expect(
      added(field('<div class="x"><p class="hint">Taken</p></div>')),
    ).toBeNull();
    // Something we sent is worded differently or missing beside the add-on's.
    expect(added(field(button, "Another hint."))).toBeNull();
    expect(
      added(field(button).replace('<p class="hint">Only for signing in.</p>', "")),
    ).toBeNull();
  });

  it("names a node without text beside or inside the rejected element", () => {
    const links = (beside: string, inside: string): string =>
      `<div><p><!--$-->${beside}<a href="/login"><svg></svg>Log in${inside}</a></p></div>`;
    const compare = (beside: string, inside: string): string[][][] | undefined =>
      compareRejectedText(
        [...page(links(beside, inside)).body.children],
        page(links("", "").replace("<!--$-->", "")),
        "\n    at a (<anonymous>)\n    at p (<anonymous>)",
      )?.restructured.map((found) => [found.beside, found.inside]);
    const link = "a[href]";
    expect(compare("", "")).toEqual([]);
    expect(compare("", '<img data-tool="secret">')).toEqual([
      [[link], ["svg[]", "#text", "img[data-tool]"]],
    ]);
    expect(compare("<tool-icon></tool-icon>", "")).toEqual([
      [["tool-icon[]", link], ["svg[]", "#text"]],
    ]);
  });

  it("reports a changed link even if another link has the same structure", () => {
    const links = (loginIcon: string): string =>
      `<main><p><a><svg></svg>Log in${loginIcon}</a></p><p><a><svg></svg>Sign up<img data-other="private"></a></p></main>`;
    const result = compareRejectedText(
      [...page(links('<img data-added="secret">')).body.children],
      page(links("")),
      "\n    at a (<anonymous>)\n    at p (<anonymous>)",
    );
    expect(result?.changed).toEqual([]);
    expect(result?.restructured).toEqual([
      { path: "p>a", inside: ["svg[]", "#text", "img[data-added]"], beside: ["a[]"] },
    ]);
  });
});

describe("compareHydratedText", () => {
  it("reports nothing for identical text", () => {
    const html = "<main><p>Hello</p><span>42</span></main>";
    expect(compareHydratedText(page(html), page(html))).toMatchObject({
      differenceCount: 0,
      differences: [],
    });
  });

  it("names the changed node by path with lengths and shapes, never the text", () => {
    const result = compareHydratedText(
      page("<main><div><span>12.5 credits</span></div><p>Same</p></main>"),
      page("<main><div><span>13 credits</span></div><p>Same</p></main>"),
    );
    expect(result.differenceCount).toBe(1);
    expect(result.differences[0]).toEqual({
      path: "main>div>span#0",
      kind: "changed",
      serverLength: 12,
      clientLength: 10,
      serverShape: "currency",
      clientShape: "currency",
    });
    expect(JSON.stringify(result)).not.toContain("credits");
  });

  it("reports nodes present on one side only and ignores scripts", () => {
    const result = compareHydratedText(
      page("<main><p>A</p><script>var x = 1</script></main>"),
      page("<main><p>A</p><p>B</p><script>var x = 2</script></main>"),
    );
    expect(result.differences.map((d) => d.kind)).toEqual(["client-only"]);
  });

  it("reports script changes in short labels without including either text", () => {
    const result = compareHydratedText(
      page("<main><a>Terms</a><a>Privacy</a><a>Back to chat</a><a>Legal</a></main>"),
      page("<main><a>条款</a><a>Privacy 条款</a><a>チャットに戻る</a><a>Условия</a></main>"),
    );
    expect(result.differences.map((difference) => difference.scriptChange)).toEqual([
      "latin-to-han",
      undefined,
      "latin-to-kana",
      "latin-to-cyrillic",
    ]);
    expect(JSON.stringify(result)).not.toContain("Terms");
    expect(JSON.stringify(result)).not.toContain("条款");
    expect(JSON.stringify(result)).not.toContain("Условия");
  });

  it("reports changed text before layout nodes the recovery render dropped", () => {
    // A phone loses the desktop sidebar once React re-renders on the client:
    // six server-only labels come first in document order, the real
    // mismatch (a date) comes last and must still be reported.
    const sidebar = ["Private", "Incognito", "Shared", "Public", "Background", "Remote"]
      .map((label) => `<button>${label}</button>`)
      .join("");
    const result = compareHydratedText(
      page(`<aside><nav>${sidebar}</nav></aside><main><span>January 7</span></main>`),
      page("<aside></aside><main><span>January 8</span></main>"),
    );
    expect(result.differenceCount).toBe(7);
    expect(result.changedCount).toBe(1);
    expect(result.differences[0]).toMatchObject({
      path: "main>span#0",
      kind: "changed",
    });
    expect(result.differences.slice(1).map((d) => d.kind)).toEqual(
      Array.from({ length: 4 }, () => "server-only"),
    );
  });
});

describe("hydrationTextareaStructure", () => {
  it("distinguishes the server's textarea opt-out from a Grammarly marker", () => {
    const evidence = hydrationTextareaStructure(
      page('<div><textarea data-gramm="false"></textarea></div>'),
    );
    expect(evidence.fields[0]?.grammarlyMarked).toBe(false);
  });

  it("reports injected siblings without retaining draft text or unrelated attributes", () => {
    const evidence = hydrationTextareaStructure(page(
      '<form><div><textarea data-gramm="private" id="private-id">draft text</textarea>' +
      '<grammarly-extension></grammarly-extension><custom-private-tag></custom-private-tag>' +
      '</div></form><div hidden id="S:0"><textarea></textarea></div>',
    ));
    expect(evidence).toEqual({
      count: 1,
      fields: [{ path: "form>div>textarea", siblings: ["textarea", "grammarly-extension", "other"], grammarlyMarked: true }],
    });
    expect(JSON.stringify(evidence)).not.toContain("private");
    expect(JSON.stringify(evidence)).not.toContain("draft text");
  });
});

describe("locateHydrationMismatch", () => {
  it("uses the failure-time document when navigation beats the HTML response", async () => {
    const live = new JSDOM(
      '<!doctype html><html lang="fr"><head><script src="/_next/static/main.js?dpl=client-build"></script></head><body><main><a>Chat</a></main></body></html>',
    ).window;
    const original = {
      document: Object.getOwnPropertyDescriptor(globalThis, "document"),
      DOMParser: Object.getOwnPropertyDescriptor(globalThis, "DOMParser"),
      fetch: Object.getOwnPropertyDescriptor(globalThis, "fetch"),
    };
    const response = Promise.withResolvers<Response>();
    Object.defineProperties(globalThis, {
      document: { configurable: true, value: live.document },
      DOMParser: { configurable: true, value: live.DOMParser },
      fetch: { configurable: true, value: () => response.promise },
    });
    Object.defineProperties(live.document, {
      readyState: { configurable: true, value: "loading" },
      visibilityState: { configurable: true, value: "hidden" },
    });
    try {
      const observed: Parameters<
        Parameters<typeof locateHydrationMismatch>[1]
      >[] = [];
      const locate = locateHydrationMismatch(
        "https://example.com/en-GLOBAL/user/signup",
        (...sample) => observed.push(sample),
      );
      live.document.documentElement.lang = "de";
      live.document.body.innerHTML = "<main><h1>Another page</h1></main>";
      Object.defineProperties(live.document, {
        readyState: { configurable: true, value: "complete" },
        visibilityState: { configurable: true, value: "visible" },
      });
      const requestId = "00000000-0000-4000-8000-000000000001";
      response.resolve(
        new Response(
          '<!doctype html><html lang="en"><head><script src="/_next/static/main.js?dpl=server-build"></script></head><body><main><a>Back to chat</a></main></body></html>',
          {
            headers: {
              "server-timing":
                `vibe-edge;desc="s2", vibe-edge-request;desc="${requestId}"`,
            },
          },
        ),
      );
      await locate;
      expect(observed).toEqual([
        [
          {
            serverTextNodes: 1,
            clientTextNodes: 1,
            changedCount: 1,
            differenceCount: 1,
            differences: [
              {
                path: "main>a#0",
                kind: "changed",
                serverLength: 12,
                clientLength: 4,
                serverShape: "short-word",
                clientShape: "short-word",
              },
            ],
          },
          { server: "en", client: "fr" },
          {
            clientReadyState: "loading",
            clientVisibility: "hidden",
            clientBuildId: "client-build",
            comparisonBuildId: "server-build",
            comparisonEdgeNode: "s2",
            comparisonEdgeRequestId: requestId,
  rejectedText: null,
            serverDocument: {
              htmlLength: expect.any(Number),
              bodyChildren: 1,
              textNodesBeforeSwaps: 1,
              swapsMatched: 0,
              swapsApplied: 0,
              hiddenSegmentsLeft: 0,
              bailoutTemplates: 0,
              textareaStructure: { count: 0, fields: [] },
            },
            clientDocument: {
              htmlClass: "",
              translateAttr: null,
              fontWrapperPresent: false,
              htmlLang: "fr",
              textareaStructure: { count: 0, fields: [] },
            },
          },
        ],
      ]);
    } finally {
      for (const [key, descriptor] of Object.entries(original)) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      }
    }
  });
});

describe("readHydrationClientEnvironment", () => {
  it("names the language, locale and time zone that default formatting uses", () => {
    const env = readHydrationClientEnvironment();
    expect(typeof env.timeZone).toBe("string");
    expect(typeof env.intlLocale).toBe("string");
    expect(Number.isInteger(env.utcOffsetMinutes)).toBe(true);
  });
});

describe("textShape", () => {
  it("classifies without exposing content", () => {
    expect(textShape("  ")).toBe("empty");
    expect(textShape("1,204.5")).toBe("number");
    expect(textShape("5 minutes ago")).toBe("date-or-time");
    expect(textShape("Hello")).toBe("short-word");
    expect(textShape("A longer sentence about nothing")).toBe("text");
  });
});

describe("isHydrationTextMismatch", () => {
  it("matches the text-mismatch React errors only", () => {
    expect(isHydrationTextMismatch("Minified React error #418; visit")).toBe(
      true,
    );
    expect(isHydrationTextMismatch("Minified React error #419; visit")).toBe(
      false,
    );
  });

  it("extracts only React's bounded mismatch kind before error URL redaction", () => {
    expect(hydrationMismatchKind(
      "Minified React error #418; visit https://react.dev/errors/418?args[]=text&args[]=fixture",
    )).toBe("text");
    expect(hydrationMismatchKind(
      "Minified React error #418; visit https://react.dev/errors/418?args%5B%5D=HTML",
    )).toBe("html");
    expect(hydrationMismatchKind(
      "Minified React error #418; visit https://react.dev/errors/418?args[]=other",
    )).toBe("unavailable");
    expect(hydrationMismatchKind(
      "Minified React error #419; visit https://react.dev/errors/418?args[]=text",
    )).toBeUndefined();
  });

  it("ignores unexpanded Next.js streaming Suspense templates in server HTML (prod wMnShUjowj6KLwYx)", () => {
    const server = new JSDOM(
      '<!doctype html><body><main><div>Back to home</div></main><div hidden id="S:0"><div>Check your email</div></div></body>',
    ).window.document;
    const client = new JSDOM(
      "<!doctype html><body><main><div>Back to home</div></main></body>",
    ).window.document;
    expect(compareHydratedText(server, client)).toEqual({
      serverTextNodes: 1,
      clientTextNodes: 1,
      differenceCount: 0,
      changedCount: 0,
      differences: [],
    });
  });

  it("applies the streamed $RC boundary swap to the parsed server HTML before comparing", () => {
    const server = new JSDOM(
      '<!doctype html><body><main><div><!--$?--><template id="B:0"></template><p>Loading</p><!--/$--></div></main><div hidden id="S:0"><p>Send a message</p></div><script>$RC("B:0","S:0")</script></body>',
    ).window.document;
    const client = new JSDOM(
      "<!doctype html><body><main><div><!--$--><p>Send a message</p><!--/$--></div></main></body>",
    ).window.document;
    expect(compareHydratedText(server, client)).toMatchObject({
      serverTextNodes: 1,
      clientTextNodes: 1,
      differenceCount: 0,
    });
  });

  it("detects in-place UI chrome script translation on Latin locale routes without matching user body text (prod vwQuTVwTfb0VBGKG / wJ-6yOLJb0BF4Ncy)", () => {
    const translatedChrome = new JSDOM(
      "<!doctype html><html lang='en'><body><main><div><a>返回首页</a></div><form><label>电子邮件</label><label>密码</label></form></main></body></html>",
    ).window.document;
    expect(
      hasInPlaceChromeScriptTranslation(
        translatedChrome,
        "/en-GLOBAL/user/signup",
      ),
    ).toBe(true);
    expect(
      hasInPlaceChromeScriptTranslation(
        translatedChrome,
        "/zh-CN/user/signup",
      ),
    ).toBe(false);

    const englishChromeWithChineseChat = new JSDOM(
      "<!doctype html><html lang='en'><body><nav><a>Home</a><a>Sign in</a><a>Pricing</a></nav><main><p>你好世界</p><p>这是聊天内容</p><p>更多消息</p></main></body></html>",
    ).window.document;
    expect(
      hasInPlaceChromeScriptTranslation(
        englishChromeWithChineseChat,
        "/en-GLOBAL/threads/incognito/new",
      ),
    ).toBe(false);

    const evidence = compareHydratedText(
      page("<main><a>Back to home</a><label>Email</label><label>Password</label></main>"),
      page("<main><a>返回首页</a><label>电子邮件</label><label>密码</label></main>"),
    );
    expect(hasTranslatedScriptChanges(evidence)).toBe(true);
    const untranslatedEvidence = compareHydratedText(
      page("<main><a>Back to home</a></main>"),
      page("<main><a>Back to chat</a></main>"),
    );
    expect(hasTranslatedScriptChanges(untranslatedEvidence)).toBe(false);
  });
});
