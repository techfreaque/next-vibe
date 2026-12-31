import { createPageWrapperWithImport } from "next-vibe/platforms/react-native/nextjs-compat-wrapper";
export default createPageWrapperWithImport(
  () =>
    import("@/_pages/(unbottled)/story/blog/chatgpt-alternative-without-filters/page"),
);
