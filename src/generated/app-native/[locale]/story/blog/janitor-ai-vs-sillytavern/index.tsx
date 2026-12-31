import { createPageWrapperWithImport } from "next-vibe/platforms/react-native/nextjs-compat-wrapper";
export default createPageWrapperWithImport(
  () =>
    import("@/_pages/(unbottled)/story/blog/janitor-ai-vs-sillytavern/page"),
);
