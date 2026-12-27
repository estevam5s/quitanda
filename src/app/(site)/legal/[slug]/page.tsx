import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Titulo } from "@/components/site/casca";
import { Corpo } from "@/components/site/texto";
import { LEGAL, LEGAL_DATA, docLegal } from "@/lib/legal";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, d = docLegal(slug); return d ? { title: d.titulo, description: `${d.resumo} Atualizado em ${LEGAL_DATA}.`, alternates: { canonical: `/legal/${slug}` } } : { title: "Página não encontrada", robots: { index: false } }; }
export default async function Documento({ params }: P) {
  const d = docLegal((await params).slug); if (!d) notFound();
  return <><Titulo trilha={[["/legal", "Documentos legais"]]} t={d.titulo} s={<p>{d.resumo} Atualizado em {LEGAL_DATA}.</p>} /><section className="py-16 lg:py-24"><div className="caixa grid gap-14 lg:grid-cols-[minmax(0,1fr)_300px]"><article className="md max-w-[800px]">{d.secoes.map((s) => <section key={s.h}><h2>{s.h}</h2><Corpo s={s} /></section>)}</article><nav aria-label="Outros documentos" className="h-fit border border-linha p-7"><h2 className="!text-[17px]">Outros documentos</h2><ul className="mt-4 text-[15px]">{LEGAL.filter((x) => x !== d).map((x) => <li key={x.slug} className="border-t border-linha py-2.5"><Link href={`/legal/${x.slug}`} className="text-cinza hover:text-preto hover:underline">{x.titulo}</Link></li>)}</ul></nav></div></section></>;
}
