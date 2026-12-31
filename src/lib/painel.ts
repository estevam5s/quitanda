import "server-only";
import { q } from "./db";
import { explicar } from "./permissoes";
import { falta, porNoAr, type App, type Versao } from "./loja";

export const PERIODOS = [7, 30, 90, 365] as const;
export const periodo = (v?: string) => (PERIODOS as readonly number[]).includes(Number(v)) ? Number(v) : 30;
const HOJE = "(now() at time zone 'America/Sao_Paulo')::date";
export type LinhaNumero = { id: number; nome: string; pacote: string; vistas: number; baixas: number; vantes: number; bantes: number };
/** Cada aplicativo no período escolhido e no período igual logo antes. */
export const porApp = (ids: number[], n: number) => q<LinhaNumero>(`select a.id, a.nome, a.pacote,
  coalesce(sum(c.n) filter (where c.tipo='vista' and c.dia > ${HOJE}-$2::int),0)::int vistas, coalesce(sum(c.n) filter (where c.tipo='baixa' and c.dia > ${HOJE}-$2::int),0)::int baixas,
  coalesce(sum(c.n) filter (where c.tipo='vista' and c.dia <= ${HOJE}-$2::int),0)::int vantes, coalesce(sum(c.n) filter (where c.tipo='baixa' and c.dia <= ${HOJE}-$2::int),0)::int bantes
  from apps a left join contagens c on c.app_id=a.id and c.dia > ${HOJE}-($2::int*2) where a.id=any($1) group by a.id order by 5 desc, 4 desc, a.nome`, [ids, n]);
export const porDia = (ids: number[], n: number) => q<{ dia: string; d: string; a: number; b: number; s: number }>(`select to_char(d,'YYYY-MM-DD') dia, to_char(d,'DD/MM') d, coalesce(sum(n) filter (where tipo='vista' and app_id=any($1)),0)::int a, coalesce(sum(n) filter (where tipo='baixa' and app_id=any($1)),0)::int b, coalesce(sum(n) filter (where tipo='visita'),0)::int s from generate_series(${HOJE}-($2::int-1),${HOJE},'1 day') d left join contagens c on c.dia=d::date group by d.d order by d.d`, [ids, n]);
/** Variação em relação ao período anterior. Sem base para comparar, não inventa porcentagem. */
export const varia = (agora: number, antes: number) => (antes ? Math.round((100 * (agora - antes)) / antes) : null);

export type VersaoApp = Versao & { nome: string; pacote: string; app_situacao: string; autor: string; autor_id: number };
export const todasVersoes = (dono: boolean, id: number) => q<VersaoApp>("select v.*, a.nome, a.pacote, a.situacao app_situacao, a.autor_id, u.name autor from versoes v join apps a on a.id=v.app_id join admins u on u.id=a.autor_id where $1 or a.autor_id=$2 order by v.id desc limit 1000", [dono, id]);

export type Ponto = { k: "erro" | "aviso" | "info"; t: string; como: string };
/** Nível de Android que o Google pede hoje para aplicativo novo. O telefone avisa quando o alvo é antigo demais. */
export const ALVO = 35, ALVO_MINIMO = 24;
export function examinar(a: App, v: Versao | undefined, telas: number, semResposta: number): Ponto[] {
  const r: Ponto[] = [];
  if (!v) return [{ k: "erro", t: "Sem arquivo guardado", como: "Envie um APK para esta ficha." }];
  for (const f of falta(a, telas, v.permissoes)) r.push({ k: "erro", t: `Falta ${f}`, como: "Complete na ficha do aplicativo." });
  if (v.alvo_sdk < ALVO_MINIMO) r.push({ k: "erro", t: `Feito para o Android de nível ${v.alvo_sdk}`, como: `Os telefones mais novos recusam a instalação. Aumente o targetSdk para ${ALVO}.` });
  else if (v.alvo_sdk < ALVO) r.push({ k: "aviso", t: `targetSdk ${v.alvo_sdk}, abaixo de ${ALVO}`, como: "Funciona, mas o telefone aplica regras antigas. Atualize na próxima versão." });
  if (/^v?1$/i.test(v.esquema.trim())) r.push({ k: "aviso", t: "Assinatura só no formato v1", como: "Assine também com v2 ou v3: confere mais rápido e protege melhor." });
  if (!a.registrado) r.push({ k: "aviso", t: "Pacote não marcado como registrado no Google", como: "Registre o nome do pacote e a assinatura no Android Developer Console e marque na ficha." });
  const forte = explicar(v.permissoes).pede.filter((p) => /SMS|ACCESSIBILITY|MANAGE_EXTERNAL|SYSTEM_ALERT|BACKGROUND_LOCATION|CALL_LOG|USAGE_STATS|INSTALL_PACKAGES/.test(p.id));
  if (forte.length) r.push({ k: "aviso", t: `Pede acesso forte: ${forte.map((p) => p.texto.toLowerCase()).join(", ")}`, como: "Explique na descrição por que precisa. É o que mais faz a pessoa desistir." });
  for (const t of v.avisos) r.push({ k: t.startsWith("Dentro do pacote") ? "erro" : "aviso", t, como: "Aviso da conferência do pacote." });
  if (semResposta) r.push({ k: "info", t: `${semResposta} ${semResposta === 1 ? "avaliação" : "avaliações"} sem resposta`, como: "Responda em Avaliações." });
  if (a.publicada_em && Date.now() - +new Date(a.publicada_em) > 365 * 864e5) r.push({ k: "info", t: "Mais de um ano sem versão nova", como: "Confira se ainda funciona no Android atual." });
  return r;
}
export const nota = (p: Ponto[]) => Math.max(0, 100 - p.reduce((t, x) => t + { erro: 25, aviso: 8, info: 2 }[x.k], 0));

/** A cada minuto: põe no ar o que foi aprovado e chegou a hora. */
export async function cumprirAgenda() {
  const l = await q<{ id: number; pacote: string; versao: string }>("select v.id, a.pacote, v.versao from versoes v join apps a on a.id=v.app_id join admins u on u.id=a.autor_id where v.situacao='revisao' and v.aprovada and v.arquivo and v.agendada_em<=now() and a.situacao<>'retirado' and not u.suspenso order by v.agendada_em limit 20");
  for (const v of l) try { await porNoAr(v.id); await q("update versoes set agendada_em=null, aprovada=false where id=$1", [v.id]); await q("insert into audit_log (admin_id, action, target, detail, ip) values (null,'publicar_agendada',$1,'{}','agenda')", [`${v.pacote} ${v.versao}`]); } catch (e) { console.error("[quitanda] agenda", v.id, (e as Error).message); }
}

export type Colecao = { id: number; slug: string; nome: string; texto: string; ordem: number; publicada: boolean; apps: number[] };
export const colecoes = () => q<Colecao>("select c.*, coalesce((select json_agg(x.app_id order by x.ordem) from colecao_apps x where x.colecao_id=c.id),'[]') apps from colecoes c order by c.ordem, c.id");
export type Registro = { id: string; action: string; target: string | null; ip: string | null; at: string; who: string | null };
export const historico = (dono: boolean, id: number, t: string, acao: string, antes: number, n: number) => q<Registro>("select l.id, l.action, l.target, l.ip, l.at, a.name who from audit_log l left join admins a on a.id=l.admin_id where ($1 or l.admin_id=$2) and ($3='' or l.target ilike '%'||$3||'%' or a.name ilike '%'||$3||'%') and ($4='' or l.action=$4) and ($5=0 or l.id<$5) order by l.id desc limit $6", [dono, id, t.replace(/[%_\\]/g, " ").trim(), acao, antes, n]);
