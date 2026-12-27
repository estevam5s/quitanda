import { requireDono } from "@/lib/auth";
import { q } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { Badge, PageTitle, Pane, Vazio } from "@/components/painel/ui";
import { mensagem } from "../acoes";
export const metadata = { title: "Mensagens" };
export default async function Mensagens() {
  await requireDono();
  const m = await q<{ id: number; nome: string; email: string; assunto: string; texto: string; lida: boolean; em: string }>("select * from mensagens order by lida, id desc limit 200");
  return <><PageTitle title="Mensagens" sub="O que chega pelo formulário de contato. Cada uma é apagada sozinha depois de 12 meses." />{m.length ? <div className="grid gap-3">{m.map((x) => <Pane key={x.id} title={<span className="flex flex-wrap items-center gap-2">{x.nome}{!x.lida && <Badge k="ok">nova</Badge>}<Badge k="nada">{x.assunto}</Badge></span>} action={<span className="text-[12.5px] text-muted-foreground">{dateTime(x.em)}</span>}><p className="max-w-[80ch] whitespace-pre-wrap break-words text-[14.5px]">{x.texto}</p><div className="mt-4 flex flex-wrap gap-2"><a href={`mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent(`Re: ${x.assunto}`)}`} className="cb-btn cb-btn-sm cb-btn-ink">Responder a {x.email}</a><form action={mensagem} className="flex gap-2"><input type="hidden" name="id" value={x.id} /><button name="o" value={x.lida ? "nova" : "lida"} className="cb-btn cb-btn-sm">{x.lida ? "Marcar como nova" : "Marcar como lida"}</button><button name="o" value="apagar" className="cb-btn cb-btn-sm cb-btn-red">Apagar</button></form></div></Pane>)}</div> : <Vazio>Nenhuma mensagem.</Vazio>}</>;
}
