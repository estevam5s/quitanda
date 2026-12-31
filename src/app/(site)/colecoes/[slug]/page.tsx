import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { vitrine } from "@/lib/loja";
import { colecoes } from "@/lib/painel";
import { Titulo } from "@/components/site/casca";
import { Cartao } from "@/components/site/cartao";
type P = { params: Promise<{ slug: string }> };
const achar = async (p: P["params"]) => { const { slug } = await p; return (await colecoes()).find((c) => c.publicada && c.slug === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> { const c = await achar(params); return c ? { title: c.nome, description: c.texto || `Aplicativos da coleção ${c.nome}, na Quitanda.`, alternates: { canonical: `/colecoes/${c.slug}` } } : {}; }
export default async function PaginaColecao({ params }: P) {
  const c = await achar(params); if (!c) notFound(); const v = await vitrine(), l = c.apps.map((i) => v.find((a) => a.id === i)).filter((a) => !!a);
  return <><Titulo t={c.nome} s={c.texto} trilha={[["/", "Início"], ["/apps", "Aplicativos"]]} /><div className="caixa py-14 lg:py-20">{l.length ? <div className="grid gap-x-9 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{l.map((a, i) => <Cartao key={a.id} a={a} i={i} />)}</div> : <p>Os aplicativos desta coleção saíram da loja por enquanto.</p>}</div></>;
}
