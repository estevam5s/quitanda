import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { date, dateTime } from "@/lib/format";
import { todasVersoes } from "@/lib/painel";
import { Badge, Campo, Certeza, Enviar, Form, PageTitle, Pane, Vazio } from "@/components/painel/ui";
import { marcarData, tirarData } from "../acoes-loja";
export const metadata = { title: "Agenda" };
const local = (d: Date) => new Date(+d - 3 * 36e5).toISOString().slice(0, 16);
export default async function Agenda() {
  const a = await requireAdmin(), dono = a.role === "admin", l = await todasVersoes(dono, a.id), esp = l.filter((v) => v.situacao === "revisao" && v.arquivo), marc = esp.filter((v) => v.agendada_em).sort((x, y) => +new Date(x.agendada_em!) - +new Date(y.agendada_em!)), sem = esp.filter((v) => !v.agendada_em);
  const saiu = await q<{ id: number; nome: string; versao: string; publicada_em: string; app_id: number }>("select v.id, a.nome, v.versao, v.publicada_em, v.app_id from versoes v join apps a on a.id=v.app_id where v.publicada_em is not null and ($1 or a.autor_id=$2) order by v.publicada_em desc limit 12", [dono, a.id]);
  const amanha = new Date(Date.now() + 864e5); amanha.setUTCHours(12, 0, 0, 0);
  return <><PageTitle title="Agenda" sub={dono ? "Escolha o dia e a hora de cada versão. A loja publica sozinha, no horário de Brasília." : "Marque quando a versão deve sair. Ela vai ao ar nessa hora se a revisão já tiver aprovado."} />
    <div className="grid items-start gap-3 lg:grid-cols-[1.5fr_1fr]"><div className="grid gap-3">
      <Pane title="Com data marcada">{marc.length ? <ul className="grid gap-4">{marc.map((v) => <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 first:border-0 first:pt-0"><div><p className="cb-num text-[20px]">{dateTime(v.agendada_em)}</p><p className="mt-1 text-[14px]"><Link href={`/painel/apps/${v.app_id}`} className="font-semibold hover:underline">{v.nome}</Link> <span className="font-mono">{v.versao}</span></p><p className="mt-1.5">{v.aprovada ? <Badge k="ok">aprovada, sai sozinha</Badge> : <Badge k="aviso">espera a revisão</Badge>}</p></div><Certeza action={tirarData} campos={{ id: String(v.id) }} pergunta="Tirar a data?">Tirar a data</Certeza></li>)}</ul> : <Vazio>Nenhuma versão com data marcada.</Vazio>}</Pane>
      <Pane title="Esperando para sair">{sem.length ? <ul className="grid gap-5">{sem.map((v) => <li key={v.id} className="border-t border-border pt-5 first:border-0 first:pt-0"><p className="mb-3 text-[14px]"><Link href={`/painel/apps/${v.app_id}`} className="font-semibold hover:underline">{v.nome}</Link> <span className="font-mono">{v.versao}</span> <span className="text-muted-foreground">chegou em {date(v.em)}</span></p><Form action={marcarData} className="flex flex-wrap items-end gap-3"><input type="hidden" name="id" value={v.id} /><Campo rotulo="Publicar em"><input type="datetime-local" name="quando" required defaultValue={local(amanha)} className="cb-input sm:w-[230px]" /></Campo><Enviar>Marcar</Enviar></Form></li>)}</ul> : <Vazio>Nenhuma versão esperando. Envie um APK para poder marcar a data.</Vazio>}</Pane>
    </div><Pane title="Saíram por último">{saiu.length ? <ul>{saiu.map((v) => <li key={v.id} className="flex justify-between gap-3 border-t border-border py-2.5 text-[13.5px] first:border-0 first:pt-0"><span className="min-w-0 truncate"><Link href={`/painel/apps/${v.app_id}`} className="font-medium hover:underline">{v.nome}</Link> <span className="font-mono text-muted-foreground">{v.versao}</span></span><span className="whitespace-nowrap text-muted-foreground">{dateTime(v.publicada_em)}</span></li>)}</ul> : <Vazio>Nada publicado ainda.</Vazio>}</Pane></div></>;
}
