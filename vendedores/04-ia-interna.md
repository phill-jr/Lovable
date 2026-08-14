# 4. IA interna

> Um assistente dentro da plataforma que responde a dúvida do vendedor na hora —
> usando **só** o que está publicado na plataforma, incluindo a experiência do
> dono.

## A regra que define tudo

**A IA não sabe nada além do que a empresa escreveu.**

Ela não busca na internet, não completa com conhecimento geral de telecom, não
inventa condição comercial. Quando a resposta não existe na base, ela diz:

> "Não encontrei isso no conteúdo da MasterInfo. Registrei sua pergunta para o
> time responder."

Parece limitação. É o oposto: é o que torna a resposta **confiável o bastante
para o vendedor repetir para o cliente**. Uma IA genérica que chuta prazo de
instalação ou regra de fidelidade cria promessa falsa, e promessa falsa vira
cancelamento.

## O que alimenta a base

Tudo o que já foi validado pelo dono nos outros blocos — nada além:

| Fonte | Vem de |
|---|---|
| Verbetes do dicionário | [Bloco 1](01-dicionario-da-casa.md) |
| Conteúdo da trilha | [Bloco 2](02-trilha-de-onboarding.md) |
| Explicações das questões | [Bloco 3](03-avaliacoes.md) |
| **Experiência do dono** | Registros no padrão abaixo |
| Documentos internos publicados | Tabela de preços, políticas, scripts aprovados |

Só entra na base o conteúdo com status **publicado**. Rascunho não é indexado.

## A experiência do dono — o ativo mais valioso

Isso é o que nenhum manual tem e nenhum modelo genérico sabe: o padrão que quem
está há anos na operação reconhece em dois segundos.

O formato de registro tem quatro campos:

1. **Sinal** — o que o cliente diz ou faz.
2. **Leitura** — o que isso normalmente significa, na experiência da casa.
3. **Ação** — o que fazer.
4. **Se ignorar** — o que costuma acontecer depois.

Exemplo, no vocabulário do provedor:

> **Sinal:** o cliente pergunta muito sobre upload e cita "trabalho em casa" e
> "reunião travando".
> **Leitura:** dor real é estabilidade e Wi-Fi na casa toda, não velocidade
> contratada.
> **Ação:** falar de Wi-Fi 6 e mesh antes de falar de mega; medir quantos
> cômodos e quantos aparelhos.
> **Se ignorar:** vende o plano mais caro, o Wi-Fi continua fraco no fundo da
> casa e o cliente cancela no primeiro mês achando que foi enganado.

Outro:

> **Sinal:** cliente pede para instalar "só depois do dia 30" e desconversa
> sobre o endereço.
> **Leitura:** costuma indicar mudança ainda não confirmada ou pendência com
> outro provedor.
> **Ação:** confirmar titularidade e endereço exato antes de abrir a ordem de
> serviço.
> **Se ignorar:** técnico vai ao local, não instala, e a visita perdida sai do
> bolso da operação.

Formulário pronto: [`templates/experiencia-do-dono.md`](templates/experiencia-do-dono.md).

Meta inicial: **30 registros**. O caminho mais rápido de coletar é gravar o dono
falando por uma hora sobre "o que o vendedor novo sempre erra" e transcrever em
cima do formato.

## Como funciona por dentro

Arquitetura enxuta, em cima do Supabase que o site já usa:

1. **Ingestão.** Quando um conteúdo é publicado ou editado, ele é quebrado em
   trechos e cada trecho vira um vetor (embedding), guardado com a referência da
   origem.
2. **Busca.** A pergunta do vendedor também vira vetor; o sistema recupera os
   trechos mais próximos **do workspace dele**.
3. **Resposta.** O modelo recebe apenas esses trechos e a instrução de responder
   somente com base neles.
4. **Citação obrigatória.** Toda resposta mostra de onde veio, com link para o
   verbete ou documento. Sem trecho recuperado, não há resposta — há o "não
   encontrei".
5. **Registro.** Pergunta, resposta, fontes usadas e avaliação do vendedor
   (👍/👎) ficam salvos.

Detalhe das tabelas em [`06-modelo-de-dados.md`](06-modelo-de-dados.md).

## O que a IA nunca faz

- Responder sobre dado de cliente, contrato ou financeiro — não é o escopo dela
  e não deve receber esse conteúdo.
- Confirmar preço ou promoção sem fonte publicada e datada.
- Prometer prazo de instalação ou velocidade garantida.
- Substituir o gestor em conversa sobre desempenho da pessoa.

Essas restrições ficam explícitas na instrução do sistema e são testadas antes
de liberar para o time.

## O ciclo que faz a base crescer sozinha

As perguntas sem resposta são o produto mais valioso da IA:

```
Vendedor pergunta
   ↓
IA não encontra fonte
   ↓
Pergunta entra na fila "faltando na base"
   ↓
Dono ou gestor escreve o verbete
   ↓
Próximo vendedor recebe a resposta pronta
```

Em poucas semanas essa fila mostra, com dado, quais são as dez dúvidas que a
empresa nunca documentou. Toda pergunta com 👎 entra na mesma fila.

## Critério de pronto

- [ ] Base indexando dicionário, trilha, explicações e experiências publicadas
- [ ] Resposta sempre com citação de fonte clicável
- [ ] "Não sei" comprovado em teste com pergunta fora da base
- [ ] Isolamento por workspace validado
- [ ] Fila de perguntas sem resposta visível para o dono
- [ ] 30 registros de experiência do dono publicados
