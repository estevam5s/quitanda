import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { meus } from "@/lib/loja";
import { Grafico } from "@/components/ui/bento";
import { Barras, Numero, PageTitle, Pane } from "@/components/painel/ui";
export const metadata = { title: "Números" };
export default async function Numeros() {
  const a = await requireAdmin(), l = await meus(a), ids = l.map((x) => x.id), d = await q<{ d: string; a: number; b: number; s: number }>("select to_char(d,'DD/MM') d, coalesce(sum(n) filter (where tipo='vista' and app_id=any($1)),0)::int a, coalesce(sum(n) filter (where tipo='baixa' and app_id=any($1)),0)::int b, coalesce(sum(n) filter (where tipo='visita'),0)::int s from generate_series((now() at time zone 'America/Sao_Paulo')::date-89,(now() at time zone 'America/Sao_Paulo')::date,'1 day') d left join contagens c on c.dia=d::date group by d.d order by d.d", [ids]), s = (k: "a" | "b" | "s") => d.slice(-30).reduce((t, x) => t + x[k], 0);
  const top = (k: "vistas" | "baixas") => [...l].filter((x) => x[k]).sort((x, y) => y[k] - x[k]).slice(0, 12).map((x) => ({ nome: x.nome, valor: x[k], href: `/painel/apps/${x.id}` }));
  return <><PageTitle title="Números" sub="Só totais por dia. A loja não guarda quem viu nem quem baixou, e não conta robôs." /><div className="mb-3 grid gap-3 sm:grid-cols-3"><Numero rotulo="Páginas de aplicativo" valor={s("a").toLocaleString("pt-BR")} sub="30 dias" /><Numero rotulo="Downloads" valor={s("b").toLocaleString("pt-BR")} sub="30 dias" /><Numero rotulo={a.role === "admin" ? "Visitas ao site" : "Viram e baixaram"} valor={a.role === "admin" ? s("s").toLocaleString("pt-BR") : `${s("a") ? Math.min(100, Math.round((100 * s("b")) / s("a"))) : 0}%`} sub="30 dias" /></div><Grafico titulo="Movimento" nomeA="Páginas vistas" nomeB="Downloads" pontos={d} className="mb-3 min-h-[380px]" /><div className="grid gap-3 lg:grid-cols-2"><Pane title="Mais vistos"><Barras itens={top("vistas")} /></Pane><Pane title="Mais baixados"><Barras itens={top("baixas")} /></Pane></div></>;
}
