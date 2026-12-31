import Link from "next/link";
import QR from "qrcode";
import { requireAdmin } from "@/lib/auth";
import { bytes } from "@/lib/format";
import { meus } from "@/lib/loja";
import { android, URL_SITE } from "@/lib/marca";
import { Copiar } from "@/components/painel/copiar";
import { IconeApp } from "@/components/painel/icone";
import { PageTitle, Pane, Vazio } from "@/components/painel/ui";
export const metadata = { title: "Divulgar" };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export default async function Divulgar({ searchParams }: { searchParams: Promise<{ app?: string }> }) {
  const a = await requireAdmin(), pedido = Number((await searchParams).app) || 0, l = (await meus(a)).filter((x) => x.situacao === "no_ar"), x = l.find((y) => y.id === pedido) ?? l[0];
  if (!x) return <><PageTitle title="Divulgar" sub="Link, QR Code e botão para levar gente até a página do seu aplicativo." /><Vazio>Quando um aplicativo seu estiver no ar, o material aparece aqui.</Vazio></>;
  const url = `${URL_SITE}/apps/${x.pacote}`, op = { margin: 2, errorCorrectionLevel: "M" as const, color: { dark: "#0a0a0a", light: "#ffffff" } }, [svg, png] = await Promise.all([QR.toString(url, { ...op, type: "svg" }), QR.toDataURL(url, { ...op, width: 1200 })]);
  const html = `<a href="${url}" style="display:inline-flex;align-items:center;gap:10px;padding:12px 20px;border-radius:999px;background:#0a0a0a;color:#fff;font:600 15px system-ui,sans-serif;text-decoration:none"><span style="width:10px;height:10px;border-radius:50%;background:#2fdc5a"></span>Baixar ${esc(x.nome)} na Quitanda</a>`;
  return <><PageTitle title="Divulgar" sub="Link, QR Code e botão para levar gente até a página do seu aplicativo."><Link href={`/apps/${x.pacote}`} className="cb-btn">Ver a página</Link></PageTitle>
    <nav aria-label="Aplicativo" className="cb-scroll mb-3 flex gap-1.5 overflow-x-auto pb-1">{l.map((y) => <Link key={y.id} href={`?app=${y.id}`} aria-current={y.id === x.id ? "page" : undefined} className={`cb-btn cb-btn-sm ${y.id === x.id ? "cb-btn-ink" : ""}`}>{y.nome}</Link>)}</nav>
    <div className="grid items-start gap-3 lg:grid-cols-[330px_minmax(0,1fr)]"><Pane title="QR Code"><img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} alt={`QR Code da página de ${x.nome}`} width={280} height={280} className="mx-auto w-full max-w-[280px] rounded-[18px]" /><p className="mt-3 text-[12.5px] text-muted-foreground">Abre a página, não o arquivo: assim a pessoa vê as permissões antes de baixar.</p><div className="mt-4 flex flex-wrap gap-2"><a download={`qr-${x.pacote}.png`} href={png} className="cb-btn cb-btn-ink">Baixar PNG</a><a download={`qr-${x.pacote}.svg`} href={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} className="cb-btn">Baixar SVG</a></div></Pane>
      <div className="grid min-w-0 gap-3"><Pane title={<span className="flex items-center gap-3"><IconeApp a={x} className="size-9 rounded-[11px]" />{x.nome}</span>}><div className="grid gap-5"><Copiar rotulo="Link da página" texto={url} /><Copiar rotulo="Mensagem pronta" linhas={5} texto={`${x.nome}: ${x.resumo}\n\nVersão ${x.versao}, ${bytes(x.tamanho ?? 0)}, Android ${android(x.min_sdk ?? 21)} ou mais novo.\n${url}`} /></div></Pane>
        <Pane title="Botão para o seu site"><div className="mb-4 rounded-[18px] bg-muted p-6 text-center" dangerouslySetInnerHTML={{ __html: html }} /><div className="grid gap-5"><Copiar rotulo="HTML" linhas={4} texto={html} /><Copiar rotulo="Markdown, para o README" texto={`[Baixar ${x.nome} na Quitanda](${url})`} /></div></Pane>
        <Pane title="Avisar dentro do aplicativo"><p className="mb-4 text-[13.5px] text-muted-foreground">A consulta aberta devolve a versão atual em JSON. Compare com a instalada e mostre um aviso quando houver uma nova.</p><Copiar rotulo="Endereço da consulta" texto={`${URL_SITE}/api/apps/${x.pacote}`} /></Pane></div></div></>;
}
