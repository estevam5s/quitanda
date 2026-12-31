import type { Metadata } from "next";
import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { one } from "@/lib/db";
import { meus } from "@/lib/loja";
import { Shell } from "@/components/painel/shell";
import { JanelaConfirmar } from "@/components/seguranca/confirmar";
export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel Quitanda" }, robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const a = await requireAdmin(), dono = a.role === "admin", [l, n] = await Promise.all([meus(a), dono ? one<{ m: number; r: number; d: number }>("select (select count(*)::int from mensagens where not lida) m, (select count(*)::int from versoes v join apps p on p.id=v.app_id where not v.aprovada and v.situacao='revisao' and p.situacao in ('revisao','no_ar')) r, (select count(*)::int from denuncias where not resolvida) d") : null]);
  const fixa = (await cookies()).get("quitanda-lateral")?.value === "fixa";
  return <Shell fixa={fixa} admin={{ name: a.name, email: a.email, dono }} avisos={{ "/painel/mensagens": n?.m ?? 0, "/painel/revisao": n?.r ?? 0, "/painel/denuncias": n?.d ?? 0 }} itens={l.map((x) => ({ nome: x.nome, sub: x.pacote, href: `/painel/apps/${x.id}` }))}>{children}<JanelaConfirmar /></Shell>;
}
