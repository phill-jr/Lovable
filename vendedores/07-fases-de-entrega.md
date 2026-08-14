# 7. Fases de entrega

> Cinco fases, cada uma útil sozinha. Se o projeto parar na fase 2, o que já foi
> entregue continua funcionando.

O gargalo deste projeto **não é código — é conteúdo**. Por isso a coleta com o
dono começa na fase 0 e corre em paralelo com todas as outras.

---

## Fase 0 — Conteúdo (semana 1)

Nada de tela. Só extração.

- Lista crua de termos internos, feita pelo dono e por dois veteranos em uma
  sessão de 30 minutos
- Gravação de 1 hora com o dono sobre "o que o vendedor novo sempre erra" →
  vira a base das experiências
- Definição dos três eixos com exemplos reais da operação

**Pronto quando:** existir uma lista de ao menos 60 termos e 10 experiências
rascunhadas.

---

## Fase 1 — Dicionário da Casa (semanas 2–3)

- Tabela `vd_termos` e busca
- Tela de listagem, busca e verbete
- Tela de edição para gestão, com fluxo rascunho → publicado
- Registro de buscas sem resultado
- Trilha de onboarding montada como **quadro modelo** nos quadros existentes

**Pronto quando:** 40 verbetes publicados e um vendedor real usando a busca no
dia a dia.

**Valor entregue mesmo se parar aqui:** o vendedor novo para de interromper
veterano para perguntar o que significa cada sigla.

---

## Fase 2 — Avaliações (semanas 4–6)

- Banco de questões com eixo, nível e explicação
- Tela de prova com tempo, embaralhamento e gabarito oculto
- Correção no servidor com nota por eixo
- Revisão comentada com link para o verbete
- Disparo automático ao concluir a trilha
- Aplicação da avaliação básica no time atual

**Pronto quando:** 60 questões publicadas, uma turma avaliada e o resultado por
eixo apresentado ao dono.

**Valor entregue mesmo se parar aqui:** a empresa passa a saber, com número, o
que o time entende do que vende.

---

## Fase 3 — IA interna (semanas 7–9)

- Extensão `vector`, tabela de trechos e rotina de indexação
- Edge function de pergunta e resposta, com citação de fonte e "não sei"
- Widget de dúvida disponível em qualquer tela do módulo
- Fila de perguntas sem resposta para o dono
- Registros de experiência do dono publicados e indexados

**Pronto quando:** a IA responder com fonte clicável, recusar pergunta fora da
base em teste, e 30 experiências estarem publicadas.

**Valor entregue mesmo se parar aqui:** dúvida respondida em segundos, com a
experiência de quem construiu a operação dentro da resposta.

---

## Fase 4 — Painel de dados (semanas 10–11)

- Painel individual do vendedor
- Painel do gestor com progresso da trilha
- Agregado por eixo e por safra de contratação
- Exportação simples para levar à reunião mensal

**Pronto quando:** a gestão conseguir responder, olhando a tela, qual eixo é o
mais fraco da última safra.

---

## Fase 5 — Ajuste com dado real (contínuo)

Só existe depois de meses de uso:

- Revisão de questões fáceis demais ou mal escritas
- Verbetes vencidos revisados
- Cruzamento de nota × permanência × primeira venda
- Correção do onboarding com base no eixo mais fraco recorrente

---

## Resumo

| Fase | Entrega | Depende de |
|---|---|---|
| 0 | Conteúdo cru | Agenda do dono |
| 1 | Dicionário + trilha nos quadros | Fase 0 |
| 2 | Avaliações com nota por eixo | Fase 1 (verbetes viram questões) |
| 3 | IA interna | Fases 1–2 (base indexável) |
| 4 | Painel de dados | Fase 2 (histórico de notas) |
| 5 | Ajuste contínuo | Meses de uso |

## Riscos conhecidos

| Risco | Como reduzir |
|---|---|
| O conteúdo nunca sai do dono | Sessões gravadas de 1h, transcrição por terceiro, dono só valida |
| Time enxerga a prova como perseguição | Comunicar como diagnóstico do treinamento; sem ranking público |
| IA responder o que não deve | "Não sei" obrigatório sem fonte; teste antes de liberar |
| Dicionário envelhecer | Alerta de revisão aos 6 meses e revisão obrigatória em mudança de preço |
| Módulo virar burocracia | Nenhuma etapa sem uso claro; o que ninguém abrir em 2 meses, sai |

## Decisões em aberto

1. Onde mora o frontend do módulo — mesma aplicação do quadro de gestão ou área
   separada dentro do mesmo login?
2. Quem é o responsável por manter o conteúdo depois da fase 1 (nome, não cargo)?
3. Qual modelo de IA e qual teto de custo mensal?
4. A avaliação avançada entra aos 60 ou aos 90 dias?
