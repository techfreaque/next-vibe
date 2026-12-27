import { type OnLoadResultSourceCode, plugin } from "bun";

const failure = process.env["VIBE_TEST_FINALIZE_IMPORT_FAILURE"];
const missingExport: OnLoadResultSourceCode = {
  contents: 'export { missingFinalizeFixtureExport } from "node:path";',
  loader: "ts",
};

plugin({
  name: "coding-agent-finalize-test",
  setup(build) {
    // Let the real CLI and endpoint run without a local account or database.
    build.onLoad({ filter: /\/platforms\/cli\/auth\/cli-user\.ts$/ }, () => ({
      contents: `
        import { createCliBypassUser } from "./cli-bypass-user";
        export const createDefaultCliUser = createCliBypassUser;
        export async function getCliUser() {
          return { success: true, data: createCliBypassUser() };
        }
      `,
      loader: "ts",
    }));

    build.onLoad(
      {
        filter:
          /\/logger\/(client|client-context|global-error-listeners|report-render-error)\.ts$/,
      },
      () => {
        process.stderr.write("Browser logger loaded during coding-agent\n");
        return missingExport;
      },
    );

    const filter =
      failure === "formatter"
        ? /\/cli\/response\/result-formatter\.ts$/
        : /\/coding-agent\/widget\.tsx$/;
    if (failure === "formatter" || failure === "widget") {
      build.onLoad({ filter }, () => {
        process.stderr.write(`Rejected ${failure} import\n`);
        return missingExport;
      });
    }
  },
});
