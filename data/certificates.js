/*
 * Formação e certificados.
 * ---------------------------------------------------------------------------
 * Para adicionar um item: copie um bloco { ... }, cole no final da lista,
 * troque o "id" por um valor único e preencha somente os campos confirmados.
 *
 * Campos:
 *   id              (obrigatório) identificador único
 *   title           (obrigatório) nome do curso, graduação ou certificação
 *   type            tipo (ex.: "Graduação", "Formação complementar", "Certificação")
 *   institution     instituição (opcional)
 *   status          situação (ex.: "Em andamento", "Concluído")
 *   date            data ou período (opcional, ex.: "2026")
 *   description     texto curto (opcional)
 *   image           imagem do certificado (opcional)
 *   imageAlt        texto alternativo da imagem
 *   pdfUrl          link para o PDF (opcional; só crie o botão se o arquivo existir)
 *   verificationUrl link de verificação (opcional)
 *
 * Nunca crie certificados, datas, cargas horárias ou links de verificação que
 * não existam. Campos vazios não geram elementos na página.
 */
window.PORTFOLIO_CERTIFICATES = [
  {
    id: "engenharia-computacao-univesp",
    title: "Engenharia da Computação",
    type: "Graduação",
    institution: "UNIVESP",
    status: "Em andamento",
    description:
      "Graduação em andamento. É a base da minha formação em programação, matemática, sistemas e engenharia."
  },
  {
    "id": "bootcamp-genai-dados-cyber",
    "title": "Bootcamp Bradesco — GenAI, Dados & Cyber",
    "type": "Formação complementar",
    "institution": "DIO",
    "status": "Em andamento",
    "description": "4 cursos concluídos · 5 horas certificadas em junho de 2026."
  },
  {
    "id": "boas-vindas",
    "title": "Boas vindas ao Bootcamp Bradesco - GenAI, Dados & Cyber",
    "type": "Curso",
    "institution": "DIO · Bootcamp Bradesco",
    "status": "Concluído",
    "date": "11/06/2026",
    "hours": "1 h",
    "pdfUrl": "assets/certificados/boas-vindas.pdf"
  },
  {
    "id": "ia-moderna",
    "title": "Fundamentos da IA Moderna: Machine Learning, LLMs, IA Generativa e Agentes",
    "type": "Curso",
    "institution": "DIO · Bootcamp Bradesco",
    "status": "Concluído",
    "date": "11/06/2026",
    "hours": "2 h",
    "pdfUrl": "assets/certificados/ia-moderna.pdf"
  },
  {
    "id": "modelos-de-linguagem",
    "title": "Fundamentos de Modelos de Linguagem de Grande Escala",
    "type": "Curso",
    "institution": "DIO · Bootcamp Bradesco",
    "status": "Concluído",
    "date": "14/06/2026",
    "hours": "1 h",
    "pdfUrl": "assets/certificados/modelos-de-linguagem.pdf"
  },
  {
    "id": "engenharia-de-prompts",
    "title": "Introdução à Engenharia de Prompts",
    "type": "Curso",
    "institution": "DIO · Bootcamp Bradesco",
    "status": "Concluído",
    "date": "16/06/2026",
    "hours": "1 h",
    "pdfUrl": "assets/certificados/engenharia-de-prompts.pdf"
  }
];
