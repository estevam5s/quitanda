import type { Metadata } from "next";
import Link from "next/link";
import { Titulo } from "@/components/site/casca";
import { LEGAL, LEGAL_DATA } from "@/lib/legal";
export const metadata: Metadata = { title: "Documentos legais", description: "Termos, privacidade, cookies, LGPD, licença, tratamento de dados, retenção, SLA e segurança.", alternates: { canonical: "/legal" } };
export default function Legal() { return <><Titulo t="Documentos legais" s={<p>Em linguagem simples. Atualizados em {LEGAL_DATA}.</p>} /><section className="py-16 lg:py-24"><ul className="caixa grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{LEGAL.map((d) => <li key={d.slug} className="group relative border border-linha p-8 transition-colors hover:border-preto hover:bg-[#f1f1f0]"><h2 className="!text-[20px]"><Link href={`/legal/${d.slug}`} className="after:absolute after:inset-0">{d.titulo}</Link></h2><p className="mt-3 text-cinza">{d.resumo}</p></li>)}</ul></section></>; }
