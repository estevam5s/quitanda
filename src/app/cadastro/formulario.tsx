"use client";
import Link from "next/link";
import { Campo, Enviar, Form } from "@/components/painel/ui";
import { cadastrar } from "./acao";
export function Cadastro() {
  return <Form action={cadastrar} className="mt-7 grid gap-5"><Campo rotulo="Nome que aparece na loja"><input name="nome" required minLength={2} maxLength={60} autoComplete="name" className="cb-input" /></Campo><Campo rotulo="E-mail" dica="Só a loja vê."><input name="email" type="email" required autoComplete="email" className="cb-input" /></Campo><Campo rotulo="Senha" dica="12 letras ou mais, com número."><input name="senha" type="password" required minLength={12} autoComplete="new-password" className="cb-input" /></Campo>
    <input name="sobrenome" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" />
    <label className="flex gap-3 text-[13.5px]"><input type="checkbox" name="aceite" required className="mt-0.5 size-[18px] shrink-0 accent-[var(--ac)]" /><span>Li e aceito os <Link href="/legal/termos" className="underline">termos</Link>, a <Link href="/legal/privacidade" className="underline">privacidade</Link> e as <Link href="/regras" className="underline">regras de publicação</Link>.</span></label><Enviar className="cb-btn cb-btn-ac w-full">Criar a conta</Enviar></Form>;
}
