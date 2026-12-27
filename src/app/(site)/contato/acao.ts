"use server";
import { clientIp } from "@/lib/auth";
import { q } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { ASSUNTOS } from "./assuntos";
export type R = { ok?: boolean; erro?: string } | undefined;
export async function mandar(_: R, fd: FormData): Promise<R> {
  const t = (k: string, n: number) => String(fd.get(k) ?? "").trim().slice(0, n);
  if (t("site", 10)) return { ok: true }; // campo escondido: só robô preenche
  const nome = t("nome", 100), email = t("email", 160).toLowerCase(), assunto = ASSUNTOS.find(([k]) => k === t("assunto", 20)), texto = t("texto", 4000);
  if (nome.length < 2 || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/.test(email) || !assunto || texto.length < 10) return { erro: "Confira o nome, o e-mail e a mensagem (10 letras ou mais)." };
  if (fd.get("aceite") !== "on") return { erro: "Marque que leu a Política de Privacidade." };
  if (!dentroDoLimite(`c:${await clientIp()}`, 4, 3600) || !dentroDoLimite("c:todos", 60, 3600)) return { erro: "Muitas mensagens em pouco tempo. Tente daqui a uma hora." };
  await q("insert into mensagens (nome, email, assunto, texto) values ($1,$2,$3,$4)", [nome, email, assunto[1], texto]);
  return { ok: true };
}
