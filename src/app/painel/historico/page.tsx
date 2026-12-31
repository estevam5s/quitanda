import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { historico } from "@/lib/painel";
import { PageTitle, Pane, Vazio } from "@/components/painel/ui";
export const metadata = { title: "Histórico" };
const POR = 60;
export default async function Historico({ searchParams }: { searchParams: Promise<{ q?: string; acao?: string; antes?: string }> }) {
  const a = await requireAdmin(), dono = a.role === "admin", p = await searchParams, t = String(p.q ?? "").slice(0, 60), acao = String(p.acao ?? "").slice(0, 60), antes = Math.min(2e9, Math.max(0, Math.floor(Number(p.antes)) || 0));
  const [l, ac] = await Promise.all([historico(dono, a.id, t, acao, antes, POR + 1), q<{ action: string }>("select distinct action from audit_log where $1 or admin_id=$2 order by 1", [dono, a.id])]), f = (x: Record<string, string>) => new URLSearchParams(Object.entries({ q: t, acao, ...x }).filter(([, v]) => v)).toString();
  return <><PageTitle title="Histórico" sub={dono ? "Tudo o que foi feito na loja, por você e por quem publica. Fica guardado por 12 meses." : "Tudo o que você fez aqui. Fica guardado por 12 meses."}><a href={`/painel/historico/csv?${f({})}`} className="cb-btn">Baixar planilha</a></PageTitle>
    <form className="mb-3 flex flex-wrap gap-2"><input name="q" type="search" defaultValue={t} aria-label="Procurar" placeholder="Pacote ou pessoa" className="cb-input sm:w-[260px]" /><select name="acao" defaultValue={acao} aria-label="O que foi feito" className="cb-input sm:w-[230px]"><option value="">Qualquer ação</option>{ac.map((x) => <option key={x.action} value={x.action}>{x.action.replaceAll("_", " ")}</option>)}</select><button className="cb-btn cb-btn-ink h-10">Filtrar</button>{(t || acao || antes > 0) && <Link href="/painel/historico" className="cb-btn cb-btn-ghost h-10">Limpar</Link>}</form>
    {l.length ? <Pane><div className="cb-scroll overflow-x-auto"><table className="cb-table min-w-[680px]"><thead><tr><th>Quando</th><th>O quê</th><th>Em quê</th><th>Quem</th><th className="text-right">De onde</th></tr></thead><tbody>{l.slice(0, POR).map((x) => <tr key={x.id} className="cb-row"><td className="whitespace-nowrap text-muted-foreground">{dateTime(x.at)}</td><td className="font-medium">{x.action.replaceAll("_", " ")}</td><td className="max-w-[300px] truncate font-mono text-[12.5px]">{x.target}</td><td>{x.who ?? "a loja"}</td><td className="text-right font-mono text-[12px] text-muted-foreground">{x.ip}</td></tr>)}</tbody></table></div>{l.length > POR && <Link href={`?${f({ antes: l[POR - 1].id })}`} className="cb-btn mt-4">Mais antigos</Link>}</Pane> : <Vazio>Nada com este filtro.</Vazio>}</>;
}
