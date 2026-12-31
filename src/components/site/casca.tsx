import Link from "next/link";
import { Nome } from "@/components/marca";
import { LEGAL_LINKS } from "@/lib/legal-links";
import { CATEGORIAS } from "@/lib/marca";
import { Acesso } from "./acesso";
import { MenuCelular, NavLinks, Topo } from "./menu";
export function Cabeca() {
  return <div className="escuro sticky top-0 z-50 bg-preto px-[clamp(0px,3.6vw,54px)] sm:pt-4"><header className="relative isolate mx-auto flex h-[66px] max-w-[1272px] items-center justify-between gap-4 bg-white pl-5 pr-2 text-preto sm:pr-7"><Link href="/" aria-label="Quitanda, página inicial" className="relative text-[25px] tracking-[-.03em]"><i aria-hidden className="absolute -left-5 top-1/2 -z-10 h-[66px] w-[230px] -translate-y-1/2 bg-[linear-gradient(90deg,#fff,#2fdc5a_28%,#e6f04a_60%,#fff)] opacity-90" /><Nome /></Link><nav aria-label="Principal" className="hidden items-center gap-8 lg:flex"><NavLinks /><Acesso className="text-[16px] font-semibold lowercase hover:underline hover:underline-offset-8" /></nav><MenuCelular /></header></div>;
}
const Coluna = ({ t, l, fim }: { t: string; l: readonly (readonly [string, string])[]; fim?: React.ReactNode }) => <nav aria-label={t}><h2 className="!text-[15px] !font-semibold !normal-case !tracking-normal text-white/70">{t}</h2><ul className="mt-4 grid gap-2.5 text-[16px]">{l.map(([h, n]) => <li key={h}><Link href={h} prefetch={false} className="hover:text-folha">{n}</Link></li>)}{fim}</ul></nav>;
export function Pe() {
  return <footer className="escuro relative isolate overflow-hidden bg-preto text-white"><div aria-hidden className="absolute inset-0 -z-10 bg-[url(/arte/onda.webp)] bg-cover bg-center opacity-[.13]" /><div className="caixa pt-20 lg:pt-28"><div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.35fr]"><div><Link href="/" aria-label="Quitanda, página inicial" className="text-[34px] tracking-[-.04em]"><Nome /></Link><p className="mt-5 max-w-[300px] text-white/80">Aplicativos Android baixados direto de quem fez, com a assinatura conferida.</p></div>
    <Coluna t="Loja" l={[["/apps", "Todos os aplicativos"], ["/instalar", "Como instalar"], ["/como-conferimos", "O que conferimos"], ["/publicar", "Publicar"], ["/regras", "Regras"], ["/contato", "Contato"]]} fim={<li><Acesso className="hover:text-folha" /></li>} /><Coluna t="Seções" l={CATEGORIAS.slice(0, 7).map((c) => [`/apps?categoria=${encodeURIComponent(c)}`, c])} /><Coluna t="Documentos" l={LEGAL_LINKS} /></div>
    <div className="mt-20 flex items-center justify-between gap-6 border-t border-white/50 py-7 text-[15px]"><p>Quitanda, de Estevam Souza, {new Date().getFullYear()}. Android é marca da Google LLC. Loja independente.</p><Topo /></div></div></footer>;
}
export function Titulo({ t, s, trilha, children }: { t: string; s?: React.ReactNode; trilha?: [string, string][]; children?: React.ReactNode }) {
  return <section className="escuro relative isolate overflow-hidden bg-preto text-white"><div className="caixa pb-14 pt-16 lg:pb-20 lg:pt-24">{trilha && <nav aria-label="Você está em" className="mb-7 flex flex-wrap gap-2 text-[15px] text-white/75">{trilha.map(([h, n]) => <span key={h} className="flex gap-2"><Link href={h} className="hover:text-white hover:underline">{n}</Link><span aria-hidden>/</span></span>)}</nav>}<h1 className="max-w-[17ch]">{t}</h1>{s && <div className="mt-6 max-w-[62ch] text-[clamp(17px,1.35vw,20px)] text-white/85">{s}</div>}{children}</div></section>;
}
