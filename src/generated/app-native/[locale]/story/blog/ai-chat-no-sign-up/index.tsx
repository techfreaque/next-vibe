import { createPageWrapperWithImport } from "next-vibe/platforms/react-native/nextjs-compat-wrapper";
export default createPageWrapperWithImport(
  () => import("@/_pages/(unbottled)/story/blog/ai-chat-no-sign-up/page"),
);
