"use server";
import { revalidatePath } from "next/cache";
import { audit, requireAdmin, requireDono } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { fatia } from "@/lib/marca";
import { ErroLoja, falta, meuApp, telas, type Versao } from "@/lib/loja";
import type { Resposta } from "@/components/painel/ui";
const t = (fd: FormData, k: string, n = 300) => String(fd.get(k) ?? "").replace(/\r/g, "").trim().slice(0, n);
const num = (v: unknown) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2e9 ? n : 0; };
async function tenta(f: () => Promise<Resposta>): Promise<Resposta> {
  try { const r = await f(); revalidatePath("/", "layout"); return r; }
  catch (e) { if (e instanceof ErroLoja) return { erro: e.message }; if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e; console.error("[quitanda]", (e as Error).message); return { erro: "Algo falhou no servidor. Tente de novo." }; }
}
/** O campo vem sem fuso ("2027-01-05T09:00") e vale sempre o horário de Brasília. */
export async function marcarData(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const v = await one<Versao>("select * from versoes where id=$1", [num(fd.get("id"))]); if (!v) throw new ErroLoja("Versão não encontrada.");
    const x = await meuApp(a, v.app_id); if (v.situacao !== "revisao" || !v.arquivo) throw new ErroLoja("Só dá para marcar data numa versão que ainda não foi ao ar.");
    const s = t(fd, "quando", 16); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) throw new ErroLoja("Escolha o dia e a hora.");
    const d = new Date(`${s}:00-03:00`); if (Number.isNaN(+d)) throw new ErroLoja("Esta data não existe."); if (+d < Date.now() + 60_000) throw new ErroLoja("Escolha uma hora que ainda não passou."); if (+d > Date.now() + 366 * 864e5) throw new ErroLoja("Marque para até um ano.");
    const f = falta(x, (await telas(x.id)).length, v.permissoes); if (f.length) throw new ErroLoja(`Antes de marcar, falta ${f.join("; ")}.`);
    const dono = a.role === "admin"; await q("update versoes set agendada_em=$2, aprovada=(aprovada and $3) or $3 where id=$1", [v.id, d, dono]);
    if (!dono && x.situacao !== "no_ar") await q("update apps set situacao='revisao', atualizado_em=now() where id=$1", [x.id]);
    await audit(a.id, "marcar_data", `${x.pacote} ${v.versao}`); const h = d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    return { ok: dono ? `Vai ao ar em ${h}.` : `Marcado para ${h}. Sai nessa hora se a revisão aprovar antes.` };
  });
}
export async function tirarData(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const v = await one<Versao>("select * from versoes where id=$1", [num(fd.get("id"))]); if (!v) throw new ErroLoja("Versão não encontrada."); const x = await meuApp(a, v.app_id); await q("update versoes set agendada_em=null, aprovada=false where id=$1 and situacao='revisao'", [v.id]); await audit(a.id, "tirar_data", `${x.pacote} ${v.versao}`); return { ok: "Data retirada. A versão voltou para a revisão." }; });
}
export async function salvarColecao(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireDono();
  return tenta(async () => {
    const id = num(fd.get("id")), nome = t(fd, "nome", 50), slug = fatia(t(fd, "slug", 40) || nome).replace(/^-|-$/g, ""), apps = [...new Set(fd.getAll("apps").map(num).filter(Boolean))].slice(0, 30);
    if (nome.length < 3 || slug.length < 3) throw new ErroLoja("Dê um nome de 3 letras ou mais."); if (await one("select 1 from colecoes where slug=$1 and id<>$2", [slug, id])) throw new ErroLoja("Já existe uma coleção com este endereço.");
    const pub = fd.get("publicada") === "on"; if (pub && !apps.length) throw new ErroLoja("Escolha pelo menos um aplicativo antes de mostrar no site.");
    const v = [nome, slug, t(fd, "texto", 300), Math.min(999, num(fd.get("ordem")) || 100), pub];
    const c = id ? await one<{ id: number }>("update colecoes set nome=$1,slug=$2,texto=$3,ordem=$4,publicada=$5 where id=$6 returning id", [...v, id]) : await one<{ id: number }>("insert into colecoes (nome,slug,texto,ordem,publicada) values ($1,$2,$3,$4,$5) returning id", v);
    if (!c) throw new ErroLoja("Coleção não encontrada.");
    await q("with fora as (delete from colecao_apps where colecao_id=$1 and not (app_id=any($2::int[]))) insert into colecao_apps (colecao_id,app_id,ordem) select $1, x.id, x.n from unnest($2::int[]) with ordinality x(id,n) join apps p on p.id=x.id on conflict (colecao_id,app_id) do update set ordem=excluded.ordem", [c.id, apps]);
    await audit(a.id, id ? "editar_colecao" : "criar_colecao", slug); return { ok: id ? "Coleção salva." : "Coleção criada." };
  });
}
export async function apagarColecao(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireDono(); return tenta(async () => { const c = await one<{ slug: string }>("delete from colecoes where id=$1 returning slug", [num(fd.get("id"))]); if (!c) throw new ErroLoja("Coleção não encontrada."); await audit(a.id, "apagar_colecao", c.slug); return { ok: "Coleção apagada. Os aplicativos continuam na loja." }; }); }
