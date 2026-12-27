import Link from "next/link";
import { requireDono } from "@/lib/auth";
import { q } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { Badge, Certeza, PageTitle, Pane, Vazio } from "@/components/painel/ui";
import { resolverDenuncia } from "../acoes";
export const metadata = { title: "Denúncias" };
export default async function Denuncias() {
  await requireDono(); const l = await q<{ id: number; motivo: string; texto: string; email: string; resolvida: boolean; em: string; nome: string; app_id: number; situacao: string }>("select d.*, p.nome, p.situacao from denuncias d join apps p on p.id=d.app_id order by d.resolvida, d.id desc limit 200");
  return <><PageTitle title="Denúncias" sub="O que as pessoas avisaram sobre um aplicativo." />{l.length ? <div className="grid gap-3">{l.map((x) => <Pane key={x.id} title={<span className="flex flex-wrap items-center gap-2"><Link href={`/painel/apps/${x.app_id}`} className="hover:underline">{x.nome}</Link><Badge k={x.resolvida ? "nada" : "erro"}>{x.motivo}</Badge></span>} action={<span className="text-[12.5px] text-muted-foreground">{dateTime(x.em)}</span>}><p className="max-w-[80ch] whitespace-pre-wrap break-words text-[14.5px]">{x.texto}</p>{x.email && <p className="mt-2 text-[13px] text-muted-foreground">{x.email}</p>}{!x.resolvida && <div className="mt-4 flex flex-wrap gap-2"><Certeza action={resolverDenuncia} campos={{ id: String(x.id), o: "arquivar" }} pergunta="Arquivar?">Não procede</Certeza>{x.situacao === "no_ar" && <Certeza action={resolverDenuncia} campos={{ id: String(x.id), o: "retirar" }} pergunta="Tirar o aplicativo da loja?">Tirar da loja</Certeza>}</div>}</Pane>)}</div> : <Vazio>Nenhuma denúncia.</Vazio>}</>;
}
