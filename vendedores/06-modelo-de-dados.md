# 6. Modelo de dados

> **Atenção — este schema foi aplicado no projeto Supabase errado.**
>
> As tabelas, políticas e funções descritas abaixo existem no projeto
> `nnwstrcwfkdqkrubkhpn`, que é um banco de quadros de trabalho (tabelas `tr_*`).
> O site de gestão da MasterInfo usa outro projeto — `ivkmsrypetpcmaatbvtx`, o
> que está no `config.js` do app — e lá o módulo **ainda não existe**.
>
> O desenho continua valendo como referência, mas ele foi feito em cima de
> `tr_perfis` e `tr_e_admin()`, que não existem no banco do app. A versão que
> vale para o sistema de gestão está em
> **`sql/vendedores-01-dicionario.sql`**, no repositório `masterinfo-gestao`:
> referencia `usuarios`, e não `auth.users`, e segue as políticas de RLS das
> outras tabelas de empresa daquele banco.

## O que já existia no projeto `nnwstrcwfkdqkrubkhpn`

O site roda em Supabase (Postgres) com o módulo de quadros de trabalho, todo
com RLS ligada:

```
workspace (id text, data jsonb)
tr_perfis (id = auth.users.id, papel: admin | cliente)
tr_quadros · tr_colunas · tr_cards · tr_membros
tr_etiquetas · tr_checklists · tr_anexos · tr_comentarios · tr_atividade · tr_ajustes
```

Três coisas importantes saíram dessa leitura, e elas definem o desenho do módulo:

1. **Não existe multi-tenant por workspace.** `workspace` é uma linha única de
   configuração, não um separador de empresas. O isolamento real vem do papel do
   usuário e do acesso ao quadro.
2. **O controle de acesso é por função**, não por coluna: `tr_e_admin()`,
   `tr_acesso_quadro(uuid)`, `tr_meu_card(uuid)`, `tr_compartilha(uuid)`.
3. **A identidade já existe.** `tr_perfis.id` é o próprio `auth.users.id`. O
   vendedor não ganha cadastro novo.

O módulo usa o prefixo `vd_`, do mesmo jeito que o de quadros usa `tr_`, e
**nenhuma tabela existente foi alterada**.

## O que foi criado

| Tabela | Para que serve |
|---|---|
| `vd_termos` | Verbetes do Dicionário da Casa |
| `vd_buscas_sem_resultado` | O que procuraram e não acharam — fila do que escrever |
| `vd_avaliacoes` | Configuração de cada prova (nível, nº de questões, notas de corte) |
| `vd_questoes` | Banco de questões, com eixo, explicação e gabarito |
| `vd_tentativas` | Cada prova feita, com nota geral e por eixo |
| `vd_respostas` | As questões sorteadas e o que a pessoa respondeu |
| `vd_experiencias` | A experiência do dono: sinal → leitura → ação → se ignorar |
| `vd_ia_trechos` | Base indexada da IA (embeddings) |
| `vd_ia_perguntas` | Toda pergunta feita à IA, com fontes e 👍/👎 |
| `vd_painel_eixos` (view) | Média por eixo e por safra de contratação |

Detalhes que valem registro:

- `vd_termos` tem índice único por `lower(termo)`, índice trigram (`pg_trgm`)
  para achar mesmo com escrita errada, e índice de busca textual em português.
- `atualizado_em` é mantido por trigger (`vd_touch()`), sem depender do frontend.
- `vd_ia_trechos.embedding` é `vector(1536)` com índice HNSW por cosseno.
  **Se o modelo de embedding escolhido tiver outra dimensão, essa coluna precisa
  ser recriada.**

## Segurança

RLS ligada nas dez tabelas, seguindo o mesmo padrão das `tr_*` — política de
leitura para `authenticated` e política `ALL` para `tr_e_admin()`:

| Dado | Quem lê | Quem escreve |
|---|---|---|
| Verbetes | Publicados: todo autenticado. Rascunhos: só admin | Admin |
| Avaliações | Publicadas: todo autenticado | Admin |
| **Questões (com gabarito)** | **Só admin** | Admin |
| Tentativas e notas | A própria pessoa e o admin | As funções do servidor |
| Experiências | Publicadas: todo autenticado | Admin |
| Trechos da IA | Só admin (e a edge function, via `service_role`) | Admin |
| Perguntas à IA | A própria pessoa e o admin | A própria pessoa |

### O gabarito não chega ao navegador

`vd_questoes` só é legível por admin. O vendedor nunca faz `select` na tabela —
ele passa por cinco funções `security definer`, cada uma checando dono da
tentativa e estado da prova:

| Função | O que faz |
|---|---|
| `vd_iniciar_tentativa(avaliacao)` | Retoma a tentativa aberta ou cria uma nova, sorteando as questões de forma equilibrada entre os três eixos |
| `vd_prova(tentativa)` | Devolve as questões **sem a coluna `correta`** |
| `vd_responder(tentativa, questao, resposta)` | Grava uma resposta, só enquanto a prova está aberta |
| `vd_enviar_tentativa(tentativa)` | Corrige, calcula nota geral e por eixo, aplica o piso por eixo e devolve o resultado |
| `vd_revisao(tentativa)` | Revisão comentada — gabarito e explicação, só depois do envio |

A regra de aprovação está dentro de `vd_enviar_tentativa`: passa quem atinge a
nota mínima geral **e** não fica abaixo do piso em nenhum eixo. Não dá para
burlar pelo frontend porque a conta é feita no banco.

### Busca da IA

`vd_ia_buscar(embedding, limite, minimo)` devolve os trechos acima do limite de
similaridade. Se não vier nenhum, a resposta é vazia — e a edge function
responde "não encontrei" **sem chamar o modelo**. Mais barato, e sem risco de
invenção.

A chave de API do modelo fica na edge function, nunca no frontend.

## Conteúdo inicial

Foram criados **5 verbetes em rascunho** (Viabilidade, FTTH, ONU, Wi-Fi mesh,
Upload x download) e **1 avaliação básica em rascunho**, como modelo de formato.

Nada disso está publicado — ou seja, não aparece para o vendedor e não entra na
base da IA até o dono revisar e publicar.

## O que falta

1. **Refazer o schema no banco certo** (`ivkmsrypetpcmaatbvtx`), adaptado às
   convenções do app: identidade em `usuarios`, sem `tr_e_admin()`. O bloco do
   dicionário já está pronto em `sql/vendedores-01-dicionario.sql`, no
   repositório `masterinfo-gestao`; falta o mesmo para avaliações, experiências
   e IA.
2. **Telas no app.** A do dicionário já existe (`R.dicionario`); faltam prova,
   revisão e painel.
3. **Edge function da IA:** gerar embeddings, indexar conteúdo publicado e
   responder com citação de fonte.
4. **Conteúdo:** 40 verbetes, 60 questões e 30 experiências
   ([fases](07-fases-de-entrega.md)).
