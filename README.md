# Estrutura de Mídia — Igreja Embaixada

Modelo de operação para que a comunicação da igreja deixe de funcionar de forma
**reativa** e passe a funcionar de forma **planejada**.

A lógica é simples:

> A igreja define a direção → a gestão organiza as prioridades → a mídia
> transforma em estratégia → a produção executa → os líderes alimentam a
> comunicação → a casa é avisada antes do público → e tudo isso gera uma
> presença digital consistente, alinhada e intencional.

---

## Os 10 pilares

| # | Pilar | Quem conduz | Quando acontece |
|---|-------|-------------|-----------------|
| 1 | [Palavra do mês](docs/01-palavra-do-mes.md) | Pastor | Até o dia 20 do mês anterior |
| 2 | [Calendário de campanhas](docs/02-calendario-de-campanhas.md) | Gestão | Até o dia 22 do mês anterior |
| 3 | [Visão de conteúdo do mês](docs/03-visao-de-conteudo.md) | Mídia / Marketing | Até o dia 25 do mês anterior |
| 4 | [Agenda de gravação mensal](docs/04-agenda-de-gravacao.md) | Produção | Até o dia 28 do mês anterior |
| 5 | [Grupo geral de comunicação](docs/05-grupo-de-comunicacao.md) | Mídia + Líderes | Contínuo |
| 6 | [Fluxo ideal da operação](docs/06-fluxo-da-operacao.md) | Todos | Contínuo |
| 7 | [Reunião mensal de alinhamento](docs/07-reuniao-de-alinhamento.md) | Gestão + Mídia | Última semana do mês |
| 8 | [Acordo de comunicação — 4 conteúdos/semana](docs/08-acordo-de-comunicacao.md) | Igreja + Mídia | Contínuo |
| 9 | [Lançamento interno — a igreja sabe primeiro](docs/09-lancamento-interno.md) | Gestão + Líderes | Antes de cada lançamento |
| 10 | [Mobilização digital](docs/10-mobilizacao-digital.md) | Líderes + Membros | Contínuo |

> As datas da tabela são uma sugestão de calibragem para o mês fechar pronto
> antes de começar. Ajuste ao ritmo real da igreja, mas mantenha a ordem: nenhum
> pilar consegue ser feito bem antes do anterior estar definido.

---

## Templates prontos para uso

Cada template é para ser copiado e preenchido a cada mês ou a cada campanha:

- [`templates/datas-comemorativas.md`](templates/datas-comemorativas.md) — a agenda anual de datas
- [`templates/palavra-do-culto.md`](templates/palavra-do-culto.md) — o envio semanal do preletor, até 72h antes do culto
- [`templates/pauta-reuniao-mensal.md`](templates/pauta-reuniao-mensal.md) — as 10 perguntas da reunião de alinhamento
- [`templates/direcionamento-do-mes.md`](templates/direcionamento-do-mes.md) — o que o Pastor entrega para a mídia
- [`templates/briefing-de-campanha.md`](templates/briefing-de-campanha.md) — Objetivo → Público → Mensagem → Período → Formatos → Responsável
- [`templates/calendario-editorial.md`](templates/calendario-editorial.md) — o mês inteiro de publicações
- [`templates/agenda-de-gravacao.md`](templates/agenda-de-gravacao.md) — as 4 semanas de captação
- [`templates/kit-de-lancamento.md`](templates/kit-de-lancamento.md) — o que cada líder recebe antes de um lançamento
- [`templates/mapa-de-grupos.md`](templates/mapa-de-grupos.md) — GRs, ministérios, rodízio de destaque e padrões de marcação
- [`templates/checklist-de-fechamento.md`](templates/checklist-de-fechamento.md) — o que precisa estar pronto antes do mês começar

---

## Documento completo

A estrutura inteira — os sete pilares mais os seis formulários — está reunida em
um único documento de 30 páginas, pronto para imprimir ou enviar à liderança:

- [`documento/Estrutura-de-Midia-Igreja-Embaixada.pdf`](documento/Estrutura-de-Midia-Igreja-Embaixada.pdf) — para ler e imprimir
- [`documento/Estrutura-de-Midia-Igreja-Embaixada.docx`](documento/Estrutura-de-Midia-Igreja-Embaixada.docx) — para editar no Word

O documento é gerado por [`documento/gerar-documento.js`](documento/gerar-documento.js).
Para refazê-lo depois de alterar o conteúdo:

```bash
npm install docx
node documento/gerar-documento.js documento/Estrutura-de-Midia-Igreja-Embaixada.docx
```

## Apresentação

[`index.html`](index.html) é uma página única para apresentar a estrutura ao
Pastor, à gestão e aos líderes. Abra o arquivo direto no navegador — não precisa
de instalação, servidor ou internet.

[`Estrutura-de-Midia-Igreja-Embaixada.pdf`](Estrutura-de-Midia-Igreja-Embaixada.pdf)
é a mesma apresentação em PDF, para ler no celular ou mandar por mensagem.

O PDF é gerado a partir do `index.html` — depois de mexer na página, refaça com:

```bash
chrome --headless --no-pdf-header-footer \
  --print-to-pdf=Estrutura-de-Midia-Igreja-Embaixada.pdf index.html
```

---

## Como usar este repositório na prática

1. **Antes do mês começar**, rode a [reunião de alinhamento](docs/07-reuniao-de-alinhamento.md)
   usando a pauta pronta.
2. **Copie os templates** para uma pasta do mês (ex.: `2026/08/`) e preencha.
3. **Durante o mês**, o [grupo de comunicação](docs/05-grupo-de-comunicacao.md)
   alimenta a mídia com material bruto.
4. **No fim do mês**, registre o que funcionou e leve para a próxima reunião.

O objetivo não é criar burocracia. É garantir que todo conteúdo publicado tenha
propósito e conexão com o que a igreja está vivendo naquele momento.
