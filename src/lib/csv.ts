/** Planilha para abrir no Excel em português: ponto e vírgula, BOM, e nada que o Excel leia como fórmula. */
const cel = (v: unknown) => { let s = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = `'${s}`; return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = (cab: string[], l: unknown[][]) => "\ufeff" + [cab, ...l].map((x) => x.map(cel).join(";")).join("\r\n") + "\r\n";
export const baixarCsv = (nome: string, t: string) => new Response(t, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nome}.csv"`, "Cache-Control": "no-store" } });
