import { audit, currentAdmin } from "@/lib/auth";
import { baixarCsv, csv } from "@/lib/csv";
import { dateTime } from "@/lib/format";
import { historico } from "@/lib/painel";
export async function GET(r: Request) {
  const a = await currentAdmin(); if (!a) return new Response("Entre no painel.", { status: 401 });
  const s = new URL(r.url).searchParams, l = await historico(a.role === "admin", a.id, (s.get("q") ?? "").slice(0, 60), (s.get("acao") ?? "").slice(0, 60), 0, 10000); await audit(a.id, "baixar_historico");
  return baixarCsv("quitanda-historico", csv(["Quando", "O que", "Em que", "Quem", "De onde"], l.map((x) => [dateTime(x.at), x.action.replaceAll("_", " "), x.target, x.who ?? "a loja", x.ip])));
}
