import { paths } from "./data";
export default function sitemap() {
  return process.env.SITE_URL
    ? paths.map((p) => ({ url: process.env.SITE_URL + "/" + p }))
    : [];
}
