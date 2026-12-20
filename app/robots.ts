export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: process.env.SITE_URL
      ? process.env.SITE_URL + "/sitemap.xml"
      : undefined,
  };
}
