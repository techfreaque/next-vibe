import { createPublicDocument } from "@/seo/documents/definition-options";

const { GET } = createPublicDocument({
  path: "sitemap.xml",
  supportsSections: true,
  title: "sitemap",
  alias: "sitemap-xml",
  contentType: "application/xml; charset=utf-8",
  cacheControl: "public, max-age=3600, s-maxage=3600",
});
export default { GET };
