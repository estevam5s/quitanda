"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { rm, writeFile } from "node:fs/promises";
import { audit, bloqueado, clientIp, logout, registrarTentativa, requireAdmin, requireDono } from "@/lib/auth";
import { hashPassword, sha256, token, verifyPassword } from "@/lib/crypto";
import { one, q } from "@/lib/db";
import { tipoImagem } from "@/lib/apk";
import { CATEGORIAS, fatia } from "@/lib/marca";
import { apagarApp, arqApk, arqIcone, arqTela, ErroLoja, falta, meuApp, meus, pastas, porNoAr, telas, versoes, type Versao } from "@/lib/loja";
import type { Resposta } from "@/components/painel/ui";

const t = (fd: FormData, k: string, n = 300) => String(fd.get(k) ?? "").replace(/\r/g, "").trim().slice(0, n);
const id = (fd: FormData, k = "id") => { const n = Number(fd.get(k)); return Number.isInteger(n) && n > 0 && n < 2e9 ? n : 0; };
const um = <T extends string>(v: string, l: readonly T[]) => (l.includes(v as T) ? (v as T) : l[0]);
const url = (s: string) => { if (!s) return null; try { const u = new URL(s); if (u.protocol === "https:" && !u.username) return u.href; } catch { /* abaixo */ } throw new ErroLoja("Os endereços precisam começar com https://"); };
async function tenta(f: () => Promise<Resposta>): Promise<Resposta> {
  try { const r = await f(); revalidatePath("/", "layout"); return r; }
  catch (e) { if (e instanceof ErroLoja) return { erro: e.message }; if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e; console.error("[quitanda]", (e as Error).message); return { erro: "Algo falhou no servidor. Tente de novo." }; }
}
/** A versão, só se for de um aplicativo da pessoa. */
async function minhaVersao(a: Awaited<ReturnType<typeof requireAdmin>>, n: number) { const v = await one<Versao>("select * from versoes where id=$1", [n]); if (!v) throw new ErroLoja("Versão não encontrada."); return { v, x: await meuApp(a, v.app_id) }; }

export async function salvarFicha(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const x = await meuApp(a, id(fd)), nome = t(fd, "nome", 50); if (nome.length < 2) throw new ErroLoja("Escreva o nome.");
    await q("update apps set nome=$2,resumo=$3,descricao=$4,categoria=$5,acesso=$6,site=$7,privacidade_url=$8,codigo_url=$9,visibilidade=$10,registrado=$11,atualizado_em=now() where id=$1", [x.id, nome, t(fd, "resumo", 140), t(fd, "descricao", 5000), um(t(fd, "categoria"), CATEGORIAS), um(t(fd, "acesso"), ["aberto", "conta", "equipe"]), url(t(fd, "site")), url(t(fd, "privacidade_url")), url(t(fd, "codigo_url")), um(t(fd, "visibilidade"), ["publico", "link"]), fd.get("registrado") === "on"]);
    if (a.role === "admin") await q("update apps set destaque=$2 where id=$1", [x.id, fd.get("destaque") === "on"]);
    await audit(a.id, "editar_ficha", x.pacote); return { ok: "Ficha salva." };
  });
}
async function imagem(fd: FormData, max: number) { const f = fd.get("arquivo"); if (!(f instanceof File) || !f.size) throw new ErroLoja("Escolha uma imagem."); if (f.size > max) throw new ErroLoja("A imagem é grande demais."); const b = Buffer.from(await f.arrayBuffer()), tipo = tipoImagem(b); if (!tipo) throw new ErroLoja("Use PNG, JPG ou WebP."); await pastas(); return { b, tipo }; }
export async function trocarIcone(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const x = await meuApp(a, id(fd)), { b, tipo } = await imagem(fd, 1048576); await writeFile(arqIcone(x.id), b); await q("update apps set icone=$2, icone_em=now() where id=$1", [x.id, tipo]); await audit(a.id, "trocar_icone", x.pacote); return { ok: "Ícone trocado." }; }); }
export async function porTela(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const x = await meuApp(a, id(fd)); if ((await telas(x.id)).length >= 8) throw new ErroLoja("São até 8 telas por aplicativo.");
    const { b, tipo } = await imagem(fd, 3 * 1048576), l = Math.min(8000, Number(fd.get("l")) || 0), h = Math.min(8000, Number(fd.get("h")) || 0); if (l < 200 || h < 200) throw new ErroLoja("A tela é pequena demais: use pelo menos 200 pixels de cada lado.");
    const [n] = await q<{ id: number }>("insert into telas (app_id,tipo,largura,altura) values ($1,$2,$3,$4) returning id", [x.id, tipo, l, h]); await writeFile(arqTela(n.id), b); await q("update apps set atualizado_em=now() where id=$1", [x.id]); return { ok: "Tela incluída." };
  });
}
export async function tirarTela(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const n = id(fd, "tela"), s = await one<{ app_id: number }>("select app_id from telas where id=$1", [n]); if (!s) throw new ErroLoja("Tela não encontrada."); await meuApp(a, s.app_id); await q("delete from telas where id=$1", [n]); await rm(arqTela(n), { force: true }); return { ok: "Tela apagada." }; }); }

/** O dono publica na hora; os outros mandam para a revisão. */
export async function publicarApp(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => {
    const x = await meuApp(a, id(fd)), [vs, ts] = await Promise.all([versoes(x.id), telas(x.id)]), v = vs.find((y) => y.arquivo && ["revisao", "no_ar", "antiga"].includes(y.situacao)); if (!v) throw new ErroLoja("Envie um APK antes.");
    const f = falta(x, ts.length, v.permissoes); if (f.length) throw new ErroLoja(`Falta ${f.join("; ")}.`);
    if (a.role === "admin") { await porNoAr(v.id); await audit(a.id, "publicar", `${x.pacote} ${v.versao}`); return { ok: "No ar." }; }
    if (x.situacao === "no_ar") throw new ErroLoja("O aplicativo já está no ar.");
    await q("update versoes set situacao='revisao' where id=$1", [v.id]); await q("update apps set situacao='revisao', atualizado_em=now() where id=$1", [x.id]); await audit(a.id, "pedir_revisao", x.pacote); return { ok: "Enviado para a revisão. A resposta aparece aqui." };
  });
}
export async function retirarApp(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const x = await meuApp(a, id(fd)); await q("update apps set situacao='retirado', atualizado_em=now() where id=$1", [x.id]); await audit(a.id, "tirar_da_loja", x.pacote); return { ok: "Saiu da loja. Quem já instalou continua com ele." }; }); }
export async function excluirApp(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const x = await meuApp(a, id(fd)); if (x.situacao === "no_ar") throw new ErroLoja("Tire da loja antes de apagar."); await apagarApp(x.id); await audit(a.id, "apagar_aplicativo", x.pacote); redirect("/painel/apps"); }); }
export async function salvarNovidades(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const { v } = await minhaVersao(a, id(fd)); await q("update versoes set novidades=$2 where id=$1", [v.id, t(fd, "novidades", 2000)]); return { ok: "Salvo." }; }); }
/** Volta uma versão guardada: vira a atual da página. */
export async function voltarVersao(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const { v, x } = await minhaVersao(a, id(fd)); if (v.situacao !== "antiga" || x.situacao !== "no_ar") throw new ErroLoja("Só uma versão que já esteve no ar pode voltar."); await porNoAr(v.id); await q("update versoes set situacao='antiga' where app_id=$1 and situacao='no_ar' and id<>$2", [x.id, v.id]); await audit(a.id, "voltar_versao", `${x.pacote} ${v.versao}`); return { ok: `A página voltou a oferecer a ${v.versao}.` }; }); }
export async function apagarVersao(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { const { v, x } = await minhaVersao(a, id(fd)); if (v.situacao === "no_ar") throw new ErroLoja("Esta é a versão no ar. Publique outra antes."); await q("update versoes set arquivo=false, situacao=case when situacao='revisao' then 'recusada' else situacao end where id=$1", [v.id]); await rm(arqApk(v.id), { force: true }); await audit(a.id, "apagar_arquivo", `${x.pacote} ${v.versao}`); return { ok: "Arquivo apagado. O registro da versão fica no histórico." }; }); }

/* ---------- dono da loja ---------- */
export async function julgar(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireDono();
  return tenta(async () => {
    const { v, x } = await minhaVersao(a, id(fd)), motivo = t(fd, "motivo", 1000); if (v.situacao !== "revisao") throw new ErroLoja("Esta versão já foi respondida.");
    if (fd.get("o") === "aprovar") { await porNoAr(v.id); await audit(a.id, "aprovar", `${x.pacote} ${v.versao}`); return { ok: `${x.nome} ${v.versao} está no ar.` }; }
    if (motivo.length < 10) throw new ErroLoja("Escreva o motivo, para a pessoa saber o que corrigir."); await q("update versoes set situacao='recusada' where id=$1", [v.id]);
    await q("update apps set motivo=$2, situacao=case when situacao='no_ar' then situacao else 'recusado' end where id=$1", [x.id, motivo]); await audit(a.id, "recusar", `${x.pacote} ${v.versao}`); return { ok: "Recusado. O motivo aparece para quem enviou." };
  });
}
export async function resolverDenuncia(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireDono(); return tenta(async () => { const n = id(fd), d = await one<{ app_id: number }>("select app_id from denuncias where id=$1", [n]); if (!d) throw new ErroLoja("Denúncia não encontrada."); if (fd.get("o") === "retirar") await q("update apps set situacao='retirado', motivo='Retirado depois de uma denúncia.' where id=$1", [d.app_id]); await q("update denuncias set resolvida=true where id=$1", [n]); await audit(a.id, fd.get("o") === "retirar" ? "retirar_por_denuncia" : "arquivar_denuncia", String(n)); return { ok: "Resolvida." }; }); }
export async function cuidarPessoa(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireDono();
  return tenta(async () => {
    const n = id(fd), o = t(fd, "o"), p = await one<{ id: number; email: string; role: string }>("select id,email,role from admins where id=$1", [n]); if (!p || p.role === "admin") throw new ErroLoja("Esta conta não pode ser mudada aqui.");
    if (o === "confiar" || o === "desconfiar") await q("update admins set confiavel=$2 where id=$1", [n, o === "confiar"]);
    else if (o === "suspender" || o === "liberar") { await q("update admins set suspenso=$2 where id=$1", [n, o === "suspender"]); if (o === "suspender") { await q("update sessions set revoked_at=now() where admin_id=$1 and revoked_at is null", [n]); await q("update chaves set revogada_em=now() where admin_id=$1 and revogada_em is null", [n]); } }
    else if (o === "senha") { const s = token().slice(0, 16) + "7a"; await q("update admins set password_hash=$2, password_changed_at=now() where id=$1", [n, await hashPassword(s)]); await q("update sessions set revoked_at=now() where admin_id=$1 and revoked_at is null", [n]); await audit(a.id, "senha_provisoria", p.email); return { ok: `Senha provisória: ${s}. Aparece só agora. Peça para trocar em Ajustes.` }; }
    else throw new ErroLoja("Ação desconhecida."); await audit(a.id, `${o}_conta`, p.email); return { ok: "Feito." };
  });
}
export async function mensagem(fd: FormData) { const a = await requireDono(), n = id(fd), o = t(fd, "o"); if (o === "apagar") { await q("delete from mensagens where id=$1", [n]); await audit(a.id, "apagar_mensagem", String(n)); } else await q("update mensagens set lida=$2 where id=$1", [n, o === "lida"]); revalidatePath("/painel", "layout"); }
export async function salvarLoja(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireDono(); return tenta(async () => { await q("insert into ajustes values ('loja',$1,now()) on conflict (chave) do update set valor=excluded.valor, em=now()", [JSON.stringify({ cadastro: fd.get("cadastro") === "on" })]); await audit(a.id, "ajustar_loja"); return { ok: "Salvo." }; }); }

/* ---------- avaliações ---------- */
export async function responder(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const n = id(fd), v = await one<{ app_id: number; oculta: boolean }>("select app_id, oculta from avaliacoes where id=$1", [n]); if (!v) throw new ErroLoja("Avaliação não encontrada."); await meuApp(a, v.app_id);
    if (fd.get("o") === "ocultar") { if (a.role !== "admin") throw new ErroLoja("Só a loja esconde avaliações."); await q("update avaliacoes set oculta=not oculta where id=$1", [n]); await audit(a.id, "ocultar_avaliacao", String(n)); return { ok: v.oculta ? "Voltou a aparecer." : "Escondida." }; }
    await q("update avaliacoes set resposta=$2 where id=$1", [n, t(fd, "resposta", 1000)]); return { ok: "Resposta publicada." }; });
}

/* ---------- conta ---------- */
export async function salvarPerfil(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const nome = t(fd, "nome", 60), ap = fatia(t(fd, "apelido", 30)); if (nome.length < 2 || ap.length < 3) throw new ErroLoja("Preencha o nome e um endereço de 3 letras ou mais."); if (await one("select 1 from admins where apelido=$1 and id<>$2", [ap, a.id])) throw new ErroLoja("Este endereço já é de outra pessoa.");
    await q("update admins set name=$2, apelido=$3, site=$4, bio=$5 where id=$1", [a.id, nome, ap, url(t(fd, "site")), t(fd, "bio", 400)]); await audit(a.id, "editar_perfil"); return { ok: "Perfil salvo." }; });
}
export async function criarChave(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const nome = t(fd, "nome", 40); if (nome.length < 2) throw new ErroLoja("Dê um nome à chave, como o do computador que vai usar."); if ((await one<{ n: number }>("select count(*)::int n from chaves where admin_id=$1 and revogada_em is null", [a.id]))!.n >= 5) throw new ErroLoja("São até 5 chaves ativas. Revogue uma.");
    const k = `qt_${token()}`; await q("insert into chaves (admin_id,nome,hash,fim) values ($1,$2,$3,$4)", [a.id, nome, sha256(k), k.slice(-4)]); await audit(a.id, "criar_chave", nome); return { ok: `Copie agora, ela não aparece de novo: ${k}` }; });
}
export async function revogarChave(_: Resposta, fd: FormData): Promise<Resposta> { const a = await requireAdmin(); return tenta(async () => { await q("update chaves set revogada_em=now() where id=$1 and admin_id=$2", [id(fd), a.id]); await audit(a.id, "revogar_chave"); return { ok: "Chave revogada." }; }); }
async function conferirSenha(a: { id: number; email: string }, s: string) { const ip = await clientIp(); if (await bloqueado(a.email, ip)) throw new ErroLoja("Muitas tentativas. Espere 15 minutos."); const c = await one<{ password_hash: string }>("select password_hash from admins where id=$1", [a.id]); if (!(await verifyPassword(s, c!.password_hash))) { await registrarTentativa(a.email, ip, false); throw new ErroLoja("A senha não confere."); } }
export async function trocarSenha(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { const atual = String(fd.get("atual") ?? ""), nova = String(fd.get("nova") ?? ""); await conferirSenha(a, atual);
    if (nova.length < 12 || !/[a-z]/i.test(nova) || !/\d/.test(nova)) throw new ErroLoja("Use 12 letras ou mais, com pelo menos um número."); if (nova !== String(fd.get("repete") ?? "")) throw new ErroLoja("As duas senhas novas estão diferentes."); if (nova === atual) throw new ErroLoja("Escolha uma senha diferente da atual.");
    await q("update admins set password_hash=$2, password_changed_at=now() where id=$1", [a.id, await hashPassword(nova)]); await q("update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [a.id, a.session_id]); await audit(a.id, "trocar_senha"); return { ok: "Senha trocada. As outras sessões foram encerradas." }; });
}
export async function encerrarSessao(fd: FormData) { const a = await requireAdmin(), n = Number(fd.get("id")); await q(n ? "update sessions set revoked_at=now() where admin_id=$1 and id=$2" : "update sessions set revoked_at=now() where admin_id=$1 and id<>$2 and revoked_at is null", [a.id, n || a.session_id]); await audit(a.id, n ? "encerrar_sessao" : "encerrar_outras_sessoes"); revalidatePath("/painel/seguranca"); }
export async function excluirConta(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await requireAdmin();
  return tenta(async () => { if (a.role === "admin") throw new ErroLoja("A conta do dono da loja não pode ser apagada por aqui."); await conferirSenha(a, String(fd.get("senha") ?? "")); for (const x of await meus(a)) await apagarApp(x.id); await logout(); await q("delete from login_attempts where email=$1", [a.email]); await q("delete from admins where id=$1", [a.id]); redirect("/?conta=apagada"); });
}
