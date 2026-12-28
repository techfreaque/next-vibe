import { createPublicDocument } from "@/seo/documents/definition-options";

const { GET } = createPublicDocument({
  path: "llms-full.txt",
  title: "llmsFull",
  alias: "llms-full-txt",
  contentType: "text/plain; charset=utf-8",
  cacheControl: "no-store",
});
export default { GET };
