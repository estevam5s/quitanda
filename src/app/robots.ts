import type { MetadataRoute } from "next";
import { URL_SITE } from "@/lib/marca";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots { return { rules: [{ userAgent: "*", allow: "/", disallow: ["/painel", "/login", "/baixar/", "/api/"] }], sitemap: `${URL_SITE}/sitemap.xml` }; }
