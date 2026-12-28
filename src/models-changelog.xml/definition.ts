import { createPublicDocument } from "@/seo/documents/definition-options";

const { GET } = createPublicDocument({
  path: "models-changelog.xml",
  title: "changelog",
  alias: "models-changelog-xml",
  contentType: "application/rss+xml; charset=utf-8",
  cacheControl: "public, max-age=3600, s-maxage=3600",
});
export default { GET };
