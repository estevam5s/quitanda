-- Quitanda: contas de publicador, aplicativos, versões, telas, avaliações e denúncias. Idempotente: roda a cada início.
alter table admins alter column role set default 'autor';
alter table admins add column if not exists apelido text;
alter table admins add column if not exists site text;
alter table admins add column if not exists bio text not null default '';
alter table admins add column if not exists confiavel boolean not null default false;
alter table admins add column if not exists suspenso boolean not null default false;
alter table admins add column if not exists aceite_em timestamptz;
create unique index if not exists admins_apelido on admins (apelido);

create table if not exists apps (
  id serial primary key, autor_id int not null references admins(id) on delete cascade,
  pacote text not null unique, nome text not null, resumo text not null default '', descricao text not null default '',
  categoria text not null default 'Outros', acesso text not null default 'aberto' check (acesso in ('aberto','conta','equipe')),
  site text, privacidade_url text, codigo_url text, icone text, icone_em timestamptz not null default now(),
  -- impressão digital do certificado: só quem tem a mesma chave publica versão nova
  certificado text not null,
  situacao text not null default 'rascunho' check (situacao in ('rascunho','revisao','no_ar','recusado','retirado')),
  visibilidade text not null default 'publico' check (visibilidade in ('publico','link')),
  destaque boolean not null default false, motivo text not null default '',
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now(), publicado_em timestamptz
);
create index if not exists apps_autor on apps (autor_id);
create table if not exists versoes (
  id serial primary key, app_id int not null references apps(id) on delete cascade, codigo int not null, versao text not null, novidades text not null default '',
  tamanho bigint not null, sha256 text not null, min_sdk int not null, alvo_sdk int not null, permissoes jsonb not null default '[]', abis jsonb not null default '[]',
  esquema text not null, assinante text not null default '', avisos jsonb not null default '[]', origem text not null default 'painel',
  situacao text not null default 'revisao' check (situacao in ('revisao','no_ar','recusada','antiga')), arquivo boolean not null default true,
  em timestamptz not null default now(), publicada_em timestamptz, unique (app_id, sha256)
);
create index if not exists versoes_app on versoes (app_id, id desc);
create table if not exists telas (id serial primary key, app_id int not null references apps(id) on delete cascade, tipo text not null, largura int not null, altura int not null, em timestamptz not null default now());
create table if not exists avaliacoes (
  id serial primary key, app_id int not null references apps(id) on delete cascade, admin_id int not null references admins(id) on delete cascade,
  nota int not null check (nota between 1 and 5), texto text not null default '', resposta text not null default '', oculta boolean not null default false, em timestamptz not null default now(), unique (app_id, admin_id)
);
create table if not exists denuncias (id serial primary key, app_id int not null references apps(id) on delete cascade, motivo text not null, texto text not null, email text not null default '', resolvida boolean not null default false, em timestamptz not null default now());
create table if not exists chaves (id serial primary key, admin_id int not null references admins(id) on delete cascade, nome text not null, hash text not null unique, fim text not null, criada_em timestamptz not null default now(), usada_em timestamptz, revogada_em timestamptz);
alter table apps add column if not exists registrado boolean not null default false; -- registro do pacote no Google, declarado por quem publica
-- Só totais por dia: nunca quem viu ou baixou. app_id 0 é o site inteiro.
create table if not exists contagens (dia date not null, app_id int not null, tipo text not null, n int not null default 0, primary key (dia, app_id, tipo));
create table if not exists mensagens (id serial primary key, nome text not null, email text not null, assunto text not null, texto text not null, lida boolean not null default false, em timestamptz not null default now());
create table if not exists ajustes (chave text primary key, valor jsonb not null, em timestamptz not null default now());
-- 31/12/2026: publicação com data marcada e coleções montadas pela loja
alter table versoes add column if not exists agendada_em timestamptz;
alter table versoes add column if not exists aprovada boolean not null default false;
create table if not exists colecoes (id serial primary key, slug text not null unique, nome text not null, texto text not null default '', ordem int not null default 100, publicada boolean not null default false, em timestamptz not null default now());
create table if not exists colecao_apps (colecao_id int not null references colecoes(id) on delete cascade, app_id int not null references apps(id) on delete cascade, ordem int not null default 0, primary key (colecao_id, app_id));
