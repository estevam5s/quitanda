import { audit, currentAdmin } from "@/lib/auth";
import { baixarCsv, csv } from "@/lib/csv";
import { meus } from "@/lib/loja";
import { periodo, porApp, porDia } from "@/lib/painel";
export async function GET(r: Request) {
  const a = await currentAdmin(); if (!a) return new Response("Entre no painel.", { status: 401 });
  const s = new URL(r.url).searchParams, n = periodo(s.get("dias") ?? ""), ids = (await meus(a)).map((x) => x.id); await audit(a.id, "baixar_numeros", `${n} dias`);
  if (s.get("tipo") === "dia") return baixarCsv(`quitanda-por-dia-${n}`, csv(["Dia", "Paginas vistas", "Downloads"], (await porDia(ids, n)).map((x) => [x.dia.split("-").reverse().join("/"), x.a, x.b])));
  return baixarCsv(`quitanda-por-aplicativo-${n}`, csv(["Aplicativo", "Pacote", "Paginas vistas", "Downloads", "Vistas no periodo anterior", "Downloads no periodo anterior"], (await porApp(ids, n)).map((x) => [x.nome, x.pacote, x.vistas, x.baixas, x.vantes, x.bantes])));
}
