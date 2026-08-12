const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  Footer, PageNumber, PageBreak, LevelFormat, convertInchesToTwip,
} = require("docx");
const fs = require("fs");

const ACCENT = "8A6A2F";
const INK = "1F1B16";
const SOFT = "5B544C";
const LINE = "DFD8CC";
const TINT = "F4EEE2";

const CONTENT_W = 9026; // A4 (11906) - 2 * 1440 margins

/* ---------- helpers ---------- */

const B = (opts) => ({ style: BorderStyle.SINGLE, size: 4, color: LINE, ...opts });
const TBORDERS = {
  top: B(), bottom: B(), left: B(), right: B(),
  insideHorizontal: B(), insideVertical: B(),
};

function p(text, o = {}) {
  const runs = Array.isArray(text) ? text : [text];
  return new Paragraph({
    alignment: o.align,
    spacing: { before: o.before ?? 0, after: o.after ?? 140, line: 288 },
    indent: o.indent,
    border: o.border,
    shading: o.shading,
    children: runs.map((r) =>
      typeof r === "string"
        ? new TextRun({ text: r, size: o.size ?? 21, color: o.color ?? INK, italics: o.italics })
        : new TextRun({ size: o.size ?? 21, color: o.color ?? INK, ...r })
    ),
  });
}

function bullet(text, o = {}) {
  const runs = Array.isArray(text) ? text : [text];
  return new Paragraph({
    numbering: { reference: "dots", level: o.level ?? 0 },
    spacing: { before: 0, after: 60, line: 288 },
    children: runs.map((r) =>
      typeof r === "string"
        ? new TextRun({ text: r, size: 21, color: INK })
        : new TextRun({ size: 21, color: INK, ...r })
    ),
  });
}

function num(text, o = {}) {
  const runs = Array.isArray(text) ? text : [text];
  return new Paragraph({
    numbering: { reference: o.ref ?? "steps", level: 0 },
    spacing: { before: 0, after: 70, line: 288 },
    children: runs.map((r) =>
      typeof r === "string"
        ? new TextRun({ text: r, size: 21, color: INK })
        : new TextRun({ size: 21, color: INK, ...r })
    ),
  });
}

function check(text) {
  return new Paragraph({
    spacing: { before: 0, after: 70, line: 288 },
    indent: { left: 260, hanging: 260 },
    children: [
      new TextRun({ text: "☐ ", size: 22, color: ACCENT }),
      new TextRun({ text, size: 21, color: INK }),
    ],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    keepNext: true, keepLines: true,
    spacing: { before: 380, after: 180 },
    children: [new TextRun({ text, size: 30, bold: true, color: INK })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true, keepLines: true,
    spacing: { before: 300, after: 120 },
    children: [new TextRun({ text, size: 23, bold: true, color: ACCENT })],
  });
}

function eyebrow(text, o = {}) {
  return new Paragraph({
    alignment: o.align,
    keepNext: true,
    spacing: { before: o.before ?? 0, after: o.after ?? 100 },
    children: [
      new TextRun({ text: text.toUpperCase(), size: 17, bold: true, color: ACCENT, characterSpacing: 50 }),
    ],
  });
}

function quote(runs) {
  return new Paragraph({
    spacing: { before: 160, after: 200, line: 300 },
    indent: { left: 320 },
    border: { left: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 12 } },
    children: (Array.isArray(runs) ? runs : [runs]).map((r) =>
      typeof r === "string"
        ? new TextRun({ text: r, size: 21, color: SOFT })
        : new TextRun({ size: 21, color: SOFT, ...r })
    ),
  });
}

function rule() {
  return new Paragraph({
    spacing: { before: 60, after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 6 } },
    children: [new TextRun({ text: "", size: 2 })],
  });
}

function cellPara(t, o = {}) {
  const txt = String(t);
  const strong = txt.startsWith("**") && txt.endsWith("**");
  return new Paragraph({
    keepNext: o.keepNext,
    spacing: { before: 20, after: 20, line: 260 },
    alignment: o.align,
    children: [
      new TextRun({
        text: strong ? txt.slice(2, -2) : txt,
        size: 19,
        bold: o.bold || strong,
        color: o.color ?? INK,
      }),
    ],
  });
}

function table(rows, widths, o = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    columnWidths: widths,
    width: { size: total, type: WidthType.DXA },
    borders: TBORDERS,
    rows: rows.map((cells, i) => {
      const head = i === 0 && o.header !== false;
      return new TableRow({
        tableHeader: head,
        cantSplit: true,
        children: cells.map((c, j) => {
          const lines = Array.isArray(c) ? c : [c];
          return new TableCell({
            width: { size: widths[j], type: WidthType.DXA },
            shading: head
              ? { type: ShadingType.CLEAR, color: "auto", fill: TINT }
              : undefined,
            margins: { top: 90, bottom: 90, left: 130, right: 130 },
            children: lines.map((t) =>
              cellPara(t, {
                bold: head,
                color: head ? ACCENT : INK,
                keepNext: o.split === true ? undefined : i < rows.length - 1,
              })
            ),
          });
        }),
      });
    }),
  });
}

function spacer(h = 200) {
  return new Paragraph({ spacing: { before: 0, after: h }, children: [new TextRun({ text: "", size: 2 })] });
}

function flowStep(who, what, last) {
  const out = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: true, keepLines: true,
      spacing: { before: 0, after: 40 },
      children: [new TextRun({ text: who.toUpperCase(), size: 21, bold: true, color: ACCENT, characterSpacing: 40 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: !last, keepLines: true,
      spacing: { before: 0, after: last ? 0 : 60 },
      children: [new TextRun({ text: what, size: 20, color: SOFT })],
    }),
  ];
  if (!last) {
    out.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: true,
      spacing: { before: 0, after: 60 },
      children: [new TextRun({ text: "↓", size: 24, color: LINE, bold: true })],
    }));
  }
  return out;
}

/* ---------- linhas em branco para formulários ---------- */
const L = "_".repeat(46);

/* ---------- documento ---------- */

const children = [];

/* ===== CAPA ===== */
children.push(
  spacer(2400),
  eyebrow("Igreja Embaixada", { after: 220 }),
  new Paragraph({
    spacing: { before: 0, after: 200 },
    children: [new TextRun({ text: "Estrutura de Mídia", size: 68, bold: true, color: INK })],
  }),
  new Paragraph({
    spacing: { before: 0, after: 500 },
    children: [new TextRun({
      text: "Modelo de operação para uma comunicação planejada",
      size: 26, color: SOFT,
    })],
  }),
  rule(),
  p([
    { text: "A igreja define a direção", bold: true }, { text: "  →  " },
    { text: "a gestão organiza as prioridades", bold: true }, { text: "  →  " },
    { text: "a mídia transforma em estratégia", bold: true }, { text: "  →  " },
    { text: "a produção executa", bold: true }, { text: "  →  " },
    { text: "os líderes alimentam a comunicação", bold: true },
  ], { color: SOFT, after: 1600 }),
  eyebrow("Documento de referência · Agosto de 2026"),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== SUMÁRIO ===== */
children.push(
  h1("Sumário"),
  p("Este documento reúne a estrutura completa de mídia da Igreja Embaixada: os sete pilares da operação e os formulários prontos para uso mensal.", { color: SOFT, after: 260 }),
  table([
    ["**Parte**", "**Pilar**", "**Quem conduz**", "**Quando**"],
    ["1", "Palavra do mês — direcionamento pastoral", "Pastor", "até o dia 20"],
    ["2", "Calendário de campanhas", "Gestão", "até o dia 22"],
    ["3", "Visão de conteúdo do mês", "Mídia / Marketing", "até o dia 25"],
    ["4", "Agenda de gravação mensal", "Produção", "até o dia 28"],
    ["5", "Grupo geral de comunicação", "Mídia + líderes", "contínuo"],
    ["6", "Fluxo ideal da operação", "Todos", "contínuo"],
    ["7", "Reunião mensal de alinhamento", "Gestão + mídia", "última semana"],
  ], [900, 4100, 2200, 1826]),
  p("As datas são uma sugestão de calibragem para que o mês feche pronto antes de começar. Ajuste ao ritmo real da igreja, mas mantenha a ordem: nenhum pilar consegue ser feito bem antes de o anterior estar definido.",
    { color: SOFT, size: 19, before: 160, after: 320 }),
  table([
    ["**Anexo**", "**Formulário**", "**Frequência de uso**"],
    ["A", "Direcionamento do mês", "1 por mês — preenchido pelo Pastor"],
    ["B", "Briefing de campanha", "1 por campanha"],
    ["C", "Calendário editorial", "1 por mês"],
    ["D", "Agenda de gravação", "1 por mês"],
    ["E", "Pauta da reunião mensal", "1 por mês"],
    ["F", "Checklist de fechamento", "1 por mês"],
  ], [1100, 3900, 4026]),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== INTRODUÇÃO ===== */
children.push(
  h1("O problema que esta estrutura resolve"),
  p("A mídia de uma igreja costuma funcionar de forma reativa: o pedido chega na véspera, a arte é feita às pressas, o vídeo é gravado no corredor antes do culto e o conteúdo da semana não conversa com o que foi pregado no domingo. Não é falta de dedicação da equipe — é falta de estrutura."),
  p("O objetivo deste modelo é simples: fazer com que a mídia da Igreja Embaixada deixe de trabalhar de forma reativa e passe a trabalhar de forma planejada. Toda a comunicação parte de uma mesma direção, definida antes do mês começar, e cada conteúdo publicado reforça a mensagem que está sendo ministrada."),
  quote([
    { text: "A lógica é esta: ", bold: false },
    { text: "a igreja define a direção → a gestão organiza as prioridades → a mídia transforma em estratégia → a produção executa → os líderes alimentam a comunicação → e tudo isso gera uma presença digital consistente, alinhada e intencional.", bold: true, color: INK },
  ]),
  p("O documento não existe para criar burocracia. Existe para garantir que todo conteúdo publicado tenha propósito e conexão com o que a igreja está vivendo naquele momento."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 1 ===== */
children.push(
  eyebrow("Parte 1"),
  h1("Palavra do mês — direcionamento pastoral"),
  p("O primeiro passo é o Pastor definir previamente a direção espiritual e a mensagem central do mês."),
  quote([{ text: "Objetivo: ", bold: true, color: INK }, "toda a comunicação da igreja partir de uma mesma direção, criando conteúdos que reforçem a mensagem que está sendo ministrada."]),

  h2("O que a equipe de mídia recebe"),
  bullet([{ text: "Tema principal do mês", bold: true }, " — uma frase, não um parágrafo."]),
  bullet([{ text: "Versículo-chave", bold: true }, " — o texto que sustenta o tema."]),
  bullet([{ text: "Direcionamento da série de mensagens", bold: true }, " — para onde a série caminha."]),
  bullet([{ text: "Temas das pregações", bold: true }, " — semana a semana, quando já definidos."]),
  bullet([{ text: "Frases e conceitos principais", bold: true }, " — as expressões que vão se repetir no púlpito."]),
  bullet([{ text: "Datas e cultos especiais", bold: true }, " — o que foge da programação normal."]),

  h2("Por que isso vem primeiro"),
  p("Sem o direcionamento, a mídia inventa o tema. Com o direcionamento, a mídia amplifica o tema. É a diferença entre um Instagram que posta coisas de igreja e um Instagram que continua a pregação durante a semana."),
  spacer(60),
  table([
    ["**Entrega do Pastor**", "**Vira, na mídia**"],
    ["Tema do mês", "Identidade visual e linha de comunicação do mês"],
    ["Versículo-chave", "Card de abertura, capa de destaque, story fixado"],
    ["Temas das pregações", "Convites de culto e cortes segmentados"],
    ["Frases principais", "Reels, carrosséis e posts de citação"],
    ["Datas especiais", "Campanhas com contagem regressiva"],
  ], [3200, 5826]),

  h2("Prazo sugerido"),
  p("Até o dia 20 do mês anterior. Isso dá à mídia cerca de dez dias para transformar direcionamento em calendário, e à produção tempo de gravar antes de o mês virar. O formulário está no Anexo A."),

  h2("Sinais de que este pilar não está funcionando"),
  bullet("A mídia descobre o tema da pregação no domingo, junto com a igreja."),
  bullet("Dois conteúdos publicados na mesma semana falam de assuntos sem relação."),
  bullet("O convite do culto é genérico porque ninguém sabia o tema."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 2 ===== */
children.push(
  eyebrow("Parte 2"),
  h1("Calendário de campanhas"),
  p("No início de cada mês, a gestão define todas as campanhas e ações que acontecerão na igreja. Assim a equipe de mídia consegue se antecipar e produzir os materiais com antecedência."),

  h2("Tipos de campanha"),
  table([
    ["Culto da Família", "Campanhas de oração", "Eventos especiais"],
    ["Conferências", "Encontros de jovens", "Programações infantis"],
    ["Ações sociais", "Datas comemorativas", "Campanhas de evangelismo"],
  ], [3009, 3009, 3008], { header: false }),

  h2("Os seis campos obrigatórios"),
  p([{ text: "Objetivo → Público → Mensagem → Período → Formatos → Responsável", bold: true, color: ACCENT }]),
  spacer(60),
  table([
    ["**Campo**", "**Pergunta que ele responde**"],
    ["Objetivo", "O que essa campanha precisa provocar? (presença, doação, inscrição, conscientização)"],
    ["Público", "Quem exatamente precisa ser alcançado? (membros, jovens, famílias, comunidade externa)"],
    ["Mensagem", "O que a pessoa precisa entender em uma frase?"],
    ["Período", "Quando começa a divulgação e quando acontece o evento?"],
    ["Formatos", "Reels, carrossel, story, card, vídeo-convite, banner, flyer impresso, aviso no culto"],
    ["Responsável", "Uma pessoa com nome — não um ministério"],
  ], [2200, 6826]),
  p("Uma campanha sem responsável com nome não é uma campanha: é uma intenção.", { color: SOFT, size: 19, before: 140 }),

  h2("Regra de antecedência"),
  table([
    ["**Porte da campanha**", "**Divulgação começa**"],
    ["Culto ou programação semanal", "3 a 5 dias antes"],
    ["Campanha de oração / ação social", "1 semana antes"],
    ["Evento especial", "2 semanas antes"],
    ["Conferência / grande evento", "3 a 4 semanas antes"],
  ], [5000, 4026]),
  p("Se a campanha entra no calendário depois desse prazo, ela entra como exceção — e exceção precisa ser aprovada pela gestão, não pedida direto para a mídia. O formulário está no Anexo B.",
    { before: 140 }),

  h2("Sinais de que este pilar não está funcionando"),
  bullet("Pedido de arte chegando por mensagem particular, fora do fluxo."),
  bullet("“Preciso disso para hoje à noite.”"),
  bullet("Duas campanhas disputando a mesma semana sem ninguém ter percebido antes."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 3 ===== */
children.push(
  eyebrow("Parte 3"),
  h1("Visão de conteúdo do mês"),
  p("Com a Palavra e as campanhas definidas, a equipe de mídia monta o calendário editorial mensal. A ideia é que o conteúdo não seja criado apenas para preencher o Instagram, mas que tenha propósito e conexão com o que a igreja está vivendo naquele momento."),

  h2("Tipos de conteúdo"),
  table([
    ["**Tipo**", "**O que é**", "**Função**"],
    ["Conexão", "Conteúdo leve, humano, do dia a dia", "Aproximar"],
    ["Palavra", "Conteúdo baseado no tema e no versículo do mês", "Edificar"],
    ["Cortes de pregação", "Trechos fortes do culto", "Estender a mensagem"],
    ["Reels", "Vídeo curto, ritmo rápido", "Alcançar quem não conhece"],
    ["Stories", "Rotina, bastidor, enquete, lembrete", "Manter presença diária"],
    ["Carrosséis", "Ensino em blocos", "Aprofundar"],
    ["Convites", "Chamada com dia, hora e tema", "Levar gente ao culto"],
    ["Testemunhos", "História real de alguém da igreja", "Gerar fé e prova social"],
    ["Bastidores", "Montagem, ensaio, equipe servindo", "Humanizar"],
    ["Ministérios", "O que cada setor está vivendo", "Dar rosto à igreja"],
    ["Institucional", "Horários, endereço, quem somos, como servir", "Orientar"],
    ["Campanhas", "Material das ações do mês", "Converter"],
  ], [2100, 4326, 2600]),

  h2("Como distribuir ao longo do mês"),
  table([
    ["**Eixo**", "**Proporção**", "**O que entra**"],
    ["Palavra e ensino", "~40%", "Tema do mês, cortes, carrosséis, citações"],
    ["Campanhas e convites", "~25%", "O que está sendo divulgado no período"],
    ["Conexão e bastidores", "~20%", "O lado humano da igreja"],
    ["Testemunhos e ministérios", "~15%", "Prova viva do que está sendo pregado"],
  ], [2900, 1500, 4626]),
  p("Não é regra fixa, é um termômetro: se o mês está 80% convite, a página virou mural de avisos; se está 0% convite, ninguém sabe que existe culto.",
    { color: SOFT, size: 19, before: 140 }),

  h2("O que define um bom calendário editorial"),
  p("Cada linha do calendário precisa ter:"),
  num("Data e horário de publicação"),
  num("Canal (feed, stories, reels, WhatsApp, YouTube)"),
  num("Tipo de conteúdo"),
  num("Tema ou gancho — do que fala"),
  num("Origem do material — gravação, banco, envio do líder"),
  num("Responsável pela produção"),
  num("Status — ideia, gravado, em edição, aprovado, publicado"),
  p("Se um item não tem origem de material definida, ele não é um conteúdo agendado: é um desejo. O formulário está no Anexo C.", { before: 140 }),

  h2("Sinais de que este pilar não está funcionando"),
  bullet("O calendário existe, mas ninguém consegue dizer de onde vem o vídeo de terça."),
  bullet("A página passa uma semana só com convite e outra semana sem nada."),
  bullet("Conteúdo publicado que não tem relação nenhuma com o tema do mês."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 4 ===== */
children.push(
  eyebrow("Parte 4"),
  h1("Agenda de gravação mensal"),
  p("No começo de cada mês, a equipe já deve ter uma agenda de gravação pré-definida. Isso permite que a empresa ou equipe responsável pela gravação reserve as datas com antecedência, evitando correria e gravações de última hora."),

  h2("As quatro semanas"),
  table([
    ["**Semana**", "**Foco**", "**O que se grava**"],
    ["1", "Base do mês", ["Palavra do mês", "Conteúdos com o Pastor", "Convites", "Conteúdos institucionais"]],
    ["2", "Campanhas e pessoas", ["Campanhas do mês", "Conteúdos dos ministérios", "Testemunhos"]],
    ["3", "Conexão e o que vem", ["Conteúdos de conexão", "Conteúdos de próximos eventos"]],
    ["4", "Antecipação", ["Conteúdos do mês seguinte", "Captação de materiais adicionais"]],
  ], [1200, 3000, 4826]),

  h2("A lógica por trás da ordem"),
  p("A Semana 1 grava o que todo o resto depende: o Pastor e o tema. A Semana 4 grava o que o mês seguinte vai precisar. Ou seja, todo mês entra já com material na mão — a equipe nunca começa do zero."),
  p("Quem aparece mais na câmera, como o Pastor e a liderança, concentra tudo em uma ou duas diárias, e não em dez pedidos avulsos ao longo do mês."),

  h2("O que precisa estar pronto antes de cada diária"),
  check("Roteiro ou tópicos escritos e enviados a quem vai falar"),
  check("Lista de takes com quantidade e formato (vertical / horizontal)"),
  check("Local reservado e confirmado"),
  check("Confirmação de presença de quem vai aparecer"),
  check("Equipamento checado (bateria, cartão, áudio, luz)"),
  check("Figurino avisado, quando houver identidade visual do mês"),
  p("Chegar na gravação sem roteiro é o mesmo que não ter agendado. Ao fim de cada diária, registrar o que foi captado, o que não foi e por quê, e o prazo de entrega da edição. O formulário está no Anexo D.",
    { before: 160 }),

  h2("Sinais de que este pilar não está funcionando"),
  bullet("Pedir para o Pastor gravar um convite no corredor, antes do culto."),
  bullet("Gravação marcada e desmarcada na mesma semana."),
  bullet("O mês virou e não há um único vídeo pronto."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 5 ===== */
children.push(
  eyebrow("Parte 5"),
  h1("Grupo geral de comunicação"),
  p("Criar um grupo oficial de comunicação e mídia da Igreja Embaixada. Esse grupo é o canal central de informações e materiais — não existe pedido válido fora dele."),

  h2("Quem participa"),
  table([
    ["Pastor", "Liderança"],
    ["Gestão da igreja", "Responsáveis pela mídia"],
    ["Líderes de ministérios", "Líderes de setores"],
    ["Responsáveis por eventos", "Responsáveis por programações"],
  ], [4513, 4513], { header: false }),

  h2("O que os líderes enviam"),
  p("Fotos, vídeos, testemunhos, informações de eventos, programações, avisos, bastidores, registros dos ministérios e ideias de conteúdos. A equipe de mídia acompanha o grupo e identifica oportunidades para transformar o que acontece na igreja em conteúdo relevante para as redes sociais."),

  h2("Regras que fazem o grupo funcionar"),
  num("Pedido só vale se estiver no grupo. Mensagem particular para o editor não entra na fila.", { ref: "rules" }),
  num("Todo pedido vem com data. “Quando precisa estar publicado?” é a primeira pergunta.", { ref: "rules" }),
  num("Material bruto sempre no melhor formato possível — vídeo enviado como arquivo, não comprimido; foto na resolução original.", { ref: "rules" }),
  num("Um assunto por mensagem. Facilita achar depois.", { ref: "rules" }),
  num("O grupo não é para debate. Discussão longa vira conversa direta ou pauta da reunião mensal.", { ref: "rules" }),

  h2("Como um envio vira conteúdo"),
  ...flowStep("Líder envia material bruto", "Foto, vídeo, testemunho ou informação de evento"),
  ...flowStep("Mídia avalia", "Dá conteúdo? Encaixa no tema do mês?"),
  ...flowStep("Entra no calendário ou no banco", "Com data e responsável, ou guardado para depois"),
  ...flowStep("Mídia produz, publica e avisa o líder", "Avisar quem enviou é o que mantém o grupo vivo", true),
  spacer(200),
  p("Quem envia e nunca vê resultado para de enviar.", { color: SOFT, italics: true, align: AlignmentType.CENTER }),

  h2("Banco de material"),
  p("Manter uma pasta em nuvem organizada por mês, com subpastas por origem: cultos, ministérios, testemunhos, eventos e bastidores. O grupo é o canal de entrada; a pasta é o arquivo."),

  h2("Sinais de que este pilar não está funcionando"),
  bullet("Os pedidos continuam chegando por mensagem particular."),
  bullet("Ninguém envia nada e o grupo só tem avisos da mídia."),
  bullet("Material bom foi enviado e se perdeu no meio das mensagens."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 6 ===== */
children.push(
  eyebrow("Parte 6"),
  h1("Fluxo ideal da operação"),
  spacer(120),
  ...flowStep("Pastor", "Define a Palavra e o direcionamento do mês"),
  ...flowStep("Gestão", "Define campanhas, eventos e prioridades"),
  ...flowStep("Mídia / Marketing", "Transforma tudo em calendário e estratégia de conteúdo"),
  ...flowStep("Produção", "Cria a agenda de gravação e produção"),
  ...flowStep("Líderes dos ministérios", "Alimentam o grupo com informações e materiais"),
  ...flowStep("Mídia", "Produz, publica, acompanha e registra os resultados", true),
  spacer(280),

  h2("Responsabilidade de cada elo"),
  table([
    ["**Elo**", "**Entrega**", "**Não é responsabilidade dele**"],
    ["Pastor", "Direção espiritual e tema do mês", "Definir formato de post ou horário de publicação"],
    ["Gestão", "Campanhas, eventos, prioridades e prazos", "Escrever legenda ou aprovar corte de vídeo"],
    ["Mídia", "Calendário editorial e estratégia", "Descobrir sozinha o que a igreja vai fazer no mês"],
    ["Produção", "Agenda de gravação e execução", "Inventar roteiro na hora da gravação"],
    ["Líderes", "Material bruto, informações e ideias", "Cobrar arte direto do editor"],
  ], [1700, 3600, 3726]),

  h2("Onde o fluxo costuma quebrar"),
  table([
    ["**Ponto**", "**Sintoma**", "**Correção**"],
    ["Pastor → Gestão", "O tema sai atrasado e tudo abaixo atrasa junto", "Prazo fixo (dia 20); a reunião acontece com ou sem tudo pronto"],
    ["Gestão → Mídia", "A campanha existe na cabeça de alguém, mas não no calendário", "Campanha só existe depois do briefing preenchido"],
    ["Mídia → Produção", "O calendário tem itens sem origem de material", "Nenhum item entra sem “de onde vem”"],
    ["Líderes → Grupo", "Ninguém envia nada e a mídia vira repórter da própria igreja", "Pedido nominal na reunião: cada ministério sai com uma lista e um prazo"],
    ["Volta", "A mídia publica e ninguém sabe se funcionou", "Registro de resultados fecha o ciclo e abre a próxima reunião"],
  ], [1900, 3500, 3626]),

  h2("O ciclo se fecha"),
  p("O último passo — acompanhar e registrar os resultados — é o que alimenta a próxima reunião mensal. Sem ele, a estrutura vira um processo que roda no vazio: todo mês bem organizado, e nenhum mês melhor que o anterior."),
  p("O que registrar, no mínimo: alcance e melhores conteúdos do mês; presença em cultos e eventos divulgados; o que ficou pronto no prazo e o que atrasou; o que não foi produzido e por quê."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== 7 ===== */
children.push(
  eyebrow("Parte 7"),
  h1("Reunião mensal de alinhamento"),
  p("Reunião de planejamento de 30 a 60 minutos, sempre antes do início do mês. É o momento em que os seis pilares anteriores se encontram. Se ela não acontece, a estrutura inteira volta a funcionar de forma reativa."),

  h2("Quem participa"),
  p("Pastor (ou representante da liderança), gestão da igreja, responsáveis pela mídia, responsável pela produção e gravação, e ao menos um representante por ministério."),

  h2("Pauta — as dez perguntas"),
  num("Qual é a Palavra e o direcionamento do mês?", { ref: "ten" }),
  num("Quais são as campanhas?", { ref: "ten" }),
  num("Quais são os eventos?", { ref: "ten" }),
  num("Quais são as prioridades da igreja?", { ref: "ten" }),
  num("Quais conteúdos precisam ser produzidos?", { ref: "ten" }),
  num("Quem precisa aparecer nas gravações?", { ref: "ten" }),
  num("Qual será a agenda de gravação?", { ref: "ten" }),
  num("Quais materiais cada ministério precisa enviar?", { ref: "ten" }),
  num("Quais são as datas de publicação?", { ref: "ten" }),
  num("O que precisa estar pronto antes do início do mês?", { ref: "ten" }),

  h2("Sugestão de tempo"),
  table([
    ["**Bloco**", "**Perguntas**", "**Tempo**"],
    ["Direção do mês", "1 e 4", "10 min"],
    ["Campanhas e eventos", "2 e 3", "15 min"],
    ["Conteúdo e publicação", "5 e 9", "10 min"],
    ["Gravação", "6 e 7", "10 min"],
    ["Pedidos aos ministérios", "8", "5 min"],
    ["Fechamento", "10", "10 min"],
  ], [4026, 2500, 2500]),

  h2("Abertura da reunião"),
  p("Antes de olhar para o mês que vem, cinco minutos olhando para o mês que passou: o que foi publicado, o que rendeu, o que atrasou, o que não saiu. É esse retorno que impede a estrutura de repetir os mesmos gargalos todo mês."),

  h2("Como a reunião deve terminar"),
  p("Ninguém sai da sala sem que exista:"),
  check("Tema, versículo e direcionamento do mês registrados"),
  check("Todas as campanhas com briefing preenchido e responsável com nome"),
  check("Calendário editorial esboçado, com datas de publicação"),
  check("Datas de gravação marcadas e confirmadas com quem vai aparecer"),
  check("Lista, por ministério, do que cada um precisa enviar e até quando"),
  check("Data da próxima reunião"),
  p("Uma reunião que termina sem datas não terminou — só conversou. O formulário está no Anexo E.", { before: 160 }),
  new Paragraph({ children: [new PageBreak()] }),
);

/* ===== ANEXOS ===== */

function fieldLine(label, width = 40) {
  return p([{ text: label + " ", bold: true }, { text: "_".repeat(width), color: LINE }], { after: 160 });
}

const emptyRows = (n, cols) => Array.from({ length: n }, () => Array(cols).fill(""));

children.push(
  eyebrow("Anexos"),
  h1("Formulários de uso mensal"),
  p("Os seis formulários a seguir são para copiar e preencher a cada mês ou a cada campanha. Podem ser impressos ou transportados para uma planilha compartilhada."),
  new Paragraph({ children: [new PageBreak()] }),
);

/* Anexo A */
children.push(
  eyebrow("Anexo A"),
  h1("Direcionamento do mês"),
  p("Preenchido pelo Pastor e entregue à equipe de mídia até o dia 20 do mês anterior.", { color: SOFT, size: 19 }),
  fieldLine("Mês / ano:", 30),
  h2("Tema principal do mês"),
  p("Uma frase.", { color: SOFT, size: 19, after: 80 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 240 }),
  h2("Versículo-chave"),
  fieldLine("Referência:", 34),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 240 }),
  h2("Direcionamento da série de mensagens"),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 100 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 240 }),
  h2("Temas das pregações"),
  table([
    ["**Data**", "**Culto**", "**Tema da mensagem**", "**Quem ministra**"],
    ...emptyRows(5, 4),
  ], [1300, 1800, 3626, 2300]),
  h2("Frases e conceitos principais"),
  p("As expressões que vão se repetir no púlpito e que a mídia deve amplificar.", { color: SOFT, size: 19, after: 100 }),
  ...[1, 2, 3, 4, 5].map((n) => p([{ text: n + ".  ", bold: true }, { text: L + L.slice(0, 14), color: LINE }], { after: 120 })),
  h2("Datas e cultos especiais"),
  table([["**Data**", "**O que é**", "**Observação**"], ...emptyRows(3, 3)], [1400, 3800, 3826]),
  h2("Prioridade pastoral do mês"),
  p("Se a igreja só puder conquistar uma coisa neste mês, qual é?", { color: SOFT, size: 19, after: 100 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 240 }),
  new Paragraph({ children: [new PageBreak()] }),
);

/* Anexo B */
children.push(
  eyebrow("Anexo B"),
  h1("Briefing de campanha"),
  p("Um preenchimento por campanha. Sem briefing, a campanha não entra no calendário editorial.", { color: SOFT, size: 19 }),
  fieldLine("Nome da campanha:", 30),
  fieldLine("Mês:", 14),
  h2("1. Objetivo"),
  p("O que essa campanha precisa provocar? Presença, inscrição, doação, conscientização, mobilização.", { color: SOFT, size: 19, after: 80 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 200 }),
  h2("2. Público"),
  p("Membros, jovens, famílias, crianças, comunidade externa, visitantes.", { color: SOFT, size: 19, after: 80 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 200 }),
  h2("3. Mensagem"),
  p("O que a pessoa precisa entender em uma frase.", { color: SOFT, size: 19, after: 80 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 200 }),
  h2("4. Período"),
  table([
    ["**Etapa**", "**Data**"],
    ["Início da divulgação", ""],
    ["Pico da divulgação", ""],
    ["Data do evento / ação", ""],
    ["Pós (registro e agradecimento)", ""],
  ], [5526, 3500]),
  h2("5. Formatos"),
  table([
    ["☐ Reels", "☐ Carrossel", "☐ Stories"],
    ["☐ Card de feed", "☐ Vídeo-convite", "☐ Banner / telão"],
    ["☐ Material impresso", "☐ Aviso no culto", "☐ Grupos de WhatsApp"],
  ], [3009, 3009, 3008], { header: false }),
  h2("6. Responsável"),
  fieldLine("Nome:", 30),
  fieldLine("Ministério / setor:", 24),
  fieldLine("Contato:", 28),
  h2("Informações que a mídia precisa receber"),
  check("Data, horário e local exatos"),
  check("Nome oficial da campanha, escrito como deve aparecer na arte"),
  check("Preletor ou convidado, se houver"),
  check("Valor e forma de inscrição, se houver"),
  check("Fotos ou vídeos de edições anteriores"),
  check("Nome de quem vai gravar o convite"),
  h2("Materiais a serem produzidos"),
  table([
    ["**Peça**", "**Formato**", "**Entrega**", "**Publicação**", "**Status**"],
    ...emptyRows(4, 5),
  ], [2626, 1900, 1500, 1500, 1500]),
  h2("Como saberemos que deu certo"),
  p("Meta concreta: número de presentes, inscrições, alcance, doações.", { color: SOFT, size: 19, after: 80 }),
  p([{ text: L + L.slice(0, 20), color: LINE }], { after: 240 }),
  new Paragraph({ children: [new PageBreak()] }),
);

/* Anexo C */
children.push(
  eyebrow("Anexo C"),
  h1("Calendário editorial"),
  p("Nenhum item entra sem origem do material e responsável. Status: ideia → gravado → em edição → aprovado → publicado.", { color: SOFT, size: 19 }),
  fieldLine("Mês / ano:", 22),
  fieldLine("Tema do mês:", 34),
);
["Semana 1", "Semana 2", "Semana 3", "Semana 4"].forEach((s) => {
  children.push(
    h2(s),
    table([
      ["**Data**", "**Canal**", "**Tipo**", "**Tema / gancho**", "**Origem**", "**Resp.**", "**Status**"],
      ...emptyRows(4, 7),
    ], [900, 1200, 1300, 2226, 1400, 1000, 1000]),
  );
});
children.push(
  h2("Termômetro do mês"),
  table([
    ["**Eixo**", "**Meta**", "**Real**"],
    ["Palavra e ensino", "~40%", ""],
    ["Campanhas e convites", "~25%", ""],
    ["Conexão e bastidores", "~20%", ""],
    ["Testemunhos e ministérios", "~15%", ""],
  ], [5026, 2000, 2000]),
  h2("Fechamento do mês"),
  table([
    ["**Indicador**", "**Resultado**"],
    ["Conteúdos planejados", ""],
    ["Conteúdos publicados", ""],
    ["Publicados no prazo", ""],
    ["Melhor conteúdo do mês", ""],
    ["O que não saiu e por quê", ""],
  ], [4026, 5000]),
  new Paragraph({ children: [new PageBreak()] }),
);

/* Anexo D */
children.push(
  eyebrow("Anexo D"),
  h1("Agenda de gravação"),
  p("Fechar e enviar até o dia 28 do mês anterior, para que as datas já fiquem reservadas.", { color: SOFT, size: 19 }),
  fieldLine("Mês / ano:", 22),
  fieldLine("Equipe / empresa responsável:", 24),
);
[
  ["Semana 1 — Base do mês", ["Palavra do mês", "Conteúdos com o Pastor", "Convites de culto", "Conteúdos institucionais"]],
  ["Semana 2 — Campanhas e pessoas", ["Campanhas do mês", "Conteúdos dos ministérios", "Testemunhos"]],
  ["Semana 3 — Conexão e o que vem", ["Conteúdos de conexão", "Conteúdos de próximos eventos"]],
  ["Semana 4 — Antecipação", ["Conteúdos do mês seguinte", "Captação de materiais adicionais"]],
].forEach(([titulo, itens]) => {
  children.push(
    h2(titulo),
    p([{ text: "Data: ", bold: true }, { text: "________", color: LINE },
       { text: "   Horário: ", bold: true }, { text: "________", color: LINE },
       { text: "   Local: ", bold: true }, { text: "______________________", color: LINE }], { after: 120 }),
    table([
      ["**O que gravar**", "**Quem aparece**", "**Formato**", "**Roteiro**", "**Captado**"],
      ...itens.map((i) => [i, "", "", "☐", "☐"]),
    ], [3126, 2400, 1500, 1000, 1000]),
  );
});
children.push(
  h2("Checklist de cada diária"),
  check("Roteiro ou tópicos escritos e enviados a quem vai falar"),
  check("Lista de takes com quantidade e formato"),
  check("Local reservado e confirmado"),
  check("Presença confirmada de quem vai aparecer"),
  check("Equipamento checado (bateria, cartão, áudio, luz)"),
  check("Figurino avisado, quando houver identidade visual do mês"),
  h2("Registro pós-gravação"),
  table([
    ["**Diária**", "**Captado**", "**Não captado (e por quê)**", "**Prazo da edição**"],
    ["Semana 1", "", "", ""],
    ["Semana 2", "", "", ""],
    ["Semana 3", "", "", ""],
    ["Semana 4", "", "", ""],
  ], [1500, 2500, 3226, 1800]),
  new Paragraph({ children: [new PageBreak()] }),
);

/* Anexo E */
children.push(
  eyebrow("Anexo E"),
  h1("Pauta da reunião mensal"),
  fieldLine("Mês / ano:", 22),
  fieldLine("Data:", 16),
  fieldLine("Presentes:", 40),

  h2("Abertura — o mês que passou"),
  table([
    ["**O que foi publicado**", "**O que rendeu**", "**O que atrasou**", "**O que não saiu**"],
    ["", "", "", ""],
  ], [2400, 2200, 2200, 2226]),

  h2("1. Qual é a Palavra e o direcionamento do mês?"),
  fieldLine("Tema:", 40),
  fieldLine("Versículo-chave:", 34),
  fieldLine("Direcionamento:", 34),

  h2("2. Quais são as campanhas?"),
  table([["**Campanha**", "**Período**", "**Responsável**", "**Briefing**"], ...emptyRows(3, 4)], [3126, 2000, 2400, 1500]),

  h2("3. Quais são os eventos?"),
  table([["**Evento**", "**Data**", "**Local**", "**Responsável**"], ...emptyRows(3, 4)], [3126, 1600, 2000, 2300]),

  h2("4. Quais são as prioridades da igreja?"),
  ...[1, 2, 3].map((n) => p([{ text: n + ".  ", bold: true }, { text: L + L.slice(0, 14), color: LINE }], { after: 120 })),

  h2("5. Quais conteúdos precisam ser produzidos?"),
  table([["**Conteúdo**", "**Tipo**", "**Para quando**"], ...emptyRows(3, 3)], [4526, 2500, 2000]),

  h2("6. Quem precisa aparecer nas gravações?"),
  table([["**Pessoa**", "**Em quê**", "**Data combinada**", "**Confirmou**"], ...emptyRows(3, 4)], [2400, 3126, 2000, 1500]),

  h2("7. Qual será a agenda de gravação?"),
  table([
    ["**Semana**", "**Data**", "**Horário**", "**Local**", "**O que grava**"],
    ["1", "", "", "", ""], ["2", "", "", "", ""], ["3", "", "", "", ""], ["4", "", "", "", ""],
  ], [1300, 1400, 1400, 2000, 2926]),

  h2("8. Quais materiais cada ministério precisa enviar?"),
  table([["**Ministério**", "**O que enviar**", "**Até quando**", "**Responsável**"], ...emptyRows(4, 4)], [2200, 3326, 1700, 1800]),

  h2("9. Quais são as datas de publicação?"),
  fieldLine("Primeira publicação do mês:", 24),
  fieldLine("Publicações-chave (campanhas):", 22),

  h2("10. O que precisa estar pronto antes do início do mês?"),
  table([["**Item**", "**Responsável**", "**Prazo**", "**Pronto**"], ...emptyRows(4, 4)], [4026, 2500, 1500, 1000]),

  h2("Fechamento"),
  check("Tema, versículo e direcionamento registrados"),
  check("Todas as campanhas com briefing e responsável com nome"),
  check("Calendário editorial esboçado com datas"),
  check("Datas de gravação marcadas e confirmadas"),
  check("Pedidos por ministério definidos com prazo"),
  spacer(80),
  fieldLine("Próxima reunião:", 24),
  fieldLine("Ata registrada por:", 24),
  new Paragraph({ children: [new PageBreak()] }),
);

/* Anexo F */
children.push(
  eyebrow("Anexo F"),
  h1("Checklist de fechamento do mês"),
  p("Rodar na última semana do mês anterior. Enquanto houver item em aberto, o mês não está pronto para começar.", { color: SOFT, size: 19 }),
  fieldLine("Mês / ano:", 22),

  h2("Pilar 1 — Palavra do mês"),
  check("Tema principal definido"),
  check("Versículo-chave definido"),
  check("Direcionamento da série registrado"),
  check("Temas das pregações, ao menos das duas primeiras semanas"),
  check("Frases e conceitos principais listados"),
  check("Datas e cultos especiais informados"),

  h2("Pilar 2 — Campanhas"),
  check("Todas as campanhas do mês listadas"),
  check("Cada campanha com briefing preenchido"),
  check("Cada campanha com responsável com nome"),
  check("Antecedência de divulgação respeitada em todas"),
  check("Conflitos de data resolvidos"),

  h2("Pilar 3 — Conteúdo"),
  check("Calendário editorial montado até o fim do mês"),
  check("Todo item com data, canal, tipo e responsável"),
  check("Todo item com origem de material definida"),
  check("Distribuição por tipo conferida no termômetro"),
  check("Identidade visual do mês definida (cores, fontes, template)"),

  h2("Pilar 4 — Gravação"),
  check("Quatro diárias marcadas"),
  check("Datas confirmadas com a equipe ou empresa de gravação"),
  check("Presença confirmada de quem vai aparecer"),
  check("Roteiros escritos para a Semana 1"),
  check("Locais reservados"),

  h2("Pilar 5 — Grupo de comunicação"),
  check("Grupo com todos os líderes e responsáveis"),
  check("Pedidos por ministério enviados no grupo, com prazo"),
  check("Pasta do mês criada no banco de material"),

  h2("Pilar 6 — Fluxo"),
  check("Cada elo sabe o que entrega e até quando"),
  check("Resultados do mês anterior registrados"),

  h2("Pilar 7 — Reunião"),
  check("Reunião de alinhamento realizada"),
  check("Ata preenchida e compartilhada no grupo"),
  check("Data da próxima reunião marcada"),

  h2("Pronto para o mês começar?"),
  fieldLine("Itens em aberto:", 26),
  fieldLine("Bloqueios:", 34),
  fieldLine("Responsável por destravar:", 20),
  fieldLine("Prazo:", 20),
);

/* ---------- montagem ---------- */

const doc = new Document({
  creator: "Igreja Embaixada",
  title: "Estrutura de Mídia — Igreja Embaixada",
  description: "Modelo de operação para uma comunicação planejada",
  styles: {
    default: {
      document: {
        run: { font: "Calibri", size: 21, color: INK },
        paragraph: { spacing: { line: 288 } },
      },
      heading1: { run: { font: "Calibri", bold: true, color: INK } },
      heading2: { run: { font: "Calibri", bold: true, color: ACCENT } },
    },
  },
  numbering: {
    config: [
      {
        reference: "dots",
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 340, hanging: 220 } }, run: { color: ACCENT } } },
          { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 680, hanging: 220 } }, run: { color: ACCENT } } },
        ],
      },
      ...["steps", "rules", "ten"].map((ref) => ({
        reference: ref,
        levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 380, hanging: 380 } }, run: { color: ACCENT, bold: true } } },
        ],
      })),
    ],
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 200 },
              children: [
                new TextRun({ text: "Estrutura de Mídia · Igreja Embaixada · ", size: 16, color: SOFT }),
                new TextRun({ children: [PageNumber.CURRENT], size: 16, color: SOFT }),
              ],
            }),
          ],
        }),
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(process.argv[2] || "Estrutura-de-Midia-Igreja-Embaixada.docx", buf);
  console.log("ok:", buf.length, "bytes");
});
