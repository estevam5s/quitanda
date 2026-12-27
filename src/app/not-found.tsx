import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Cabeca, Pe } from "@/components/site/casca";
import { Cartao } from "@/components/site/cartao";
import { vitrine } from "@/lib/loja";
export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false, follow: false } };
export default async function NaoAchei() {
  await connection(); const l = await vitrine().then((x) => x.slice(0, 3)).catch(() => []);
  return <div className="site"><Cabeca /><main id="conteudo" tabIndex={-1} className="outline-none"><section className="escuro overflow-hidden bg-preto text-white"><div className="relative grid place-items-center pb-10 pt-16" aria-hidden><span className="gigante">404</span><Image src="/arte/limao.webp" alt="" width={420} height={440} className="boia absolute h-auto w-[clamp(130px,20vw,300px)]" /></div><div className="caixa pb-20 text-center"><h1 className="!text-[clamp(30px,3.6vw,54px)]">Essa caixa está vazia</h1><p className="mx-auto mt-4 max-w-[52ch] text-white/85">O aplicativo saiu da banca, mudou de endereço ou nunca esteve aqui.</p><form role="search" action="/apps" className="mx-auto mt-8 flex max-w-[560px] gap-3 max-sm:flex-col"><label htmlFor="q404" className="sr-only">Procurar aplicativo</label><input id="q404" name="t" type="search" className="campo" placeholder="Nome ou assunto" /><button className="bt bt-luz">Procurar</button></form></div></section>{l.length > 0 && <div className="caixa grid gap-x-9 gap-y-14 py-20 sm:grid-cols-2 lg:grid-cols-3">{l.map((a, i) => <Cartao key={a.id} a={a} i={i} />)}</div>}</main><Pe /></div>;
}
