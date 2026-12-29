/** Documentos legais da Quitanda. Texto simples; [nome](endereço) vira link e `isto` vira código.
 *  Só descreve o que o sistema faz hoje: mudou o sistema, mude aqui. Revise com um advogado antes de vender o serviço. */
export type Secao = { h: string; p?: string[]; l?: string[] };
export type DocLegal = { slug: string; titulo: string; resumo: string; secoes: Secao[] };
export const LEGAL_DATA = "29 de dezembro de 2026";
export const LEGAL_ISO = "2026-12-26";
export const LEGAL: DocLegal[] = [
 {
  "slug": "termos",
  "titulo": "Termos de Uso",
  "resumo": "O que você pode e não pode fazer, e o que esperar da loja.",
  "secoes": [
   {
    "h": "1. O que é",
    "p": [
     "A Quitanda é uma loja de aplicativos Android mantida por Estevam Souza. Ela guarda pacotes APK enviados por quem os fez e os entrega a quem quer baixar. É independente, sem ligação com o Google. Android é marca da Google LLC."
    ]
   },
   {
    "h": "2. Quem baixa",
    "p": [
     "Baixar não pede conta. Cada aplicativo é de quem publicou e pode ter termos e preço próprios. Quem instala decide se confia no autor e nas permissões pedidas.",
     "A loja confere os pacotes como descrito em [O que conferimos](/como-conferimos). Isso reduz o risco, mas não é garantia de que um aplicativo seja livre de defeito ou de má intenção."
    ]
   },
   {
    "h": "3. Quem publica",
    "p": [
     "Precisa ter 18 anos ou mais e aceitar estes termos e as [regras de publicação](/regras). Ao enviar um pacote, você declara que:"
    ],
    "l": [
     "O aplicativo é seu, ou você tem autorização para distribuir.",
     "As informações da ficha são verdadeiras.",
     "Você autoriza a loja a guardar, mostrar e distribuir o pacote, o ícone, o nome e as telas enquanto ele estiver publicado, sem exclusividade e sem custo. O aplicativo continua sendo seu.",
     "Você responde pelo que o aplicativo faz e pelos dados que ele coleta."
    ]
   },
   {
    "h": "4. Conta",
    "p": [
     "Você responde pela sua senha e pelas chaves de envio. O e-mail não é confirmado por mensagem: use um que seja seu, porque é por ele que a loja responde.",
     "Você pode apagar a conta em Ajustes, a qualquer momento."
    ]
   },
   {
    "h": "5. Revisão, recusa e retirada",
    "p": [
     "A loja pode recusar ou retirar um aplicativo que quebre as regras, a lei ou direito de outra pessoa, com o motivo escrito no painel. Caso grave suspende a conta na hora. Você pode pedir outra análise pelo [formulário de contato](/contato)."
    ]
   },
   {
    "h": "6. O que não pode",
    "p": [
     "Tentar entrar sem autorização, derrubar o serviço, inflar downloads ou avaliações, copiar a loja inteira por robô ou procurar falhas sem combinar antes. Achou uma falha? Avise pelo [formulário de contato](/contato)."
    ]
   },
   {
    "h": "7. Preço",
    "p": [
     "Baixar e publicar são gratuitos, e a loja não processa pagamento. Se um dia houver cobrança, quem já publica é avisado antes e pode sair."
    ]
   },
   {
    "h": "8. Responsabilidade",
    "p": [
     "A loja é oferecida como está. O responsável responde por danos causados por dolo ou culpa e nos casos em que a lei não permite afastar a responsabilidade, inclusive o Código de Defesa do Consumidor e o Marco Civil da Internet, quando se aplicarem."
    ]
   },
   {
    "h": "9. Mudanças, lei e foro",
    "p": [
     "Se estes termos mudarem, a data no topo muda junto. Vale a lei brasileira. O foro é o da comarca de Florianópolis, Santa Catarina, sem tirar do consumidor o direito de usar o foro da própria cidade."
    ]
   }
  ]
 },
 {
  "slug": "privacidade",
  "titulo": "Política de Privacidade",
  "resumo": "Quais dados são tratados, para quê e com quem.",
  "secoes": [
   {
    "h": "1. Quem é responsável",
    "p": [
     "O responsável pela Quitanda é Estevam Souza, desenvolvedor, pessoa física, no Brasil. Fale pelo [formulário de contato](/contato)."
    ]
   },
   {
    "h": "2. Quem só visita ou baixa",
    "p": [
     "A loja soma páginas vistas e downloads por dia, sem cookie e sem ligar o número a uma pessoa. O servidor registra IP, horário e endereço pedido, para segurança e para resolver defeitos. Base legal: legítimo interesse (LGPD, art. 7º, IX)."
    ]
   },
   {
    "h": "3. Quem tem conta",
    "l": [
     "Nome, e-mail, senha (só o resumo) e, se você quiser, site e apresentação. O nome, o site e a apresentação aparecem na sua página quando há aplicativo no ar. O e-mail só a loja vê. Base legal: execução do contrato de uso.",
     "Aplicativos, versões, telas, novidades e mensagens da revisão.",
     "Avaliações que você escreve, com o seu nome. São públicas.",
     "Sessões e tentativas de login: IP, navegador, e-mail digitado, data e hora. Serve para barrar invasão e cumprir o Marco Civil da Internet (Lei 12.965/2014, art. 15).",
     "Auditoria: o que foi feito na conta, quando e de qual IP."
    ]
   },
   {
    "h": "4. Quem escreve para a loja",
    "p": [
     "Formulário de contato: nome, e-mail, assunto e mensagem. Denúncia: motivo, texto e e-mail, se você deixar. A pessoa denunciada não recebe o seu e-mail.",
     "Conversa do chat: o que você escrever, os arquivos que mandar e o e-mail, se você deixar. Serve para responder e retomar o assunto, e fica no servidor de atendimento do responsável (Chatwoot, na Contabo). Não mande senha nem documento."
    ]
   },
   {
    "h": "5. Os aplicativos",
    "p": [
     "Esta política é da loja. O que cada aplicativo coleta depois de instalado é responsabilidade de quem o fez, e o endereço da política dele aparece na página quando informado."
    ]
   },
   {
    "h": "6. Com quem os dados passam",
    "p": [
     "Nada é vendido, usado para anúncio ou usado para treinar inteligência artificial. Pode haver entrega por ordem judicial."
    ],
    "l": [
     "Contabo, empresa alemã: servidor onde a loja roda, na Europa."
    ]
   },
   {
    "h": "7. Fora do Brasil",
    "p": [
     "O servidor fica na Europa, e a transferência segue os arts. 33 a 36 da LGPD."
    ]
   },
   {
    "h": "8. Por quanto tempo",
    "p": [
     "Os prazos estão na [Política de Retenção e Descarte](/legal/retencao)."
    ]
   },
   {
    "h": "9. Crianças e adolescentes",
    "p": [
     "A conta é para maiores de 18 anos. Se um menor criou uma, o responsável pode pedir a exclusão."
    ]
   },
   {
    "h": "10. Seus direitos",
    "p": [
     "Em Ajustes você corrige os dados, baixa uma cópia e apaga a conta. Confirmação, oposição e outros pedidos vão pelo [formulário de contato](/contato), com resposta em até 15 dias. Se não ficar satisfeito, procure a [ANPD](https://www.gov.br/anpd)."
    ]
   }
  ]
 },
 {
  "slug": "cookies",
  "titulo": "Política de Cookies",
  "resumo": "O que fica guardado no seu navegador.",
  "secoes": [
   {
    "h": "1. Visitando a loja",
    "p": [
     "As páginas públicas não gravam cookie, e não há medidor de outra empresa. Por isso não há aviso pedindo permissão.",
     "Se você mandar mensagem no chat, o navegador guarda o código da conversa, para você continuar de onde parou. Sem mensagem, nada é guardado pelo chat."
    ]
   },
   {
    "h": "2. Com a conta aberta",
    "p": [
     "São necessários: sem eles não dá para ficar conectado. Nenhum é de publicidade."
    ],
    "l": [
     "`quitanda_sessao`: mantém você conectado por 12 horas.",
     "`quitanda_sessao_etapa`: guarda a segunda etapa do login por 10 minutos."
    ]
   },
   {
    "h": "3. No painel",
    "p": [
     "A preferência de tema claro ou escuro fica no armazenamento do próprio navegador e não é enviada."
    ]
   },
   {
    "h": "4. Como apagar",
    "p": [
     "Limpe os dados do site nas configurações do navegador. Quem estiver conectado precisará entrar de novo."
    ]
   }
  ]
 },
 {
  "slug": "lgpd",
  "titulo": "LGPD: como cumprimos",
  "resumo": "Como a Lei Geral de Proteção de Dados é seguida na prática.",
  "secoes": [
   {
    "h": "1. Papéis",
    "p": [
     "Estevam Souza é o controlador dos dados de conta, de acesso e das mensagens. Quem publica é o controlador dos dados que o próprio aplicativo coleta."
    ]
   },
   {
    "h": "2. Princípios na prática",
    "l": [
     "Necessidade: baixar não pede conta, e o download é só um número somado no dia.",
     "Transparência: estas páginas dizem o que é tratado e onde fica.",
     "Segurança: medidas na [Política de Segurança da Informação](/legal/seguranca-informacao).",
     "Prevenção: as telas enviadas são refeitas no navegador, o que tira localização e modelo do aparelho de dentro da imagem."
    ]
   },
   {
    "h": "3. Bases legais usadas",
    "l": [
     "Execução do contrato: conta, publicação e avaliações.",
     "Legítimo interesse: segurança, auditoria, denúncias e contagem de audiência.",
     "Obrigação legal: guarda dos registros de acesso (Marco Civil da Internet)."
    ]
   },
   {
    "h": "4. Seus dados na mão",
    "l": [
     "Acesso e portabilidade: Ajustes, Baixar os meus dados, em JSON.",
     "Correção: Ajustes, Perfil.",
     "Eliminação: Ajustes, Apagar a conta. Leva junto aplicativos, arquivos e avaliações."
    ]
   },
   {
    "h": "5. Fornecedores",
    "l": [
     "Contabo, empresa alemã: servidor onde a loja roda, na Europa."
    ]
   },
   {
    "h": "6. Encarregado",
    "p": [
     "Estevam Souza recebe os pedidos pelo [formulário de contato](/contato) e responde em até 15 dias. Não mande senha nem documento na primeira mensagem."
    ]
   },
   {
    "h": "7. Incidente",
    "p": [
     "Se um incidente puder causar risco ou dano relevante, a ANPD e as pessoas afetadas são avisadas em até 3 dias úteis, como pede a Resolução CD/ANPD nº 15/2024."
    ]
   }
  ]
 },
 {
  "slug": "licenca",
  "titulo": "Licença de Uso do Software",
  "resumo": "De quem é a loja e de quem são os aplicativos.",
  "secoes": [
   {
    "h": "1. A loja",
    "p": [
     "O código, a marca e o desenho da Quitanda são de Estevam Souza, com direitos reservados (Leis 9.609/1998 e 9.610/1998)."
    ]
   },
   {
    "h": "2. Os aplicativos",
    "p": [
     "Cada aplicativo é de quem o fez. Baixar dá o direito de instalar e usar, nos termos do autor. Não dá o direito de modificar, revender ou publicar em outro lugar, a menos que a licença dele permita."
    ]
   },
   {
    "h": "3. Programas de terceiros",
    "p": [
     "A loja usa programas de código aberto, como Next.js, React, PostgreSQL, Tailwind CSS e as fontes Space Grotesk e Geist, cada um com a própria licença."
    ]
   },
   {
    "h": "4. Direito autoral",
    "p": [
     "Seu trabalho está aqui sem autorização? Use a denúncia na página do aplicativo ou o [formulário de contato](/contato), dizendo qual é a obra e como comprovar a autoria."
    ]
   },
   {
    "h": "5. Consulta pública",
    "p": [
     "Os endereços `/api/apps` podem ser usados para mostrar ou verificar aplicativos, com até um pedido por segundo e citando a Quitanda."
    ]
   }
  ]
 },
 {
  "slug": "dados",
  "titulo": "Acordo de Tratamento de Dados",
  "resumo": "Regras para quando a loja tratar dados em nome de quem publica.",
  "secoes": [
   {
    "h": "1. Quando vale",
    "p": [
     "Quando quem publica coloca dado pessoal de outra pessoa na loja, por exemplo em uma tela. Prefira telas com dados inventados."
    ]
   },
   {
    "h": "2. Papéis",
    "p": [
     "Quem publica é o controlador desses dados. Estevam Souza é o operador: guarda e mostra só para manter a página do aplicativo (LGPD, art. 39)."
    ]
   },
   {
    "h": "3. Obrigações da loja",
    "l": [
     "Usar os dados só para essa finalidade.",
     "Manter sigilo do que não é público.",
     "Avisar em até 48 horas depois de confirmar um incidente.",
     "Ajudar a responder pedidos de titulares e da ANPD."
    ]
   },
   {
    "h": "4. Suboperadores",
    "p": [
     "Um fornecedor novo aparece aqui antes de começar."
    ],
    "l": [
     "Contabo, empresa alemã: servidor onde a loja roda, na Europa."
    ]
   },
   {
    "h": "5. Obrigações de quem publica",
    "p": [
     "Ter base legal para os dados e não enviar dado sensível."
    ]
   },
   {
    "h": "6. Fim",
    "p": [
     "Apagou o aplicativo ou a conta, os dados saem na hora do sistema e em até 14 dias das cópias de segurança do banco."
    ]
   }
  ]
 },
 {
  "slug": "retencao",
  "titulo": "Política de Retenção e Descarte de Dados",
  "resumo": "Por quanto tempo cada dado fica e como é apagado.",
  "secoes": [
   {
    "h": "1. Prazos",
    "l": [
     "Mensagens do chat: até serem apagadas pelo responsável ou a pedido.",
     "Conta, aplicativos e avaliações: enquanto a conta existir.",
     "Arquivos APK: a versão no ar e as duas anteriores. O registro das outras versões fica, sem o arquivo.",
     "Mensagens de contato: 12 meses.",
     "Denúncias resolvidas: 12 meses.",
     "Sessões e tentativas de login: 6 meses.",
     "Auditoria: 12 meses.",
     "Totais por dia: enquanto o aplicativo estiver na loja. Não têm dado pessoal."
    ]
   },
   {
    "h": "2. Como é apagado",
    "p": [
     "Uma limpeza automática roda de hora em hora e apaga o que passou do prazo. Apagar a conta remove aplicativos e arquivos na mesma hora."
    ]
   },
   {
    "h": "3. Cópias de segurança",
    "p": [
     "O banco é copiado toda noite e cada cópia dura 14 dias. Se uma for restaurada, a exclusão é refeita."
    ]
   },
   {
    "h": "4. Quando não apagamos na hora",
    "p": [
     "Quando a lei manda guardar ou quando o dado é prova em uma disputa."
    ]
   },
   {
    "h": "5. O que já foi baixado",
    "p": [
     "Tirar um aplicativo da loja não o remove dos telefones de quem instalou."
    ]
   }
  ]
 },
 {
  "slug": "sla",
  "titulo": "Acordo de Nível de Serviço (SLA)",
  "resumo": "O que esperar de disponibilidade e atendimento.",
  "secoes": [
   {
    "h": "1. O que cobre",
    "p": [
     "O site, os downloads e o painel. Como é gratuito, não há porcentagem prometida nem crédito por parada."
    ]
   },
   {
    "h": "2. Objetivos",
    "p": [
     "São objetivos, não garantia."
    ],
    "l": [
     "Loja no ar o dia todo.",
     "Revisão de aplicativo novo: até 3 dias úteis.",
     "Denúncia de golpe ou vírus: tratada antes de tudo.",
     "Loja fora do ar: correção no mesmo dia, sempre que possível.",
     "Mensagem de contato: resposta em até 5 dias úteis; pedido sobre dados pessoais, em até 15 dias."
    ]
   },
   {
    "h": "3. Manutenção",
    "p": [
     "Uma atualização pode deixar a loja fora do ar por alguns segundos, sem aviso. Um envio no meio disso precisa ser refeito."
    ]
   },
   {
    "h": "4. Fora deste acordo",
    "p": [
     "O funcionamento de cada aplicativo e dos servidores de quem o fez, a sua internet e parada do fornecedor de servidor."
    ]
   },
   {
    "h": "5. Prazo garantido",
    "p": [
     "Quem precisar disso precisa de um contrato próprio, por escrito."
    ]
   }
  ]
 },
 {
  "slug": "seguranca-informacao",
  "titulo": "Política de Segurança da Informação",
  "resumo": "Como a loja e os dados são protegidos.",
  "secoes": [
   {
    "h": "1. Objetivo",
    "p": [
     "Proteger a confidencialidade, a integridade e a disponibilidade das informações, com medidas proporcionais ao risco."
    ]
   },
   {
    "h": "2. Nos aplicativos",
    "l": [
     "Assinatura recalculada sobre o arquivo inteiro, e a mesma chave exigida em toda versão.",
     "Pacote de desenvolvimento ou com chave de teste é recusado.",
     "Busca por segredos esquecidos no código.",
     "Aplicativo novo de outra conta só vai ao ar depois que uma pessoa aprova.",
     "Nada do que chega é executado no servidor: o pacote só é lido."
    ]
   },
   {
    "h": "3. Nas contas",
    "l": [
     "Senha guardada só como resumo (scrypt). Bloqueio depois de 5 erros por e-mail ou 20 por IP em 15 minutos.",
     "Segunda etapa com chave de segurança, biometria, aplicativo autenticador ou código de recuperação, para quem ligar.",
     "Sessão de 12 horas em cookie que o JavaScript não lê, com encerramento à distância.",
     "Chave de envio guardada só como resumo, com permissão apenas para mandar pacote."
    ]
   },
   {
    "h": "4. No servidor",
    "l": [
     "HTTPS, HSTS e política de conteúdo (CSP) que recusa origens desconhecidas.",
     "Banco próprio, sem porta aberta para a internet. Entrada no servidor só por chave.",
     "A loja roda isolada, com o sistema de arquivos travado fora da pasta de pacotes.",
     "Limite de pedidos por IP e registro de auditoria."
    ]
   },
   {
    "h": "5. Avisar uma falha",
    "p": [
     "Escreva pelo [formulário de contato](/contato), assunto Falha de segurança, sem publicar antes. Não teste em dados de outras pessoas nem derrube o serviço."
    ]
   },
   {
    "h": "6. Limites",
    "p": [
     "Nenhum sistema é livre de falhas. A loja não tem certificação ISO 27001 nem auditoria externa."
    ]
   }
  ]
 }
];
export const enderecoLegal = (d: DocLegal) => `/legal/${d.slug}`;
export const docLegal = (slug: string) => LEGAL.find((d) => d.slug === slug);
