import "server-only";
import { open, stat } from "node:fs/promises";
/** Lê sob demanda: quem baixa devagar não ocupa memória, e quem desiste fecha o arquivo. */
async function pedacos(caminho: string, i: number, f: number) {
  const a = await open(caminho, "r"); let p = i;
  return new ReadableStream<Uint8Array>({
    async pull(c) { try { const n = Math.min(262_144, f - p + 1); if (n <= 0) { await a.close(); return c.close(); } const { bytesRead, buffer } = await a.read(Buffer.allocUnsafe(n), 0, n, p); if (!bytesRead) { await a.close(); return c.close(); } p += bytesRead; c.enqueue(buffer.subarray(0, bytesRead)); } catch (e) { await a.close().catch(() => {}); c.error(e); } },
    cancel: () => a.close(),
  }, { highWaterMark: 1 });
}
/** Entrega um arquivo aos pedaços, com retomada de download. */
export async function entregar(caminho: string, req: Request, cab: Record<string, string>) {
  const s = await stat(caminho).catch(() => null); if (!s) return new Response("Arquivo não encontrado.", { status: 404 });
  const m = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/); let i = 0, f = s.size - 1, st = 200; const h: Record<string, string> = { ...cab, "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  if (m && (m[1] || m[2])) { if (m[1]) { i = +m[1]; if (m[2]) f = Math.min(f, +m[2]); } else i = Math.max(0, s.size - +m[2]); if (i > f) return new Response(null, { status: 416, headers: { "content-range": `bytes */${s.size}` } }); st = 206; h["content-range"] = `bytes ${i}-${f}/${s.size}`; }
  h["x-tamanho"] = String(f - i + 1);
  return new Response(req.method === "HEAD" ? null : await pedacos(caminho, i, f), { status: st, headers: h });
}
