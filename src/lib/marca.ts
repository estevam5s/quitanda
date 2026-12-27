export const MARCA = { id: "quitanda", nome: "Quitanda", curta: "Loja de aplicativos", dono: "Estevam Souza", contato: "/contato" } as const;
export const URL_SITE = process.env.APP_URL || "https://quitanda.77-216-203-35.sslip.io";
export const CATEGORIAS = ["Produtividade", "Estudo", "Finanças e vendas", "Casa e aparelhos", "Restaurante e comércio", "Ferramentas", "Saúde", "Comunicação", "Jogos", "Outros"] as const;
export const fatia = (c: string) => c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
export const ACESSO: Record<string, [string, string]> = { aberto: ["Aberto", "Instale e use, sem conta."], conta: ["Precisa de conta", "Funciona depois que você entra ou se cadastra no serviço."], equipe: ["Para uma equipe", "Só entra quem recebeu acesso do dono do sistema."] };
export const SITUACAO: Record<string, [string, string]> = { rascunho: ["Rascunho", "nada"], revisao: ["Em revisão", "aviso"], no_ar: ["No ar", "ok"], recusado: ["Recusado", "erro"], recusada: ["Recusada", "erro"], retirado: ["Fora da loja", "nada"], antiga: ["Anterior", "nada"] };
export const ANDROID: Record<number, string> = { 21: "5", 22: "5.1", 23: "6", 24: "7", 25: "7.1", 26: "8", 27: "8.1", 28: "9", 29: "10", 30: "11", 31: "12", 32: "12L", 33: "13", 34: "14", 35: "15", 36: "16" };
export const android = (n: number) => ANDROID[n] ?? (n < 21 ? "4" : `nível ${n}`);
export const MOTIVOS = ["Vírus ou golpe", "Cópia de outro aplicativo", "Conteúdo ofensivo ou ilegal", "Não faz o que promete", "Coleta dados sem avisar", "Outro"] as const;
