import { type OnLoadResultSourceCode, plugin } from "bun";

const failure = process.env["VIBE_TEST_FINALIZE_IMPORT_FAILURE"];
const missingExport: OnLoadResultSourceCode = {
  contents: 'export { missingFinalizeFixtureExport } from "node:path";',
  loader: "ts",
};

plugin({
  name: "coding-agent-finalize-test",
  setup(build) {
    // Let the real CLI and endpoint run without a local account, database or AI turn.
    build.onLoad({ filter: /\/platforms\/cli\/auth\/cli-user\.ts$/ }, () => ({
      contents: `
        import { createCliBypassUser } from "./cli-bypass-user";
        export const createDefaultCliUser = createCliBypassUser;
        // The CLI signs in without an account; the agent then asks for its owner.
        let isSignedIn = false;
        export async function getCliUser() {
          const user = createCliBypassUser();
          const id = isSignedIn
            ? process.env["VIBE_TEST_FINALIZE_USER"]
            : user.id;
          isSignedIn = true;
          return { success: true, data: { ...user, id } };
        }
      `,
      loader: "ts",
    }));
    build.onLoad(
      { filter: /\/agent\/ai-stream\/repository\/index\.ts$/ },
      () => ({
        contents: `
          export const AiStreamRepository = {
            runAndWait: async ({ data }) => ({
              success: true,
              data: { text: "reply: " + data.prompt },
            }),
          };
        `,
        loader: "ts",
      }),
    );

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
        : /\/ai-stream\/agents\/widget\.tsx$/;
    if (failure === "formatter" || failure === "widget") {
      build.onLoad({ filter }, () => {
        process.stderr.write(`Rejected ${failure} import\n`);
        return missingExport;
      });
    }
  },
});
