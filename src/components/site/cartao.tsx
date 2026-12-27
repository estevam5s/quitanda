/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { App } from "@/lib/loja";
import { IconeApp } from "@/components/painel/icone";
const FUNDO = ["#0a0a0a", "#8d9198", "#e4e5e7", "#3a3c40", "#c5c8cd", "#1c1d20"];
/** Cartão da vitrine: a tela do aplicativo sobre um fundo neutro, nome, barra e seção. */
export function Cartao({ a, i = 0, h = "h2" }: { a: App; i?: number; h?: "h2" | "h3" }) {
  const T = h; return <article className="cartao relative"><div className="foto relative aspect-[3/2] overflow-hidden" style={{ background: FUNDO[i % 6] }}>{a.capa ? <img src={`/tela/${a.capa}`} alt="" loading={i < 3 ? "eager" : "lazy"} className="sobe absolute left-1/2 top-[13%] w-[46%] -translate-x-1/2 rounded-[14px] shadow-[0_24px_50px_rgb(0_0_0/.4)]" /> : <span className="absolute inset-0 grid place-items-center"><IconeApp a={a} className="size-28 rounded-[30px]" /></span>}<span aria-hidden className="olho absolute bottom-4 left-4 grid size-[104px] place-items-center rounded-full bg-[linear-gradient(90deg,#2fdc5a,#e6f04a)] text-[15px] font-bold uppercase leading-tight text-[#08130a]">Abrir</span></div>
    <div className="mt-4 flex items-start gap-3.5"><IconeApp a={a} className="size-12 rounded-[13px]" /><div className="min-w-0"><T className="!text-[clamp(23px,2.1vw,31px)] !font-light !leading-[1.1]"><Link href={`/apps/${a.pacote}`} className="after:absolute after:inset-0">{a.nome}</Link> <span aria-hidden className="font-light">/</span> <span className="inline-block align-middle text-[12.5px] font-normal tracking-normal">{a.categoria}</span></T><p className="mt-1 text-[16px] leading-snug text-cinza">{a.resumo}</p></div></div></article>;
}
export const Estrelas = ({ n, className = "" }: { n: number; className?: string }) => <span role="img" aria-label={`Nota ${n.toFixed(1).replace(".", ",")} de 5`} className={`relative inline-block whitespace-nowrap text-[18px] leading-none tracking-[2px] ${className}`}><span className="text-black/20">★★★★★</span><span className="absolute inset-y-0 left-0 overflow-hidden text-preto" style={{ width: `${(n / 5) * 100}%` }}>★★★★★</span></span>;
export const Dobra = ({ t, children, id }: { t: string; children: React.ReactNode; id?: string }) => <details className="dobra" id={id}><summary>{t}</summary><div>{children}</div></details>;
