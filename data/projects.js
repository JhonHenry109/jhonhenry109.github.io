/*
 * Projetos do portfólio.
 * ---------------------------------------------------------------------------
 * Para adicionar um projeto: copie um bloco { ... }, cole no final da lista,
 * troque o "id" por um valor único e preencha os campos que quiser.
 * Campos opcionais podem ser omitidos ou deixados como "" / [] / null.
 * Campos vazios não geram espaços vazios, botões ou links quebrados.
 *
 * Campos:
 *   id            (obrigatório) identificador único, sem espaços nem acentos
 *   title         (obrigatório) nome do projeto
 *   category      categoria curta (ex.: "Desenvolvimento web")
 *   status        situação atual (ex.: "Disponível online")
 *   year          ano ou período (ex.: "2026")
 *   summary       resumo curto exibido no cartão
 *   objective     objetivo do projeto (nos detalhes)
 *   description   texto ou lista de parágrafos (nos detalhes)
 *   technologies  lista de tecnologias/ferramentas
 *   contribution  texto ou lista: o que João fez
 *   aiContribution texto ou lista: o que a IA fez (deixe vazio se não se aplicar)
 *   result        texto ou lista: resultado alcançado (nos detalhes)
 *   highlights    lista de números/frases curtas exibidos no cartão
 *   image         caminho da imagem (ex.: "assets/images/meu-projeto.webp")
 *   imageAlt      texto alternativo da imagem (obrigatório se houver imagem)
 *   imageCaption  legenda da imagem (ex.: "Captura de tela real da aplicação.")
 *   video         { src, poster, width, height, type, caption, note }
 *                 o vídeo só carrega quando o visitante aperta "reproduzir"
 *   demoUrl       link para abrir o projeto (ex.: aplicação online)
 *   demoLabel     texto do botão de demonstração (padrão: "Abrir projeto")
 *   repositoryUrl link do repositório (opcional)
 *   links         lista extra de links: [{ "label": "...", "href": "..." }]
 *   layout        "app" para aplicativos com capa e link direto para o GitHub
 *   featured      true coloca o projeto em destaque (cartão maior)
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: "projeto-45",
    title: "Projeto 45 — Automação audiovisual assistida por IA",
    category: "Audiovisual e automação",
    status: "Produção concluída",
    year: "2026",
    featured: true,
    highlights: ["104 cenas", "≈ 26 min", "36 missões"],
    summary:
      "Documentário “Quando os jogos ficaram tão caros?”: 104 cenas e cerca de 26 minutos produzidos em 36 missões, com roteiro e direção de João e scripts, animações e validações apoiados por IA.",
    objective:
      "Produzir um documentário de cerca de 26 minutos sobre a escalada dos preços dos jogos, em um fluxo de trabalho colaborativo entre João e ferramentas de IA, com documentação e validação técnica em cada etapa.",
    description: [
      "Projeto pessoal de produção documental e de experimentação de fluxos de trabalho assistidos por inteligência artificial. O documentário foi construído por etapas: pesquisa e roteiro, narração, produção 2D e 3D no Blender, montagem, tratamento de áudio no FFmpeg e revisão a cada versão.",
      "Cada missão de produção gerou registros, pontos de controle e critérios de validação. O acervo do projeto inclui bibliotecas reutilizáveis, scripts de automação e documentação que permitem retomar ou corrigir qualquer parte do processo."
    ],
    technologies: ["ChatGPT", "Freebuff", "Blender", "Python", "FFmpeg"],
    contribution: [
      "Definição dos objetivos e do tema do documentário",
      "Desenvolvimento da narrativa e do roteiro",
      "Gravação da narração",
      "Preparação dos materiais e das gravações próprias",
      "Direção criativa",
      "Coordenação do processo colaborativo",
      "Avaliação das entregas, identificação de problemas e pedido de correções",
      "Aprovação de cada etapa"
    ],
    aiContribution: [
      "Planejamento das missões e elaboração de instruções",
      "Desenvolvimento de scripts e automações em Python",
      "Produção audiovisual e animação no Blender",
      "Integração das ferramentas e dos materiais",
      "Validação técnica e controle de qualidade das entregas",
      "Documentação do processo"
    ],
    result: [
      "104 cenas produzidas",
      "Aproximadamente 26 minutos de conteúdo",
      "36 missões de produção audiovisual",
      "Bibliotecas reutilizáveis, documentação e controle de versões"
    ],
    video: {
      src: "assets/media/projeto45-preview.mp4",
      poster: "assets/images/projeto45-poster.webp",
      width: 1280,
      height: 720,
      type: "video/mp4",
      caption: "Amostra visual de uma etapa da produção do Projeto 45.",
      note: "Trechos da prévia de trabalho v30 (18 s, sem áudio). Não correspondem à versão definitiva do documentário."
    }
  },
  {
    id: "jh-studio",
    title: "JH Studio",
    category: "Produção audiovisual",
    layout: "app",
    summary:
      "Organiza cenas, roteiros e versões de uma produção. Mostra o que já foi renderizado e avisa quando falta um arquivo.",
    objective: "Retomar uma produção de vídeo sabendo qual foi a última versão de cada cena.",
    description: "O painel reúne o inventário de mídia, o andamento das cenas e os pontos de retomada. A equipe pode conferir a integridade dos arquivos e gerar relatórios do projeto.",
    technologies: ["Python", "Flask", "SQLite"],
    contribution: "Defini o fluxo de produção e os requisitos para organizar arquivos, acompanhar cenas e recuperar o contexto de trabalho.",
    aiContribution: "A IA implementou a aplicação local, as verificações de integridade, os testes e a documentação.",
    result: "O projeto demonstrativo permite acompanhar as etapas de um documentário fictício, do roteiro à renderização.",
    image: "assets/images/jh-studio.webp",
    imageAlt: "Painel do JH Studio com o progresso das cenas e o inventário de mídia de um documentário fictício.",
    repositoryUrl: "https://github.com/JhonHenry109/Projeto-JH-Studio"
  },
  {
    id: "jh-bridge",
    title: "JH Bridge",
    category: "Gestão financeira",
    layout: "app",
    summary:
      "Mostra quanto um pequeno negócio vendeu, gastou e teve de resultado no mês. Permite comparar períodos e simular cenários.",
    objective: "Ajudar pequenos negócios a entender as contas do mês e planejar os próximos passos.",
    description: "A partir de lançamentos, planilhas e PDFs, o aplicativo calcula indicadores e sinaliza dados que precisam de revisão. Cada empresa tem seus próprios registros no computador.",
    technologies: ["Python", "PySide6", "SQLite"],
    contribution: "Defini as perguntas que o painel deveria responder, avaliei a interface e orientei a revisão dos seletores de empresa e período.",
    aiContribution: "A IA implementou a interface, os cálculos e a importação de documentos. Também executou os testes e preparou a distribuição para Windows.",
    result: "A demonstração do Mercado Oliveira permite explorar os indicadores e testar decisões com dados fictícios.",
    image: "assets/images/jh-bridge.webp",
    imageAlt: "Painel do JH Bridge com faturamento, gastos e resultado mensal do Mercado Oliveira, empresa fictícia.",
    repositoryUrl: "https://github.com/JhonHenry109/JH-Bridge"
  },
  {
    id: "jh-diagnostics",
    title: "JH Diagnostics",
    category: "Diagnóstico de PCs",
    layout: "app",
    summary:
      "Monitora o computador e explica possíveis causas de lentidão. Orienta a investigação passo a passo sem alterar o Windows.",
    objective: "Ajudar a investigar sintomas como uso elevado de memória com base em medições do próprio computador.",
    description: "O aplicativo reúne as evidências de cada alerta e propõe verificações. O usuário pode comparar as medições antes e depois de uma ação e registrar o resultado.",
    technologies: ["Python", "Flask", "psutil"],
    contribution: "Defini o escopo do diagnóstico, a abordagem de leitura dos dados e a necessidade de explicar os alertas sem fazer alterações automáticas.",
    aiContribution: "A IA implementou a coleta local, as regras de diagnóstico e os guias de resolução, além dos testes e da documentação.",
    result: "O modo de demonstração permite investigar situações fictícias sem coletar dados reais do computador.",
    image: "assets/images/jh-diagnostics.webp",
    imageAlt: "Central do JH Diagnostics com alertas de uso de memória em uma simulação.",
    repositoryUrl: "https://github.com/JhonHenry109/Projeto-JH-Diagnostics"
  },
  {
    id: "calculadora-web",
    title: "Calculadora Web",
    category: "Desenvolvimento web",
    status: "Disponível online",
    featured: false,
    summary:
      "Aplicação web de calculadora com as quatro operações básicas, apagar e limpar. Feita em HTML, CSS e JavaScript e hospedada gratuitamente no Netlify.",
    objective:
      "Praticar desenvolvimento web com uma calculadora funcional que pudesse ser usada direto no navegador e publicada gratuitamente.",
    description: [
      "A interface tem um visor e botões para os algarismos, ponto decimal, as quatro operações, apagar o último caractere e limpar o visor. As contas são calculadas no próprio navegador, sem servidor e sem banco de dados.",
      "O código está publicado como site estático no Netlify, no endereço do botão “Abrir a calculadora”."
    ],
    technologies: ["HTML", "CSS", "JavaScript"],
    contribution: [
      "Projeto pessoal: definição da funcionalidade, construção da interface e publicação no Netlify"
    ],
    result:
      "Calculadora funcional disponível online, entre as quatro operações básicas, apagar e limpar.",
    image: "assets/images/calculadora-preview.webp",
    imageAlt:
      "Captura de tela real da Calculadora Web: teclado numérico escuro sobre fundo em degradê do preto ao vermelho.",
    imageCaption: "Captura de tela real da aplicação.",
    demoUrl:
      "https://65ada633447215bd424434fc--fascinating-pothos-b5d854.netlify.app/",
    demoLabel: "Abrir a calculadora"
  },
  {
    id: "portfolio-profissional",
    title: "Portfólio profissional",
    category: "Desenvolvimento web e documentação",
    status: "Disponível online",
    year: "2026",
    featured: false,
    highlights: ["1 página", "Sem frameworks", "Dados em data/"],
    summary:
      "Este site: uma página única, leve e responsiva, feita em HTML, CSS e JavaScript sem frameworks, com projetos e certificados gerados a partir de arquivos de dados.",
    objective:
      "Apresentar formação, competências e projetos de forma clara, com um site leve, acessível, fácil de manter e documentado.",
    description: [
      "Site estático com HTML semântico, CSS com variáveis e JavaScript sem dependências externas. Os projetos e os certificados ficam nos arquivos data/projects.js e data/certificates.js, então adicionar um item não exige editar o HTML.",
      "O projeto foi desenvolvido em colaboração com IA e inclui documentação técnica: arquitetura, guia de manutenção, decisões e registro de testes."
    ],
    technologies: ["HTML", "CSS", "JavaScript", "FFmpeg", "Python (ferramentas locais)"],
    contribution: [
      "Definição do objetivo e do conteúdo do portfólio",
      "Fornecimento das informações profissionais e dos projetos",
      "Seleção da prévia v30 e autorização dos materiais usados na amostra visual",
      "Avaliação e aprovação das entregas (em andamento)"
    ],
    aiContribution: [
      "Planejamento da estrutura e da direção visual",
      "Implementação de HTML, CSS e JavaScript",
      "Criação da amostra visual e do pôster a partir da prévia v30",
      "Documentação técnica e testes no navegador"
    ],
    result: [
      "Página única responsiva, sem frameworks nem dependências externas",
      "Projetos e certificados mantidos por arquivos de dados",
      "Documentação técnica na pasta docs/"
    ],
    image: "assets/images/portfolio-preview.webp",
    imageAlt:
      "Captura de tela real deste portfólio: cabeçalho com as iniciais JV, apresentação de João Victor e cartão de resumo profissional.",
    imageCaption: "Captura de tela real desta página.",
    links: [
      { label: "Ver o código do portfólio", href: "https://github.com/JhonHenry109/jhonhenry109.github.io" }
    ]
  }
];
