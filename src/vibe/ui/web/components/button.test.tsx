import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "./button";

const noop = (): void => undefined;

describe("Button inside a form", () => {
  test("a button with its own action does not send the form", () => {
    expect(
      renderToStaticMarkup(<Button onClick={noop}>Open</Button>),
    ).toContain('type="button"');
  });

  test("a submit button still sends it", () => {
    expect(
      renderToStaticMarkup(
        <Button type="submit" onClick={noop}>
          Save
        </Button>,
      ),
    ).toContain('type="submit"');
    expect(renderToStaticMarkup(<Button>Save</Button>)).not.toContain("type=");
  });
});
