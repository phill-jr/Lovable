# 1. Dicionário da Casa

> O vocabulário interno da empresa, escrito uma vez, validado pelo dono e
> disponível para quem entrou ontem.

## O que é

Uma base de termos pesquisável dentro do site de gestão. Cada verbete responde,
no máximo em um minuto de leitura, o que aquela palavra significa **naquela
empresa** — não no dicionário, não no mercado.

Entram no dicionário cinco tipos de termo:

| Tipo | O que cai aqui, na prática de um provedor |
|---|---|
| **Técnico / rede** | FTTH, CTO, ONU, splitter, drop, PPPoE, latência, upload x download, mesh, Wi-Fi 6, banda simétrica |
| **Produto** | Nome e velocidade de cada plano, plano família, plano empresarial, SVA (SKY, Deezer e afins), roteador incluso |
| **Processo** | Viabilidade, ordem de serviço, agendamento de instalação, N1 e N2, SLA de reparo, retenção, churn |
| **Comercial** | Taxa de instalação, fidelidade, carência, pró-rata, desconto de indicação, regra de comissão |
| **Cultura** | Como a empresa chama o cliente, o que não se promete (velocidade garantida x até), como se fala de concorrente |

> Um vendedor novo que não sabe o que é **viabilidade** vende para um endereço
> sem CTO disponível. O erro não é falta de vontade — é falta de vocabulário. É
> exatamente esse tipo de prejuízo que o dicionário evita.

## Anatomia de um verbete

Cada termo carrega seis campos — e o quarto e o quinto são os que ninguém
escreve e todo mundo precisa:

1. **Termo** — como se fala aqui dentro.
2. **Também chamado de** — variações, siglas, erros comuns de escrita. É o que
   faz a busca funcionar quando a pessoa digita errado.
3. **Explicação curta** — duas ou três frases. Sem outro jargão dentro.
4. **Como o cliente chama isso** — o cliente quase nunca usa o termo interno. O
   vendedor precisa dos dois lados do tradutor.
5. **Como explicar para o cliente** — a frase pronta, testada, que pode ser dita
   numa call sem parecer manual.
6. **Cuidado / erro comum** — o que o novato erra nesse ponto. É aqui que a
   experiência do veterano entra.

Campos de controle: categoria, nível (básico / avançado), responsável, data da
última revisão, status (rascunho / publicado).

Formulário pronto: [`templates/verbete-do-dicionario.md`](templates/verbete-do-dicionario.md).

## Como o vendedor usa

- **Busca** por termo, sinônimo ou categoria.
- **Termo destacado no conteúdo.** Qualquer material da plataforma que use uma
  palavra do dicionário mostra a definição ao passar o mouse ou tocar. O vendedor
  não precisa saber que existe um dicionário para ser ajudado por ele.
- **Trilha de leitura.** Os verbetes marcados como *básico* formam a lista
  obrigatória da primeira semana.
- **"Não encontrei"** — a busca vazia registra o termo procurado. Essa lista é o
  melhor roteiro de o que escrever em seguida, porque veio de dúvida real.

## Como nasce o conteúdo

Não comece pedindo "escreva o dicionário da empresa". Ninguém entrega.

O caminho que funciona:

1. **Extração por lista.** O dono e dois veteranos listam, em 30 minutos, todo
   termo que um cliente ou um novato já pediu para explicar. Só a lista, sem
   definição.
2. **Corte para os 40 primeiros.** Ordene por frequência de uso, não por
   importância teórica.
3. **Preenchimento em dupla.** Um veterano dita, alguém escreve. Ditar é mais
   rápido que redigir e o texto sai na linguagem real da casa.
4. **Validação do dono.** Verbete só fica *publicado* depois do aval dele — é
   isso que dá autoridade para a IA usar o conteúdo depois.
5. **Manutenção contínua.** Toda dúvida repetida no grupo do time vira verbete.
   Toda revisão de preço ou produto dispara revisão dos verbetes ligados.

## Regra de revisão

Verbete com mais de 6 meses sem revisão aparece marcado para o responsável. Não
some da busca — mas mostra "revisado há X meses", para ninguém repetir para o
cliente uma condição comercial que mudou.

## Critério de pronto

- [ ] 40 verbetes publicados, cobrindo as quatro categorias
- [ ] Todo verbete com responsável e data de revisão
- [ ] Busca encontrando por sinônimo e por escrita errada
- [ ] Lista de buscas sem resultado visível para a gestão
