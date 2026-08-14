# Módulo de Vendedores — plano de implementação

Plano para o site de gestão parar de ser só um painel de tarefas e passar a
**formar vendedor**: ensinar a linguagem interna da empresa, medir o que a
pessoa realmente entendeu e responder as dúvidas dela na hora, com a experiência
do dono dentro da resposta.

Escrito para a operação da **MasterInfo Internet** — provedor de fibra óptica
(FTTH) em Joinville/SC, com planos residenciais, plano família e planos
empresariais. Os exemplos ao longo dos documentos usam o vocabulário de
provedor: viabilidade, CTO, ONU, Wi-Fi 6, mesh, SVA, fidelidade, taxa de
instalação. A estrutura serve para qualquer operação comercial; os exemplos é
que são desta.

A lógica é a mesma da operação já documentada neste repositório — o
conhecimento sai da cabeça de quem sabe, vira estrutura, e a estrutura vira
dado:

> O dono registra o que sabe → a plataforma organiza → o vendedor consulta e é
> avaliado → o resultado vira dado → o dado corrige o onboarding do próximo.

---

## O problema que o módulo resolve

Toda empresa tem um dialeto próprio: nome de produto, sigla de processo, apelido
de etapa do funil, jeito de chamar o cliente que sumiu. Quem está há três anos
na casa acha que é óbvio. Quem entrou ontem nunca ouviu falar.

O custo disso aparece em três lugares:

1. **Rampa longa.** O vendedor novo passa semanas decifrando vocabulário em vez
   de vender.
2. **Dependência de gente.** Toda dúvida vira interrupção de um veterano, e a
   resposta muda dependendo de quem responde.
3. **Saída precoce.** A pessoa não entende o negócio, não vende, se frustra e sai
   — e a empresa registra isso como "não tinha perfil" quando o problema era
   treinamento.

O ponto central do plano: **nada disso é medido hoje**. Depois de seis meses
rodando, a empresa passa a ter frases como *"todo vendedor que entra aqui tira
nota baixa em cultura na primeira avaliação"* — e aí o problema deixa de ser da
pessoa e passa a ser do processo, que é onde ele pode ser corrigido.

---

## Os 5 blocos

| # | Bloco | O que entrega | Quem alimenta |
|---|-------|---------------|---------------|
| 1 | [Dicionário da Casa](01-dicionario-da-casa.md) | Todo termo interno explicado, validado pelo dono | Dono + veteranos |
| 2 | [Trilha de onboarding](02-trilha-de-onboarding.md) | O que a pessoa faz do dia 1 ao dia 7 | Gestão |
| 3 | [Avaliações](03-avaliacoes.md) | Quiz básico e avançado, corrigido sozinho, nota por eixo | Dono + gestão |
| 4 | [IA interna](04-ia-interna.md) | Resposta na hora, só com conteúdo da plataforma | Alimentada pelos blocos 1–3 |
| 5 | [Painel de dados](05-painel-de-dados.md) | Onde o time inteiro erra, e há quanto tempo | A própria plataforma |

Complementos técnicos:

- [`06-modelo-de-dados.md`](06-modelo-de-dados.md) — tabelas, RLS e como o
  módulo encaixa no que já existe no Supabase — **já aplicado no banco**
- [`07-fases-de-entrega.md`](07-fases-de-entrega.md) — o que entra em cada
  fase e o critério de pronto de cada uma

---

## Formulários prontos para uso

O conteúdo é o gargalo do projeto, não o código. Estes três formulários existem
para o dono conseguir despejar o que sabe sem precisar pensar em formato:

- [`templates/verbete-do-dicionario.md`](templates/verbete-do-dicionario.md) — um termo interno por preenchimento
- [`templates/pergunta-de-avaliacao.md`](templates/pergunta-de-avaliacao.md) — uma pergunta de quiz por preenchimento
- [`templates/experiencia-do-dono.md`](templates/experiencia-do-dono.md) — o padrão "quando o cliente faz X, é sinal de Y"

---

## Como o módulo encaixa no site atual

O site de gestão hoje é um quadro de trabalho (workspace, quadros, colunas,
cards, membros, etiquetas, checklists, comentários, atividade). O módulo de
vendedores **não substitui nada disso** — ele entra como uma área nova dentro do
mesmo workspace, reaproveitando três coisas que já existem:

- **Login e perfis** — o vendedor não cria conta nova; é o mesmo usuário.
- **Workspace** — todo conteúdo do módulo pertence a um workspace, com as mesmas
  regras de isolamento (RLS) já aplicadas nas tabelas atuais.
- **Cards e checklists** — a trilha de onboarding pode nascer como um quadro
  modelo, copiado a cada contratação, em vez de uma tela nova do zero.

Detalhe em [`06-modelo-de-dados.md`](06-modelo-de-dados.md).

---

## Princípios que não se negociam

1. **A IA só responde com o que está na plataforma.** Sem fonte interna, ela
   responde "não sei" e abre um pedido para o dono. Vendedor não pode receber
   invenção com cara de política da empresa.
2. **Todo conteúdo tem dono e data.** Verbete sem responsável e sem última
   revisão vira lenda em seis meses.
3. **Avaliação mede o processo, não só a pessoa.** A nota individual serve para
   o gestor apoiar; a média do time serve para corrigir o treinamento.
4. **Começa pequeno e publicado.** 40 verbetes usados valem mais que 400 em
   rascunho.
