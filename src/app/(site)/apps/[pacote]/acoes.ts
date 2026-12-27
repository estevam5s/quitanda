"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientIp, currentAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { appPublico } from "@/lib/loja";
import { MOTIVOS } from "@/lib/marca";
import type { Resposta } from "@/components/painel/ui";
const t = (fd: FormData, k: string, n: number) => String(fd.get(k) ?? "").trim().slice(0, n);
export async function avaliar(_: Resposta, fd: FormData): Promise<Resposta> {
  const a = await currentAdmin(), x = await appPublico(t(fd, "pacote", 200)); if (!x) return { erro: "Aplicativo não encontrado." }; if (!a) redirect(`/login?next=/apps/${x.pacote}`);
  if (a.id === x.autor_id) return { erro: "Você não avalia o seu próprio aplicativo." };
  if (fd.get("o") === "apagar") { await q("delete from avaliacoes where app_id=$1 and admin_id=$2", [x.id, a.id]); revalidatePath(`/apps/${x.pacote}`); return { ok: "Avaliação apagada." }; }
  const n = Number(fd.get("nota")); if (![1, 2, 3, 4, 5].includes(n)) return { erro: "Escolha uma nota de 1 a 5." }; if (!dentroDoLimite(`av:${a.id}`, 20, 3600)) return { erro: "Muitas avaliações em pouco tempo." };
  await q("insert into avaliacoes (app_id,admin_id,nota,texto) values ($1,$2,$3,$4) on conflict (app_id,admin_id) do update set nota=excluded.nota, texto=excluded.texto, em=now(), resposta=''", [x.id, a.id, n, t(fd, "texto", 1000)]); revalidatePath(`/apps/${x.pacote}`); return { ok: "Avaliação publicada." };
}
export async function denunciar(_: Resposta, fd: FormData): Promise<Resposta> {
  if (t(fd, "site", 10)) return { ok: "Recebido." }; const x = await appPublico(t(fd, "pacote", 200)), m = MOTIVOS.find((k) => k === t(fd, "motivo", 60)), texto = t(fd, "texto", 2000), email = t(fd, "email", 160);
  if (!x || !m || texto.length < 10) return { erro: "Escolha o motivo e conte o que aconteceu (10 letras ou mais)." }; if (email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(email)) return { erro: "Confira o e-mail, ou deixe em branco." };
  if (!dentroDoLimite(`d:${await clientIp()}`, 5, 3600) || !dentroDoLimite("d:todos", 60, 3600)) return { erro: "Muitas denúncias em pouco tempo. Tente daqui a uma hora." };
  await q("insert into denuncias (app_id,motivo,texto,email) values ($1,$2,$3,$4)", [x.id, m, texto, email]); return { ok: "Recebido. Uma pessoa vai olhar." };
}
