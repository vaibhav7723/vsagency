import Site from "../site";
import Admin from "../admin";
import { paths } from "../data";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props) {
  const p = (await params).path?.join("/") || "",
    title =
      (p
        ? p
            .split("/")
            .pop()!
            .replaceAll("-", " ")
            .replace(/\b\w/g, (c) => c.toUpperCase())
        : "Website Development Company in Noida") + " | VS Agency",
    url = process.env.SITE_URL;
  return {
    title,
    description:
      "Affordable website development in Noida and Delhi NCR. Pharmacy website design, small business websites, e-commerce and 3D website development across India.",
    alternates: url ? { canonical: url + "/" + p } : undefined,
    openGraph: { title, type: "website" },
    verification: { google: process.env.SEARCH_CONSOLE },
    robots: p === "admin" ? { index: false } : undefined,
  };
}
export default async function Page({ params }: Props) {
  const path = (await params).path || [],
    p = path.join("/");
  if (p === "admin") return <Admin />;
  let config: any = {};
  try {
    const r = await fetch(
      (process.env.API_ORIGIN || "http://127.0.0.1:8000") + "/api/public",
      { cache: "no-store", signal: AbortSignal.timeout(2500) },
    );
    if (r.ok) config = await r.json();
  } catch {}
  if (
    !paths.includes(p) &&
    !config.blog_posts?.some((x: any) => p === "blog/" + x.slug)
  )
    notFound();
  return <Site path={path} config={config} />;
}
