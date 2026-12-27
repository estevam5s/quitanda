import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { one } from "@/lib/db";
import { vitrine } from "@/lib/loja";
import { Titulo } from "@/components/site/casca";
import { Cartao } from "@/components/site/cartao";
type P = { params: Promise<{ apelido: string }> };
const pega = cache((s: string) => one<{ name: string; site: string | null; bio: string; apelido: string }>("select name,site,bio,apelido from admins u where apelido=$1 and not suspenso and exists (select 1 from apps where autor_id=u.id and situacao='no_ar' and visibilidade='publico')", [s]));
export async function generateMetadata({ params }: P): Promise<Metadata> { const p = await pega((await params).apelido); return p ? { title: `Aplicativos de ${p.name}`, description: p.bio || `Todos os aplicativos que ${p.name} publica na Quitanda.`, alternates: { canonical: `/de/${p.apelido}` } } : { title: "Página não encontrada" }; }
export default async function Autor({ params }: P) { const p = await pega((await params).apelido); if (!p) notFound(); const l = await vitrine({ autor: p.apelido }); return <><Titulo t={p.name} trilha={[["/apps", "Aplicativos"]]} s={<>{p.bio && <p className="whitespace-pre-line">{p.bio}</p>}{p.site && <p className="mt-3"><a href={p.site} rel="noopener nofollow ugc" target="_blank" className="underline underline-offset-4">{new URL(p.site).host}</a></p>}</>} /><div className="caixa grid gap-x-9 gap-y-14 py-20 sm:grid-cols-2 lg:grid-cols-3">{l.map((a, i) => <Cartao key={a.id} a={a} i={i} />)}</div></>; }
