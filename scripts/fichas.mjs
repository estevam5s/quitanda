// Preenche fichas e telas a partir de uma pasta: fichas.json e <pacote>__1.webp... Uso: node scripts/fichas.mjs /dados/entrada
// Só mexe em aplicativo que já recebeu o APK. Rodar de novo troca os textos e as telas.
import { readFile, readdir, writeFile, rm, mkdir } from "node:fs/promises";
import pg from "pg";
const pasta = process.argv[2], dados = process.env.DADOS || "/dados", db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 }), q = async (s, p) => (await db.query(s, p)).rows;
const f = JSON.parse(await readFile(`${pasta}/fichas.json`, "utf8")), arqs = await readdir(pasta); await mkdir(`${dados}/telas`, { recursive: true });
const tam = (b) => (b.toString("latin1", 12, 16) === "VP8 " ? [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] : (() => { throw new Error("use WebP comum"); })());
for (const [pacote, x] of Object.entries(f.apps)) {
  const [a] = await q("select id from apps where pacote=$1", [pacote]); if (!a) { console.log("sem APK:", pacote); continue; }
  await q("update apps set nome=$2,resumo=$3,descricao=$4,categoria=$5,acesso=$6,site=$7,privacidade_url=$8,visibilidade=$9,destaque=$10 where id=$1", [a.id, x.nome, x.resumo, x.descricao, x.categoria, x.acesso, x.site ?? null, x.privacidade ?? null, x.visibilidade ?? "publico", !!x.destaque]);
  if (x.novidades) await q("update versoes set novidades=$2 where app_id=$1", [a.id, x.novidades]);
  const novas = arqs.filter((n) => n.startsWith(`${pacote}__`)).sort(); if (novas.length) { for (const t of await q("delete from telas where app_id=$1 returning id", [a.id])) await rm(`${dados}/telas/${t.id}`, { force: true }); for (const n of novas) { const b = await readFile(`${pasta}/${n}`), [l, h] = tam(b), [t] = await q("insert into telas (app_id,tipo,largura,altura) values ($1,'webp',$2,$3) returning id", [a.id, l, h]); await writeFile(`${dados}/telas/${t.id}`, b); } }
  if (f.publicar) { await q("update versoes set situacao='no_ar', publicada_em=coalesce(publicada_em,now()) where app_id=$1 and situacao='revisao'", [a.id]); await q("update apps set situacao='no_ar', publicado_em=coalesce(publicado_em,now()) where id=$1", [a.id]); }
  console.log("ok", pacote, novas.length, "telas");
}
if (f.dono) await q("update admins set apelido=$1, site=$2, bio=$3 where role='admin'", [f.dono.apelido, f.dono.site, f.dono.bio]);
await db.end();
