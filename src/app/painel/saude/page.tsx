import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { meus } from "@/lib/loja";
import { ALVO, examinar, nota, todasVersoes } from "@/lib/painel";
import { SITUACAO } from "@/lib/marca";
import { Badge, Nota, Numero, PageTitle, Pane, Vazio } from "@/components/painel/ui";
import { IconeApp } from "@/components/painel/icone";
export const metadata = { title: "Saúde dos aplicativos" };
const NOME = { erro: "corrigir", aviso: "melhorar", info: "lembrete" };
export default async function Saude() {
  const a = await requireAdmin(), dono = a.role === "admin", l = await meus(a), ids = l.map((x) => x.id);
  const [vs, extra] = await Promise.all([todasVersoes(dono, a.id), q<{ id: number; telas: number; sem: number }>("select a.id, (select count(*)::int from telas t where t.app_id=a.id) telas, (select count(*)::int from avaliacoes v where v.app_id=a.id and v.resposta='' and not v.oculta) sem from apps a where a.id=any($1)", [ids])]);
  const r = l.filter((x) => x.situacao !== "retirado").map((x) => { const e = extra.find((y) => y.id === x.id), v = vs.find((y) => y.id === x.versao_id) ?? vs.find((y) => y.app_id === x.id && y.arquivo), p = examinar(x, v, e?.telas ?? 0, e?.sem ?? 0); return { x, p, n: nota(p) }; }).sort((x, y) => x.n - y.n), tudo = r.flatMap((x) => x.p);
  return <><PageTitle title="Saúde dos aplicativos" sub={`O que falta em cada ficha e em cada pacote, do mais urgente para o mais tranquilo. A referência do Android hoje é o nível ${ALVO}.`} />
    {r.length ? <><div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4"><Numero rotulo="Nota média" valor={Math.round(r.reduce((t, x) => t + x.n, 0) / r.length)} sub="de 0 a 100" /><Numero rotulo="Para corrigir" valor={tudo.filter((x) => x.k === "erro").length} sub="impedem ou atrapalham" /><Numero rotulo="Para melhorar" valor={tudo.filter((x) => x.k === "aviso").length} sub="funcionam, mas pedem atenção" /><Numero rotulo="Sem pendência" valor={r.filter((x) => !x.p.length).length} sub={`de ${r.length}`} /></div>
      <div className="grid gap-3">{r.map(({ x, p, n }) => <Pane key={x.id}><div className="flex flex-wrap items-center gap-4"><IconeApp a={x} /><div className="min-w-0 flex-1"><h2 className="text-[16px] font-semibold tracking-tight"><Link href={`/painel/apps/${x.id}`} className="hover:underline">{x.nome}</Link></h2><p className="truncate text-[12.5px] text-muted-foreground">{x.versao ? `versão ${x.versao}` : "sem versão no ar"}, {SITUACAO[x.situacao][0].toLowerCase()}</p></div><Nota v={n} /></div>{p.length ? <ul className="mt-4 grid gap-2.5">{p.map((y, i) => <li key={i} className="grid items-start gap-x-3 gap-y-1 border-t border-border pt-2.5 text-[13.5px] sm:grid-cols-[96px_1fr_1fr]"><span><Badge k={y.k}>{NOME[y.k]}</Badge></span><b className="min-w-0 break-words font-medium">{y.t}</b><span className="text-muted-foreground">{y.como}</span></li>)}</ul> : <p className="mt-3 text-[13.5px] text-muted-foreground">Nada a fazer aqui.</p>}</Pane>)}</div></> : <Vazio>Envie o primeiro aplicativo para ver a conferência.</Vazio>}</>;
}
