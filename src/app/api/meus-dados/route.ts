import { audit, currentAdmin } from "@/lib/auth";
import { one, q } from "@/lib/db";
export const dynamic = "force-dynamic";
/** LGPD, artigo 18: cópia de tudo o que existe sobre a conta. */
export async function GET() {
  const a = await currentAdmin(); if (!a) return Response.json({ erro: "Entre na sua conta." }, { status: 401 });
  const [conta, apps, versoes, notas, sessoes, chaves, registro] = await Promise.all([one("select id,email,name nome,apelido,site,bio,role papel,aceite_em,created_at criada_em,last_login_at ultimo_acesso from admins where id=$1", [a.id]), q("select * from apps where autor_id=$1", [a.id]), q("select v.* from versoes v join apps p on p.id=v.app_id where p.autor_id=$1", [a.id]), q("select * from avaliacoes where admin_id=$1", [a.id]), q("select id,ip,user_agent navegador,created_at inicio,revoked_at fim from sessions where admin_id=$1", [a.id]), q("select id,nome,criada_em,usada_em,revogada_em from chaves where admin_id=$1", [a.id]), q("select action acao,target alvo,ip,at em from audit_log where admin_id=$1", [a.id])]);
  await audit(a.id, "baixar_meus_dados");
  return new Response(JSON.stringify({ gerado_em: new Date(), conta, apps, versoes, avaliacoes: notas, sessoes, chaves, registro }, null, 2), { headers: { "content-type": "application/json; charset=utf-8", "content-disposition": 'attachment; filename="meus-dados-quitanda.json"', "cache-control": "no-store" } });
}
