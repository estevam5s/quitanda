"use server";
import { redirect } from "next/navigation";
import { abrirSessao, audit, clientIp } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { one, q } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { fatia } from "@/lib/marca";
import { cadastroAberto } from "@/lib/ajustes";
import type { Resposta } from "@/components/painel/ui";
export async function cadastrar(_: Resposta, fd: FormData): Promise<Resposta> {
  const t = (k: string, n: number) => String(fd.get(k) ?? "").trim().slice(0, n);
  if (t("sobrenome", 20)) return { erro: "Não foi possível criar a conta." }; // campo escondido: só robô preenche
  if (!(await cadastroAberto())) return { erro: "O cadastro está fechado no momento." };
  const nome = t("nome", 60), email = t("email", 160).toLowerCase(), senha = String(fd.get("senha") ?? "").slice(0, 200), ip = await clientIp();
  if (nome.length < 2 || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/.test(email)) return { erro: "Confira o nome e o e-mail." };
  if (senha.length < 12 || !/[a-z]/i.test(senha) || !/\d/.test(senha) || senha.toLowerCase().includes(email.split("@")[0])) return { erro: "Use uma senha de 12 letras ou mais, com número e sem o seu e-mail nela." };
  if (fd.get("aceite") !== "on") return { erro: "Para publicar, é preciso aceitar os termos." };
  if (!dentroDoLimite(`cad:${ip}`, 4, 3600) || !dentroDoLimite("cad:todos", 60, 3600)) return { erro: "Muitos cadastros em pouco tempo. Tente daqui a uma hora." };
  const hash = await hashPassword(senha); let ap = fatia(nome).slice(0, 26) || "conta"; if (ap.length < 3) ap += "-app"; for (let i = 2; await one("select 1 from admins where apelido=$1", [ap]); i++) ap = `${ap.replace(/-\d+$/, "")}-${i}`;
  const [n] = await q<{ id: number }>("insert into admins (email,name,password_hash,role,apelido,aceite_em) values ($1,$2,$3,'autor',$4,now()) on conflict do nothing returning id", [email, nome, hash, ap]);
  if (!n) return { erro: "Não foi possível criar a conta. Se você já tem uma, entre com ela." };
  await audit(n.id, "criar_conta", email); await abrirSessao(n.id, "senha"); redirect("/painel/enviar");
}
