import "server-only";
import { mkdir, open, rename, rm, stat, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { pool, one, q } from "./db";
import { ErroApk, lerApk, type Apk } from "./apk";
import { explicar } from "./permissoes";
import type { Admin } from "./auth";

export class ErroLoja extends Error {}
export const DADOS = process.env.DADOS || "/dados";
export const MAX_APK = 200 * 1048576, COTA = 1200 * 1048576, TOTAL = 12 * 1073741824, GUARDA = 3;
export const arqApk = (v: number) => path.join(DADOS, "apks", `${v}.apk`), arqIcone = (a: number) => path.join(DADOS, "icones", String(a)), arqTela = (t: number) => path.join(DADOS, "telas", String(t));
export const pastas = () => Promise.all(["apks", "icones", "telas", "tmp"].map((p) => mkdir(path.join(DADOS, p), { recursive: true })));

export type App = {
  id: number; autor_id: number; pacote: string; nome: string; resumo: string; descricao: string; categoria: string; acesso: string; site: string | null; privacidade_url: string | null; codigo_url: string | null; icone: string | null; icone_em: string;
  certificado: string; situacao: string; visibilidade: string; destaque: boolean; registrado: boolean; capa: number | null; motivo: string; criado_em: string; atualizado_em: string; publicado_em: string | null;
  autor: string; apelido: string; confiavel: boolean; versao: string | null; codigo: number | null; versao_id: number | null; tamanho: string | null; min_sdk: number | null; publicada_em: string | null; permissoes: string[] | null; baixas: number; vistas: number; nota: number | null; notas: number;
};
export type Versao = { id: number; app_id: number; codigo: number; versao: string; novidades: string; tamanho: string; sha256: string; min_sdk: number; alvo_sdk: number; permissoes: string[]; abis: string[]; esquema: string; assinante: string; avisos: string[]; origem: string; situacao: string; arquivo: boolean; em: string; publicada_em: string | null; agendada_em: string | null; aprovada: boolean };
const BASE = `select a.*, u.name autor, u.apelido, u.confiavel, v.versao, v.codigo, v.id versao_id, v.tamanho, v.min_sdk, v.publicada_em, v.permissoes,
  coalesce(c.baixas,0)::int baixas, coalesce(c.vistas,0)::int vistas, n.nota, coalesce(n.notas,0)::int notas, (select min(id) from telas t where t.app_id=a.id) capa
  from apps a join admins u on u.id=a.autor_id
  left join lateral (select * from versoes v where v.app_id=a.id and v.situacao='no_ar' order by codigo desc, id desc limit 1) v on true
  left join lateral (select sum(n) filter (where tipo='baixa') baixas, sum(n) filter (where tipo='vista') vistas from contagens where app_id=a.id) c on true
  left join lateral (select round(avg(nota),1)::float8 nota, count(*) notas from avaliacoes where app_id=a.id and not oculta) n on true`;
const PUBLICO = "a.situacao='no_ar' and v.id is not null and not u.suspenso";
export type Filtro = { t?: string; categoria?: string; ordem?: string; autor?: string; acesso?: string };
export function vitrine(f: Filtro = {}) {
  const o = f.ordem === "nome" ? "lower(a.nome)" : f.ordem === "novos" ? "a.publicado_em desc" : f.ordem === "nota" ? "n.nota desc nulls last, c.baixas desc nulls last" : f.ordem === "atualizados" ? "v.publicada_em desc" : "a.destaque desc, c.baixas desc nulls last, a.publicado_em desc";
  return q<App>(`${BASE} where ${PUBLICO} and a.visibilidade='publico' and ($1='' or translate(lower(a.nome||' '||a.resumo||' '||a.categoria||' '||a.pacote||' '||u.name),'áàâãéêíóôõúüç','aaaaeeiooouuc') like '%'||translate(lower($1),'áàâãéêíóôõúüç','aaaaeeiooouuc')||'%') and ($2='' or a.categoria=$2) and ($3='' or u.apelido=$3) and ($4='' or a.acesso=$4) order by ${o}, a.id limit 200`, [(f.t ?? "").slice(0, 60).replace(/[%_\\]/g, " ").trim(), f.categoria ?? "", f.autor ?? "", f.acesso ?? ""]);
}
export const appPublico = (pacote: string) => one<App>(`${BASE} where ${PUBLICO} and a.pacote=$1`, [pacote]);
export const appPorId = (id: number) => (Number.isInteger(id) && id > 0 ? one<App>(`${BASE} where a.id=$1`, [id]) : Promise.resolve(null));
export const meus = (a: Admin) => q<App>(`${BASE} where $1 or a.autor_id=$2 order by a.situacao='revisao' desc, a.atualizado_em desc limit 500`, [a.role === "admin", a.id]);
export const versoes = (app: number) => q<Versao>("select * from versoes where app_id=$1 order by id desc limit 60", [app]);
export const telas = (app: number) => q<{ id: number; largura: number; altura: number }>("select id,largura,altura from telas where app_id=$1 order by id", [app]);
export type Avaliacao = { id: number; app_id: number; admin_id: number; nota: number; texto: string; resposta: string; oculta: boolean; em: string; autor: string; apelido: string };
export const avaliacoes = (app: number, todas = false) => q<Avaliacao>("select v.*, u.name autor, u.apelido from avaliacoes v join admins u on u.id=v.admin_id where v.app_id=$1 and ($2 or not v.oculta) order by v.em desc limit 100", [app, todas]);
/** Só o dono da loja ou o dono do aplicativo passa daqui. */
export async function meuApp(a: Admin, id: number) { const x = await appPorId(id); if (!x || (a.role !== "admin" && x.autor_id !== a.id)) throw new ErroLoja("Aplicativo não encontrado."); return x; }
export const contar = (app: number, tipo: "visita" | "vista" | "baixa") => q("insert into contagens values ((now() at time zone 'America/Sao_Paulo')::date,$1,$2,1) on conflict (dia,app_id,tipo) do update set n=contagens.n+1", [app, tipo]).catch(() => {});
export const robo = (ua: string | null) => !ua || /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|headless|python|monitor/i.test(ua);

export const falta = (a: App, telas: number, perm: string[]) => [
  a.resumo.length < 20 && "um resumo de pelo menos 20 letras", a.descricao.length < 80 && "uma descrição de pelo menos 80 letras", !a.icone && "um ícone", telas < 1 && "pelo menos uma tela",
  !a.privacidade_url && explicar(perm).pede.length > 0 && "o endereço da política de privacidade, porque o aplicativo pede acesso a dados do aparelho",
].filter((x): x is string => !!x);

/* ---------- recebimento ---------- */
let fila: Promise<unknown> = Promise.resolve();
/** Uma conferência por vez: a máquina é pequena. */
const naVez = <T,>(f: () => Promise<T>) => { const r = fila.then(f, f); fila = r.catch(() => {}); return r; };

export async function guardarEnvio(corpo: ReadableStream<Uint8Array>) {
  await pastas(); const tmp = path.join(DADOS, "tmp", randomBytes(12).toString("hex")), f = await open(tmp, "wx"); let n = 0;
  try { for await (const c of corpo as unknown as AsyncIterable<Uint8Array>) { n += c.length; if (n > MAX_APK) throw new ErroLoja("O arquivo passa de 200 MB."); await f.write(c); } }
  catch (e) { await f.close(); await rm(tmp, { force: true }); throw e; }
  await f.close(); if (!n) { await rm(tmp, { force: true }); throw new ErroLoja("Nenhum arquivo chegou."); } return tmp;
}
export async function receber(a: Admin, tmp: string, novidades: string, origem: "painel" | "chave", esperado?: number) {
  try { return await naVez(async () => registrar(a, tmp, await lerApk(tmp), novidades, origem, esperado)); }
  catch (e) { if (e instanceof ErroApk) throw new ErroLoja(e.message); throw e; } finally { await rm(tmp, { force: true }); }
}
async function registrar(a: Admin, tmp: string, x: Apk, novidades: string, origem: string, esperado?: number) {
  if (x.depuravel || x.soTeste) throw new ErroLoja("Este é um pacote de desenvolvimento. Gere a versão de produção (release).");
  if (x.certDeTeste) throw new ErroLoja("O pacote está assinado com a chave de teste do Android, que qualquer pessoa tem. Assine com uma chave sua.");
  const app = await one<{ id: number; autor_id: number; certificado: string; situacao: string; icone: string | null }>("select id,autor_id,certificado,situacao,icone from apps where pacote=$1", [x.pacote]);
  if (app && app.autor_id !== a.id && a.role !== "admin") throw new ErroLoja("Este nome de pacote já é de outra conta. Se o aplicativo é seu, fale com a gente pela página de contato.");
  if (esperado && app?.id !== esperado) throw new ErroLoja(`Este arquivo é do pacote ${x.pacote}, que não é o deste aplicativo.`);
  const ult = app && await one<{ codigo: number; versao: string; permissoes: string[] }>("select codigo,versao,permissoes from versoes where app_id=$1 and situacao in ('no_ar','antiga','revisao') order by codigo desc, id desc limit 1", [app.id]);
  if (app) {
    if (app.certificado !== x.certificado) throw new ErroLoja("A assinatura não é a mesma das versões anteriores. O Android recusaria a atualização. Assine com a chave de sempre.");
    if (await one("select 1 from versoes where app_id=$1 and sha256=$2", [app.id, x.sha256])) throw new ErroLoja("Este mesmo arquivo já foi enviado.");
    if (ult && x.codigo < ult.codigo) throw new ErroLoja(`O versionCode ${x.codigo} é menor que o da última versão (${ult.codigo}). Aumente e gere de novo.`);
    if (ult && x.codigo === ult.codigo) x.avisos.push(`O versionCode continua ${x.codigo}, igual ao da versão ${ult.versao}. Instala por cima, mas o telefone não percebe que é novidade. Aumente na próxima.`);
  } else if (a.role !== "admin" && (await one<{ n: number }>("select count(*)::int n from apps where autor_id=$1", [a.id]))!.n >= 20) throw new ErroLoja("Cada conta publica até 20 aplicativos. Para mais, fale com a gente.");
  const uso = await one<{ meu: string; tudo: string }>("select coalesce(sum(v.tamanho) filter (where p.autor_id=$1),0) meu, coalesce(sum(v.tamanho),0) tudo from versoes v join apps p on p.id=v.app_id where v.arquivo", [a.id]);
  if (a.role !== "admin" && Number(uso!.meu) + x.tamanho > COTA) throw new ErroLoja("O espaço da sua conta acabou (1,2 GB). Apague versões antigas.");
  if (Number(uso!.tudo) + x.tamanho > TOTAL) throw new ErroLoja("A loja está sem espaço no momento. Avise pela página de contato.");
  const grave = x.avisos.some((t) => t.startsWith("Dentro do pacote")), novas = ult ? explicar(x.permissoes).pede.filter((p) => !explicar(ult.permissoes).pede.some((o) => o.texto === p.texto)) : [];
  if (novas.length) x.avisos.push(`Passou a pedir: ${novas.map((p) => p.texto.toLowerCase()).join(", ")}.`);
  const conf = await one<{ confiavel: boolean }>("select confiavel from admins where id=$1", [a.id]), direto = app?.situacao === "no_ar" && (a.role === "admin" || (!!conf?.confiavel && !grave && !novas.length));
  const c = await pool.connect(); let id = app?.id ?? 0, v = 0;
  try {
    await c.query("begin");
    if (!app) id = (await c.query("insert into apps (autor_id,pacote,nome,certificado,icone) values ($1,$2,$3,$4,$5) returning id", [a.id, x.pacote, x.nome, x.certificado, x.icone?.tipo ?? null])).rows[0].id;
    v = (await c.query("insert into versoes (app_id,codigo,versao,novidades,tamanho,sha256,min_sdk,alvo_sdk,permissoes,abis,esquema,assinante,avisos,origem) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id", [id, x.codigo, x.versao, novidades.slice(0, 2000), x.tamanho, x.sha256, x.minSdk, x.alvoSdk, JSON.stringify(x.permissoes), JSON.stringify(x.abis), x.esquema, x.assinante, JSON.stringify(x.avisos), origem])).rows[0].id;
    await rename(tmp, arqApk(v)); if (x.icone && !app?.icone) await writeFile(arqIcone(id), x.icone.dados);
    await c.query("update apps set atualizado_em=now(), icone=coalesce(icone,$2) where id=$1", [id, x.icone?.tipo ?? null]); await c.query("commit");
  } catch (e) { await c.query("rollback"); if (v) await rm(arqApk(v), { force: true }); throw e; } finally { c.release(); }
  if (direto) await porNoAr(v);
  return { app: id, versao_id: v, pacote: x.pacote, nome: x.nome, versao: x.versao, codigo: x.codigo, sha256: x.sha256, novo: !app, situacao: direto ? "no_ar" : "revisao", avisos: x.avisos };
}
/** Põe a versão no ar, aposenta a anterior e guarda só os últimos arquivos. */
export async function porNoAr(versao: number) {
  const v = await one<{ app_id: number }>("select app_id from versoes where id=$1 and arquivo", [versao]); if (!v) throw new ErroLoja("O arquivo desta versão não está mais guardado.");
  await q("update versoes set situacao='antiga' where app_id=$1 and situacao='no_ar' and id<>$2", [v.app_id, versao]);
  await q("update versoes set situacao='no_ar', publicada_em=coalesce(publicada_em,now()), agendada_em=null, aprovada=false where id=$1", [versao]);
  await q("update apps set situacao='no_ar', motivo='', publicado_em=coalesce(publicado_em,now()), atualizado_em=now() where id=$1", [v.app_id]);
  const velhas = await q<{ id: number }>("update versoes set arquivo=false where id in (select id from versoes where app_id=$1 and arquivo and situacao in ('antiga','recusada') order by id desc offset $2) returning id", [v.app_id, GUARDA - 1]);
  await Promise.all(velhas.map((x) => rm(arqApk(x.id), { force: true })));
}
export async function apagarApp(id: number) {
  const [v, t] = await Promise.all([versoes(id), telas(id)]);
  await q("delete from apps where id=$1", [id]); await q("delete from contagens where app_id=$1", [id]);
  await Promise.all([...v.map((x) => arqApk(x.id)), ...t.map((x) => arqTela(x.id)), arqIcone(id)].map((f) => rm(f, { force: true })));
}
/** Arquivos órfãos de envios interrompidos. */
export async function varrer() { await pastas(); const { readdir } = await import("node:fs/promises"), d = path.join(DADOS, "tmp"); for (const f of await readdir(d)) { const s = await stat(path.join(d, f)).catch(() => null); if (s && Date.now() - s.mtimeMs > 3_600_000) await rm(path.join(d, f), { force: true }); } }
