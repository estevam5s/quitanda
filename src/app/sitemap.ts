import type { MetadataRoute } from "next";
import { LEGAL, LEGAL_ISO } from "@/lib/legal";
import { URL_SITE } from "@/lib/marca";
import { colecoes } from "@/lib/painel";
import { vitrine } from "@/lib/loja";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const l = await vitrine().catch(() => []);
  return [{ url: URL_SITE, priority: 1 }, ...["/apps", "/instalar", "/como-conferimos", "/publicar", "/regras", "/contato"].map((p) => ({ url: URL_SITE + p, priority: 0.8 })), ...l.map((a) => ({ url: `${URL_SITE}/apps/${a.pacote}`, lastModified: a.atualizado_em, priority: 0.9 })), ...[...new Set(l.map((a) => a.apelido))].filter(Boolean).map((s) => ({ url: `${URL_SITE}/de/${s}` })), ...[...new Set(l.map((a) => a.categoria))].map((c) => ({ url: `${URL_SITE}/apps?categoria=${encodeURIComponent(c)}` })), ...(await colecoes().catch(() => [])).filter((c) => c.publicada).map((c) => ({ url: `${URL_SITE}/colecoes/${c.slug}` })), ...["/legal", ...LEGAL.map((d) => `/legal/${d.slug}`)].map((p) => ({ url: URL_SITE + p, lastModified: LEGAL_ISO, priority: 0.3 }))];
}
