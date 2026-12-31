import { createPageWrapperWithImport } from "next-vibe/platforms/react-native/nextjs-compat-wrapper";
export default createPageWrapperWithImport(
  () =>
    import("@/_pages/(unbottled)/story/blog/glm-flash-vs-deepseek-flash/page"),
);
