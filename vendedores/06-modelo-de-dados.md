# 6. Modelo de dados

> Como o módulo encaixa no banco que o site de gestão já usa, sem mexer no que
> está funcionando.

## O que já existe

O site roda em Supabase (Postgres) com um workspace e um conjunto de tabelas de
quadro de trabalho, todas com RLS ligada:

```
workspace
tr_perfis · tr_membros
tr_quadros · tr_colunas · tr_cards
tr_etiquetas · tr_card_etiquetas · tr_card_membros
tr_checklists · tr_checklist_itens
tr_anexos · tr_comentarios · tr_observadores · tr_atividade · tr_ajustes
```

Duas decisões saem direto daí:

1. **Prefixo próprio.** As tabelas novas usam `vd_` (vendedores), do mesmo jeito
   que o módulo de quadros usa `tr_`. Nenhuma tabela existente é alterada.
2. **Identidade reaproveitada.** O vendedor é um usuário que já existe em
   `tr_perfis`; o módulo referencia esse perfil, não cria cadastro paralelo.

> Antes de escrever a migração, confirme os nomes reais das colunas de
> `workspace` e `tr_perfis` (chave primária e coluna de vínculo de workspace) —
> o SQL abaixo assume `workspace(id)` e `tr_perfis(id)`.

## Tabelas novas

### Dicionário

```sql
-- Verbetes do Dicionário da Casa
create table vd_termos (
  id             uuid primary key default gen_random_uuid(),
  workspace_id   uuid not null references workspace(id) on delete cascade,
  termo          text not null,
  sinonimos      text[] not null default '{}',
  categoria      text not null,           -- tecnico | produto | processo | comercial | cultura
  nivel          text not null default 'basico',  -- basico | avancado
  explicacao     text not null,
  como_o_cliente_chama text,
  como_explicar_ao_cliente text,
  cuidado        text,
  status         text not null default 'rascunho', -- rascunho | publicado | arquivado
  responsavel_id uuid references tr_perfis(id),
  revisado_em    timestamptz,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);

-- Busca por termo e sinônimo, com tolerância a escrita errada
create index vd_termos_busca_idx on vd_termos
  using gin (to_tsvector('portuguese', termo || ' ' || coalesce(explicacao,'')));

-- O que as pessoas procuraram e não acharam
create table vd_buscas_sem_resultado (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspace(id) on delete cascade,
  perfil_id    uuid references tr_perfis(id),
  texto        text not null,
  criado_em    timestamptz not null default now()
);
```

### Trilha

Na fase 1 a trilha vive nos quadros existentes. Quando ganhar tela própria:

```sql
create table vd_trilhas (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspace(id) on delete cascade,
  nome         text not null,
  status       text not null default 'rascunho'
);

create table vd_trilha_etapas (
  id         uuid primary key default gen_random_uuid(),
  trilha_id  uuid not null references vd_trilhas(id) on delete cascade,
  ordem      int  not null,
  dia        int,
  titulo     text not null,
  conteudo   text,
  tarefa     text,
  comprovacao text
);

create table vd_trilha_progresso (
  id            uuid primary key default gen_random_uuid(),
  etapa_id      uuid not null references vd_trilha_etapas(id) on delete cascade,
  perfil_id     uuid not null references tr_perfis(id) on delete cascade,
  concluida_em  timestamptz,
  comprovacao_url text,
  unique (etapa_id, perfil_id)
);
```

### Avaliações

```sql
create table vd_avaliacoes (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspace(id) on delete cascade,
  nome         text not null,
  nivel        text not null,            -- basico | avancado
  qtd_questoes int  not null default 20,
  minutos      int  not null default 20,
  nota_minima  numeric not null default 70,
  minimo_por_eixo numeric not null default 60,
  status       text not null default 'rascunho'
);

create table vd_questoes (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspace(id) on delete cascade,
  eixo          text not null,           -- tecnico | vendas | cultura
  nivel         text not null,           -- basico | avancado
  tipo          text not null default 'objetiva', -- objetiva | aberta
  enunciado     text not null,
  alternativas  jsonb,                   -- [{ "id": "a", "texto": "..." }]
  correta       text,                    -- id da alternativa (nunca exposta ao vendedor)
  explicacao    text not null,
  termo_id      uuid references vd_termos(id),
  status        text not null default 'rascunho'
);

create table vd_tentativas (
  id            uuid primary key default gen_random_uuid(),
  avaliacao_id  uuid not null references vd_avaliacoes(id) on delete cascade,
  perfil_id     uuid not null references tr_perfis(id) on delete cascade,
  iniciada_em   timestamptz not null default now(),
  enviada_em    timestamptz,
  nota_geral    numeric,
  nota_tecnico  numeric,
  nota_vendas   numeric,
  nota_cultura  numeric,
  aprovado      boolean
);

create table vd_respostas (
  id           uuid primary key default gen_random_uuid(),
  tentativa_id uuid not null references vd_tentativas(id) on delete cascade,
  questao_id   uuid not null references vd_questoes(id),
  resposta     text,
  correta      boolean,
  pontos       numeric
);
```

> **A correção acontece no servidor.** O gabarito (`vd_questoes.correta`) nunca
> vai para o navegador durante a prova — a listagem de questões passa por uma
> view/função que omite a coluna, e o envio é corrigido por uma função no banco
> ou edge function. Sem isso, o gabarito é visível no DevTools em dois cliques.

### IA interna

```sql
create extension if not exists vector;

-- Experiência do dono: sinal → leitura → ação → consequência
create table vd_experiencias (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspace(id) on delete cascade,
  sinal         text not null,
  leitura       text not null,
  acao          text not null,
  se_ignorar    text,
  contexto      text,                    -- residencial | empresarial | retencao | ...
  autor_id      uuid references tr_perfis(id),
  status        text not null default 'rascunho'
);

-- Base indexada da IA (só conteúdo publicado entra aqui)
create table vd_ia_trechos (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspace(id) on delete cascade,
  origem_tipo  text not null,            -- termo | etapa | questao | experiencia | documento
  origem_id    uuid not null,
  titulo       text,
  conteudo     text not null,
  embedding    vector(1536),
  atualizado_em timestamptz not null default now()
);

create index vd_ia_trechos_emb_idx on vd_ia_trechos
  using ivfflat (embedding vector_cosine_ops);

-- Histórico de perguntas: alimenta a fila de lacunas
create table vd_ia_perguntas (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspace(id) on delete cascade,
  perfil_id     uuid references tr_perfis(id),
  pergunta      text not null,
  resposta      text,
  fontes        jsonb,                   -- [{ "tipo": "termo", "id": "..." }]
  respondida    boolean not null default false,
  util          boolean,                 -- 👍 / 👎 do vendedor
  criado_em     timestamptz not null default now()
);
```

## Segurança

Regra geral, igual à das tabelas atuais: **RLS ligada em todas as tabelas novas**,
com isolamento por workspace.

```sql
alter table vd_termos enable row level security;
-- repetir para todas as tabelas vd_*
```

Além do isolamento por workspace, três regras específicas:

| Dado | Quem pode ler | Quem pode escrever |
|---|---|---|
| Verbetes publicados | Todo membro do workspace | Responsável e gestão |
| `vd_questoes.correta` | Ninguém pelo cliente — só função no servidor | Gestão |
| Tentativas e notas | A própria pessoa e a gestão | Servidor (correção) |
| Perguntas à IA | A própria pessoa e a gestão | A própria pessoa |

A chave de API do modelo de IA fica **na edge function**, nunca no frontend.

## Sobre chamar a IA

A chamada ao modelo acontece em uma edge function do Supabase, que:

1. Recebe a pergunta e o usuário autenticado.
2. Recupera os trechos do workspace dele (`vd_ia_trechos`).
3. Monta o prompt com a instrução de responder **apenas** com esses trechos.
4. Salva pergunta, resposta e fontes em `vd_ia_perguntas`.

Se nenhum trecho passar do limite mínimo de similaridade, a função devolve o
"não encontrei" **sem chamar o modelo** — mais barato e sem risco de invenção.

## Ordem de migração

1. `vd_termos` + `vd_buscas_sem_resultado` → destrava o bloco 1
2. `vd_questoes` + `vd_avaliacoes` + `vd_tentativas` + `vd_respostas` → bloco 3
3. `vd_experiencias` → conteúdo começa a ser coletado em paralelo
4. `vector` + `vd_ia_trechos` + `vd_ia_perguntas` → bloco 4
5. `vd_trilhas` e derivadas → só quando a trilha sair dos quadros
