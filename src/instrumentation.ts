export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  const { migrate, q } = await import("./lib/db"), { varrer } = await import("./lib/loja"), { cumprirAgenda } = await import("./lib/painel");
  try { await migrate(); await varrer(); } catch (e) { console.error("[quitanda] início falhou", e); return; }
  // Descarte prometido em /legal/retencao
  const limpar = () => Promise.all([
    q("delete from mensagens where em < now() - interval '12 months'"), q("delete from login_attempts where at < now() - interval '6 months'"), q("delete from audit_log where at < now() - interval '12 months'"),
    q("delete from sessions where expires_at < now() - interval '6 months'"), q("delete from denuncias where resolvida and em < now() - interval '12 months'"), varrer(),
  ]).catch((e) => console.error("[quitanda] limpeza", e));
  let agendando = false; const agenda = async () => { if (agendando) return; agendando = true; try { await cumprirAgenda(); } catch (e) { console.error("[quitanda] agenda", (e as Error).message); } finally { agendando = false; } };
  setTimeout(agenda, 10_000).unref(); setInterval(agenda, 60_000).unref();
  setTimeout(limpar, 60_000).unref(); setInterval(limpar, 3_600_000).unref();
}
