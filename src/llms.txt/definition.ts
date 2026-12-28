import { createPublicDocument } from "@/seo/documents/definition-options";

const { GET } = createPublicDocument({
  path: "llms.txt",
  title: "llms",
  alias: "llms-txt",
  contentType: "text/plain; charset=utf-8",
  cacheControl: "no-store",
});
export default { GET };
