import { createPageWrapperWithImport } from "next-vibe/platforms/react-native/nextjs-compat-wrapper";
export default createPageWrapperWithImport(
  () =>
    import("@/_pages/(unbottled)/story/blog/venice-uncensored-1-2-guide/page"),
);
