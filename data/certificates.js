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
    id: "bootcamp-tecnologia-dio-bradesco",
    title: "Bootcamp de Tecnologia",
    type: "Formação complementar",
    institution: "DIO + Bradesco",
    status: "Em andamento",
    description: "Conclusão ainda não confirmada."
  },
  {
    id: "engenharia-de-prompts",
    title: "Certificação inicial em Engenharia de Prompts",
    type: "Certificação",
    status: "Nível inicial",
    description:
      "Certificação inicial na área de engenharia de prompts. Instituição, data e documentos serão adicionados quando confirmados."
  }
];
