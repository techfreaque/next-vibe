/** Ten viewers cost one read, and the dashboard knows how old it is. */
import { expect, it } from "bun:test";

import { ErrorResponseTypes, fail, success } from "../../core/route/response.schema";
import { scopedTranslation } from "./i18n";
import { sharedFigures, withReadTime } from "./shared-read";

const pause = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

it("answers equal questions with one read and different ones apart", async () => {
  let reads = 0;
  const read = sharedFigures(
    async ({ data }: { data: { day: number }; locale: "en-GLOBAL" | "de-DE" }) => {
      reads++;
      await pause(5);
      return success({ value: data.day });
    },
  );
  const ask = (day: number, locale: "en-GLOBAL" | "de-DE" = "en-GLOBAL") =>
    read({ data: { day }, locale });

  const answers = await Promise.all(Array.from({ length: 10 }, () => ask(1)));
  expect(answers).toEqual(Array.from({ length: 10 }, () => success({ value: 1 })));
  expect(reads).toBe(1);
  await ask(1);
  expect(reads).toBe(1);
  expect(await ask(2)).toEqual(success({ value: 2 }));
  await ask(1, "de-DE");
  expect(reads).toBe(3);
});

it("says from when the oldest answer is", async () => {
  const read = sharedFigures(async (props: { data: { a: number }; locale: "en-GLOBAL" }) =>
    success(props.data),
  );
  const ask = (a: number) => read({ data: { a }, locale: "en-GLOBAL" });
  const before = Date.now();
  await ask(1);
  const after = Date.now();
  await pause(20);
  const { readAt } = await withReadTime(() => Promise.all([ask(2), ask(1)]));
  expect(readAt?.getTime()).toBeGreaterThanOrEqual(before);
  expect(readAt?.getTime()).toBeLessThanOrEqual(after);
  expect((await withReadTime(() => pause(1))).readAt).toBeNull();
});

it("asks again after a failure", async () => {
  let reads = 0;
  const read = sharedFigures(async (props: { data: { a: number }; locale: "en-GLOBAL" }) => {
    reads++;
    return reads === 1
      ? fail({
          message: scopedTranslation.scopedT(props.locale).t("view.failed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        })
      : success(props.data);
  });
  const ask = () => read({ data: { a: 1 }, locale: "en-GLOBAL" });
  expect((await ask()).success).toBe(false);
  expect((await ask()).success).toBe(true);
  expect(reads).toBe(2);
});
