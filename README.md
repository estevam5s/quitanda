<p align="center"><img src="public/brand/og.png" alt="Quitanda, loja de aplicativos Android" width="760"></p>

# Quitanda

Loja de aplicativos Android. Não há cadastro aberto: quem quer publicar pede a conta pela página de contato. O arquivo é lido e conferido antes de entrar, uma pessoa revisa, e quem baixa vê as permissões, a assinatura e o que mudou em cada versão.

**No ar:** https://quitanda.77-216-203-35.sslip.io

## O que faz

- **Vitrine**: busca, categorias, ficha com telas, permissões explicadas, versões, avaliações e denúncia.
- **Quem publica**: conta própria, envio pelo navegador ou por chave, ficha, telas, números, versões e respostas às avaliações.
- **Quem administra**: revisão (pôr no ar ou recusar com motivo), denúncias, pessoas, mensagens e ajustes.
- **Conferência do APK**, em `src/lib/apk.ts`, sem ferramentas do Android: formato, manifesto, resumo do conteúdo, assinatura v2 ou v3, permissões e ícone. Atualização só entra com a mesma assinatura e código maior.
- **Download com retomada e tamanho**, direto do disco, sem carregar o arquivo na memória.

A conferência não é antivírus: ela prova quem assinou e que o arquivo não mudou. O texto do site diz isso.

## Enviar por linha de comando

```bash
curl -X POST https://quitanda.77-216-203-35.sslip.io/api/enviar \
  -H "Authorization: Bearer $QUITANDA_CHAVE" --data-binary @app.apk
```

A chave nasce em Painel, Chaves. O mesmo endereço serve para aplicativo novo e para atualização.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # DATABASE_URL, APP_URL, CRED_KEY (32 bytes em base64), DADOS
npm run dev
```

O banco se monta sozinho a partir de `sql/schema.sql`. A primeira conta de dono é criada por `scripts/criar-admin.mjs`.

## Publicar

`deploy/deploy.sh`, de uma cópia fora do HD: monta a imagem no Mac, envia por SSH e recria o contêiner `quitanda`. Segredos em `/opt/quitanda/.env`, arquivos em `/opt/quitanda/dados`. Volta: `docker tag quitanda:anterior quitanda:1` e recriar.

## Detalhes que valem saber

- O Next 16.5 descarta o `Content-Length` das rotas. A rota manda `x-tamanho` e `scripts/tamanho.cjs` (carregado com `node -r`) repõe o cabeçalho. Sem isso o celular não mostra o progresso.
- `scripts/fichas.mjs` preenche várias fichas e telas de uma vez.
- `scripts/tirar-camadas.mjs` devolve o acesso a quem perdeu o segundo fator.

## Marca

Verde #2FDC5A, lima #E6F04A e preto #0A0A0A, com Space Grotesk. Arquivos em `public/brand/`.
