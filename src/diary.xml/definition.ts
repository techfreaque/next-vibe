import { createPublicDocument } from "@/seo/documents/definition-options";

const { GET } = createPublicDocument({
  path: "diary.xml",
  title: "diary",
  alias: "diary-xml",
  contentType: "application/rss+xml; charset=utf-8",
  cacheControl: "public, max-age=900, s-maxage=900",
});
export default { GET };
