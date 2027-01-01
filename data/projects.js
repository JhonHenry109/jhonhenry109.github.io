// Ordem de leitura. Os quatro primeiros itens compõem o mapa.
// Campos opcionais e roteiro de manutenção em docs/jh-universal-production/README.md.
window.PORTFOLIO_PROJECTS = [
  {
    "id": "jh-diagnostics",
    "title": "JH Diagnostics",
    "category": "Diagnóstico de PCs",
    "layout": "app",
    "summary": "Reúne medições do computador e explica possíveis causas de lentidão no Windows.",
    "objective": "Ajudar a investigar sintomas como uso elevado de memória com base em medições do próprio computador.",
    "description": "A coleta local alimenta regras que ligam alertas a hipóteses e guias de verificação. O programa permite comparar medições antes e depois de uma ação e registrar o resultado. A partir da versão 1.2.0, a leitura avançada de temperatura pode solicitar permissão do Windows para usar um leitor auxiliar temporário. Na versão 1.5.1, a interface usa a nova logo JH Diagnostics e reúne um contrato único de métricas, diagnóstico com hipóteses e confiança qualitativa, caixa-preta com histórico e Modo Gamer.",
    "technologies": [
      "Python",
      "Flask",
      "psutil"
    ],
    "contribution": "Defini o escopo do diagnóstico, a abordagem de leitura dos dados e a necessidade de explicar os alertas sem fazer alterações automáticas.",
    "aiContribution": "A IA implementou a coleta local, as regras de diagnóstico e os guias de resolução, além dos testes e da documentação.",
    "result": "O modo de demonstração permite investigar situações fictícias sem coletar dados reais do computador. A caixa-preta guarda métricas agregadas e permite comparar períodos e exportar um relato anonimizado.",
    "image": "assets/images/jh-diagnostics.webp",
    "imageWidth": 1200,
    "imageHeight": 1700,
    "imageAlt": "Central de diagnóstico em modo de demonstração com alerta de pressão elevada de memória e a nova logo JH Diagnostics.",
    "repositoryUrl": "https://github.com/JhonHenry109/Projeto-JH-Diagnostics",
    "demoUrl": "https://github.com/JhonHenry109/Projeto-JH-Diagnostics/releases/tag/v1.5.1",
    "demoLabel": "Baixar para Windows",
    "version": "1.5.1",
    "relation": "Assim como o Bridge, transforma dados locais em perguntas que orientam a investigação.",
    "status": "Aplicativo local",
    "steps": [
      [
        "Memória",
        "Se a memória fica cheia, a central aponta os processos com maior consumo e sugere uma verificação. É possível comparar o uso antes e depois."
      ],
      [
        "CPU",
        "Uso do processador e temperatura são leituras distintas. A temperatura da CPU depende do leitor avançado opcional e da autorização do usuário."
      ],
      [
        "GPU",
        "A leitura padrão pode mostrar a temperatura do núcleo. Os sensores disponíveis variam entre placas. Um traço indica que faltam dados confiáveis."
      ]
    ],
    "imageCaption": "Central de diagnóstico · captura real da demonstração com dados fictícios na versão 1.5.1, com a nova logo JH Diagnostics.",
    "change": "A versão 1.5.1 atualiza a marca com a nova logo e conclui o GATE 3: contrato de 18 métricas, diagnóstico com hipótese e confiança qualitativa, caixa-preta com histórico, Modo Gamer e importação do banco 1.2.0.",
    "preview": "assets/images/diagnostics-720.webp"
  },
  {
    "id": "jh-studio",
    "title": "JH Studio",
    "category": "Produção audiovisual",
    "layout": "app",
    "summary": "Organiza cenas, roteiros e versões de uma produção. Mostra o que já foi renderizado e avisa quando falta um arquivo.",
    "objective": "Retomar uma produção de vídeo sabendo qual foi a última versão de cada cena.",
    "description": "O painel reúne o inventário de mídia, o andamento das cenas e os pontos de retomada. A equipe pode conferir a integridade dos arquivos e gerar relatórios do projeto.",
    "technologies": [
      "Python",
      "Flask",
      "SQLite"
    ],
    "contribution": "Defini o fluxo de produção e os requisitos para organizar arquivos, acompanhar cenas e recuperar o contexto de trabalho.",
    "aiContribution": "A IA implementou a aplicação local, as verificações de integridade, os testes e a documentação.",
    "result": "O projeto demonstrativo permite acompanhar as etapas de um documentário fictício, do roteiro à renderização.",
    "image": "assets/images/jh-studio.webp",
    "imageAlt": "Painel do JH Studio com o progresso das cenas e o inventário de mídia de um documentário fictício.",
    "repositoryUrl": "https://github.com/JhonHenry109/Projeto-JH-Studio",
    "version": "1.1.0",
    "relation": "Os pontos de retomada também fazem parte do método que usei neste portfólio.",
    "status": "Aplicativo local",
    "imageCaption": "Visão geral do Studio · captura real do documentário fictício Última Sessão.",
    "steps": [
      [
        "Roteiro",
        "O texto organiza as ideias antes de virarem cenas. O Studio reúne roteiro e legendas no mesmo projeto."
      ],
      [
        "Cenas",
        "Ao inserir uma cena, o Studio sugere um código disponível e o início a partir da cena anterior."
      ],
      [
        "Arquivos",
        "Posso vincular a mídia depois. O inventário ajuda a localizar arquivos e a conferir o que está faltando."
      ],
      [
        "Versões",
        "Os registros de versão e os pontos de retomada mostram em que estado a produção ficou."
      ],
      [
        "Renderização",
        "O painel acompanha renderizações e validações. O relatório indica quais verificações tinham dados disponíveis."
      ],
      [
        "Entrega",
        "Na entrega, confiro as versões renderizadas e o relatório de validação. A publicação do vídeo é uma decisão minha."
      ]
    ],
    "change": "Para reduzir dúvidas ao inserir cenas, o Studio sugere um código livre e o início a partir da cena anterior. Os arquivos podem ser associados mais tarde."
  },
  {
    "id": "jh-bridge",
    "title": "JH Bridge",
    "category": "Gestão financeira",
    "layout": "app",
    "summary": "Organize as contas no Windows e acompanhe o mês no Android. O celular recebe o painel do negócio e envia fotos e documentos para conferência no computador.",
    "objective": "Ajudar quem administra um pequeno negócio a conferir gastos e entender o resultado do mês.",
    "description": "O Windows calcula os resultados e mantém a base local. Após o pareamento por QR e a confirmação dos códigos, a sincronização incremental envia apenas os blocos alterados. O Android protege a última consulta para leitura offline e guarda o destino dos documentos na fila. Só os lançamentos confirmados no PC entram nos indicadores.",
    "technologies": [
      "Python",
      "PySide6",
      "SQLite",
      "Pillow",
      "OCR do Windows",
      "Java",
      "Android SDK",
      "ZXing",
      "TLS 1.3",
      "Android Keystore",
      "DPAPI"
    ],
    "contribution": "Defini as perguntas do painel e propus a leitura de fotos, a consulta por negócio e mês no celular e a reconexão sem repetir o pareamento.",
    "aiContribution": "A IA implementou os aplicativos, os cálculos, as animações e o canal de sincronização. Também executou os testes e preparou os pacotes para Windows e Android.",
    "result": "Na prévia 0.3.1-alpha, 152 testes do Windows e 15 testes de interface Android passaram com dados fictícios. No emulador Android 11, o celular leu um QR de teste, mudou de negócio e mês, guardou um documento offline e recebeu um único recibo após reconectar. A revogação bloqueou a próxima consulta. A câmera em telefone físico e a VPN entre redes reais ainda precisam de validação.",
    "image": "assets/images/jh-bridge.webp",
    "imageWidth": 1366,
    "imageHeight": 820,
    "imageAlt": "Painel do Mercado Oliveira com faturamento de R$ 4.000, gastos de R$ 3.600 e resultado estimado de R$ 400.",
    "imageCaption": "Meu negócio · painel do Mercado Oliveira, empresa fictícia.",
    "scan": {
      "image": "assets/images/jh-bridge-leitura.webp",
      "imageWidth": 1020,
      "imageHeight": 706,
      "imageAlt": "Recibo fictício de R$ 124,90 ao lado do texto editável reconhecido pelo Windows.",
      "imageCaption": "Digitalizar foto · confira o texto antes de registrar o documento ou exportar o PDF."
    },
    "video": {
      "src": "assets/media/jh-bridge-02.mp4",
      "poster": "assets/images/jh-bridge.webp",
      "width": 1280,
      "height": 780,
      "caption": "Do recibo ao histórico · 12 segundos, sem áudio.",
      "transcript": "A abertura desenha a ponte. O painel apresenta as vendas e os gastos da empresa fictícia Mercado Oliveira. Em Documentos, a foto de um recibo aparece ao lado do texto reconhecido, com total de R$ 124,90. O registro passa a oferecer a opção Ver texto. Os indicadores permanecem iguais."
    },
    "repositoryUrl": "https://github.com/JhonHenry109/JH-Bridge/tree/v0.3.1-alpha",
    "demoUrl": "https://github.com/JhonHenry109/JH-Bridge/releases/download/v0.3.1-alpha/JH-Bridge-v0.3.1-alpha-Windows-x64.zip",
    "demoLabel": "Windows x64 · ZIP",
    "version": "0.3.1-alpha",
    "relation": "Assim como o Diagnostics, mantém a origem dos dados visível para quem precisa tomar uma decisão.",
    "status": "Prévia para Windows e Android",
    "steps": [
      [
        "Empresa",
        "Escolha uma empresa fictícia para ver como o Bridge organiza as contas de um mês."
      ],
      [
        "Registros",
        "No aplicativo, você pode digitar lançamentos, importar planilhas e PDFs ou arrastar uma foto de um recibo para Documentos."
      ],
      [
        "Revisão",
        "Confira datas e valores antes de lançar. A simulação abaixo mostra a diferença entre entradas e saídas da empresa escolhida."
      ]
    ],
    "roadmap": "A simulação usa dados fictícios. Para atualizar o celular, mantenha o Bridge aberto no PC. O acesso de longe exige VPN privada. O APK é assinado. O Windows pode alertar sobre editor desconhecido no executável.",
    "change": "Agora é possível escolher o negócio e o mês no Android e trocar de empresa no PC sem perder a conexão. O envio de documentos pode ser liberado em um celular já salvo.",
    "samples": [
      [
        "Oficina Horizonte",
        "Serviços",
        4200,
        2700
      ],
      [
        "Papelaria Aurora",
        "Comércio",
        6500,
        5300
      ],
      [
        "Café da Praça",
        "Alimentação",
        5800,
        4950
      ]
    ],
    "androidUrl": "https://github.com/JhonHenry109/JH-Bridge/releases/download/v0.3.1-alpha/JH-Bridge-v0.3.1-alpha-Android.apk",
    "releaseUrl": "https://github.com/JhonHenry109/JH-Bridge/releases/tag/v0.3.1-alpha",
    "mobile": {
      "image": "assets/images/jh-bridge-android-031.png",
      "imageWidth": 600,
      "imageHeight": 1120,
      "imageAlt": "JH Bridge Mobile sincronizado com o PC, seletores de negócio e mês e resultado de R$ 400,01 no Mercado Oliveira.",
      "imageCaption": "Android 11 emulado · a venda ajustada em um centavo no PC atualizou o resultado de novembro no celular. Empresa fictícia."
    },
    "connection": [
      [
        "Windows",
        "Calcula o painel e revisa os documentos."
      ],
      [
        "Rede privada",
        "QR no primeiro acesso. Sincronização por TLS 1.3."
      ],
      [
        "Android 11+",
        "Consulta o mês e envia arquivos de até 4 MiB."
      ]
    ]
  },
  {
    "id": "jh-universal-production",
    "title": "JH Universal Production",
    "category": "Pesquisa aplicada",
    "status": "Em desenvolvimento",
    "summary": "Projeto em desenvolvimento. Investigo como transformar uma intenção criativa em critérios que orientem o trabalho com IA do início à revisão.",
    "objective": "Manter a atenção em todas as partes de um trabalho longo, inclusive quando a ferramenta ou a sessão muda.",
    "description": "Metodologia externa de engenharia de contexto. A biblioteca local reúne critérios reutilizáveis. As instruções de cada ferramenta indicam o que consultar e quando.",
    "contribution": "Defini o problema, a direção da pesquisa, os critérios e o escopo desta aplicação. A avaliação artística e a validação das hipóteses cabem a mim.",
    "aiContribution": "O Freebuff organizou a base e simulou os casos. O Codex consultou os módulos locais, implementou esta versão do site e registrou testes e limitações.",
    "result": "Este portfólio é a primeira aplicação web do método. Os 11 casos iniciais foram simulações. Ainda não há evidência de superioridade em relação a outras formas de produção.",
    "technologies": [
      "Markdown",
      "JSON",
      "Freebuff",
      "Codex"
    ],
    "version": "1.0.0",
    "relation": "A ideia de retomar o trabalho por etapas liga esta pesquisa à organização de cenas do Studio.",
    "steps": [
      [
        "Conhecimento",
        "Reúno critérios técnicos e estéticos em módulos. Cada um cobre uma área, como movimento, interfaces ou desempenho."
      ],
      [
        "Contexto",
        "Escolho o que serve ao público e ao dispositivo. Neste site, ler a introdução no celular tem prioridade sobre os efeitos do processador."
      ],
      [
        "Correlação",
        "Um personagem pode se preparar para um salto. Em uma interface, basta indicar qual botão respondeu. Em 3D, uma mudança de luz pode antecipar a rotação. O princípio é comum, mas o efeito depende da cena."
      ],
      [
        "Planejamento",
        "Divido o trabalho em unidades com critérios de aceite. O mapa, por exemplo, precisa funcionar por toque e teclado e oferecer uma lista de links."
      ],
      [
        "Execução",
        "Integro uma unidade por vez, testo no navegador e registro onde retomar. O mesmo objetivo pode passar de uma ferramenta de IA para outra."
      ],
      [
        "Avaliação",
        "Reviso em quatro escalas. Na macro, observo a página inteira. Na meso, os componentes. Na micro, os detalhes. Na sistêmica, verifico se tudo continua funcionando em conjunto."
      ],
      [
        "Aprendizagem",
        "Documento a hipótese, a fonte externa, a falha e a correção. Depois de testar a ideia em outro contexto, decido se faz sentido incorporá-la à biblioteca."
      ]
    ],
    "question": "O que significa pedir uma animação “bem produzida”?",
    "problem": "Um modelo de linguagem relaciona conceitos aprendidos no treinamento. Mas não compartilha minha história, minhas sensações ou minhas referências pessoais. Quando peço algo “sofisticado”, podemos chegar a interpretações bem diferentes.",
    "facts": [
      [
        "495",
        "linhas na base"
      ],
      [
        "17",
        "seções"
      ],
      [
        "11",
        "módulos"
      ],
      [
        "4",
        "procedimentos"
      ],
      [
        "11",
        "casos simulados"
      ]
    ],
    "record": "Em 29/12/2026, a versão 1.0.0 reunia uma biblioteca local e uma skill de conta no Freebuff. O Codex consulta a base por instruções do projeto. O conhecimento fica fora do modelo, sem alterar seus pesos.",
    "evidence": [],
    "change": "Os critérios de produção foram divididos em módulos. O próximo passo de pesquisa é comparar entregas equivalentes com e sem o método.",
    "origin": "Em produções longas, percebi que uma cena bem resolvida podia esconder problemas nas demais. Passei a combinar referências, exemplos e contraexemplos com critérios técnicos. Testo cada parte e reviso o conjunto.",
    "roadmap": "Quero refinar os critérios, testar quais conhecimentos se transferem entre áreas e ferramentas de IA e melhorar as auditorias. Comparações controladas poderão mostrar onde o método reduz inconsistências e o que vale preservar."
  },
  {
    "id": "jh-core",
    "title": "JH CORE",
    "category": "Portfólio interativo",
    "status": "Versão 6",
    "layout": "showcase",
    "featured": false,
    "summary": "Abra o gabinete e escolha uma peça para conhecer meu trabalho. O processador mostra minha formação e a placa de vídeo abre a galeria de projetos.",
    "objective": "Dar ao visitante a liberdade de explorar minha trajetória a partir de um computador em 3D.",
    "description": [
      "Cada uma das oito peças abre uma seção. Você pode girar o componente, aproximar a câmera e acompanhar a remontagem. O modo direto reúne o mesmo conteúdo em uma página sem 3D."
    ],
    "contribution": "Criei o conceito, defini o que cada peça representa e dirigi a identidade visual, os movimentos e a experiência de navegação.",
    "aiContribution": "Freebuff e Codex apoiaram a modelagem no Blender, a programação da interface, a animação das peças e os testes.",
    "technologies": [
      "Three.js",
      "Blender",
      "JavaScript",
      "HTML",
      "CSS"
    ],
    "image": "assets/images/jh-core.webp",
    "imageAlt": "Tela inicial do JH CORE com a apresentação de João Victor à esquerda e o gabinete 3D em grafite e laranja à direita.",
    "imageWidth": 1600,
    "imageHeight": 900,
    "links": [
      {
        "label": "Explorar em 3D",
        "href": "https://jhonhenry109.github.io/jh-core/",
        "primary": true
      },
      {
        "label": "Ver sem 3D",
        "href": "https://jhonhenry109.github.io/jh-core/#/direto"
      }
    ]
  },
  {
    "id": "projeto-45",
    "title": "Projeto 45 — Automação audiovisual assistida por IA",
    "category": "Audiovisual e automação",
    "status": "Produção concluída",
    "year": "2026",
    "featured": true,
    "highlights": [
      "104 cenas",
      "≈ 26 min",
      "36 missões"
    ],
    "publishedTitle": "Estão Destruindo Minha Vontade de Jogar",
    "summary": "Documentário publicado no canal Jhon Henry como “Estão Destruindo Minha Vontade de Jogar”. O título de trabalho era “Quando os jogos ficaram tão caros?”. São 104 cenas e cerca de 26 minutos produzidos em 36 missões, com roteiro e direção de João e scripts, animações e validações apoiados por IA.",
    "objective": "Produzir um documentário de cerca de 26 minutos sobre a escalada dos preços dos jogos, em um fluxo de trabalho colaborativo entre João e ferramentas de IA, com documentação e validação técnica em cada etapa.",
    "description": [
      "Projeto pessoal de produção documental e de experimentação de fluxos de trabalho assistidos por inteligência artificial. O documentário foi construído por etapas: pesquisa e roteiro, narração, produção 2D e 3D no Blender, montagem, tratamento de áudio no FFmpeg e revisão a cada versão.",
      "Cada missão de produção gerou registros, pontos de controle e critérios de validação. O acervo do projeto inclui bibliotecas reutilizáveis, scripts de automação e documentação que permitem retomar ou corrigir qualquer parte do processo."
    ],
    "technologies": [
      "ChatGPT",
      "Freebuff",
      "Blender",
      "Python",
      "FFmpeg"
    ],
    "contribution": [
      "Definição dos objetivos e do tema do documentário",
      "Desenvolvimento da narrativa e do roteiro",
      "Gravação da narração",
      "Preparação dos materiais e das gravações próprias",
      "Direção criativa",
      "Coordenação do processo colaborativo",
      "Avaliação das entregas, identificação de problemas e pedido de correções",
      "Aprovação de cada etapa"
    ],
    "aiContribution": [
      "Planejamento das missões e elaboração de instruções",
      "Desenvolvimento de scripts e automações em Python",
      "Produção audiovisual e animação no Blender",
      "Integração das ferramentas e dos materiais",
      "Validação técnica e controle de qualidade das entregas",
      "Documentação do processo"
    ],
    "result": [
      "104 cenas produzidas",
      "Aproximadamente 26 minutos de conteúdo",
      "36 missões de produção audiovisual",
      "Bibliotecas reutilizáveis, documentação e controle de versões"
    ],
    "links": [
      {
        "label": "Assistir ao vídeo completo no YouTube",
        "href": "https://www.youtube.com/watch?v=gzEhOUfF0Qo",
        "primary": true
      }
    ],
    "video": {
      "src": "assets/media/projeto45-preview.mp4",
      "poster": "assets/images/projeto45-poster.webp",
      "width": 1280,
      "height": 720,
      "type": "video/mp4",
      "caption": "Amostra visual de uma etapa da produção do Projeto 45.",
      "note": "Trechos da prévia de trabalho v30 (18 s, sem áudio). Não correspondem à versão definitiva do documentário.",
      "transcript": "A abertura pergunta por que os jogos ficaram tão caros e mostra uma etiqueta de R$ 350. Em um auditório, surge a pergunta sobre o custo de produzir um grande lançamento. Uma oficina ilustrada dá lugar a uma fila de pessoas na entrada de uma loja. Um apresentador aparece entre telas, uma delas com um jogo de farol. No fim, um gráfico de seis anos mostra que uma produção pode consumir recursos por vários anos, inclusive depois do lançamento."
    }
  },
  {
    "id": "calculadora-web",
    "title": "Calculadora Web",
    "category": "Desenvolvimento web",
    "status": "Disponível online",
    "featured": false,
    "summary": "Minha prática de desenvolvimento web com as quatro operações, ponto decimal, correção da entrada e limpeza do visor.",
    "objective": "Praticar desenvolvimento web com uma calculadora funcional que pudesse ser usada direto no navegador e publicada gratuitamente.",
    "description": [
      "A interface tem um visor e botões para os algarismos, ponto decimal, as quatro operações, apagar o último caractere e limpar o visor. As contas são calculadas no próprio navegador, sem servidor e sem banco de dados.",
      "A versão hospedada no Netlify pode ser aberta pelo link da calculadora."
    ],
    "technologies": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "contribution": [
      "Projeto pessoal: definição da funcionalidade, construção da interface e publicação no Netlify"
    ],
    "result": "A calculadora permite fazer as quatro operações, corrigir a entrada e limpar o visor.",
    "image": "assets/images/calculadora-preview.webp",
    "imageAlt": "Captura de tela real da Calculadora Web: teclado numérico escuro sobre fundo em degradê do preto ao vermelho.",
    "imageCaption": "Captura de tela real da aplicação.",
    "demoUrl": "https://65ada633447215bd424434fc--fascinating-pothos-b5d854.netlify.app/",
    "demoLabel": "Abrir a calculadora"
  },
  {
    "id": "portfolio-profissional",
    "title": "Portfólio profissional",
    "category": "Desenvolvimento web e documentação",
    "status": "Publicado no GitHub Pages",
    "year": "2026",
    "featured": false,
    "highlights": [
      "1 página",
      "Sem frameworks",
      "Dados em data/"
    ],
    "summary": "Aqui, cada projeto combina uma apresentação curta e um registro de como o trabalho foi feito. O mapa e os detalhes usam a mesma fonte de dados.",
    "objective": "Apresentar formação, competências e projetos de forma clara, com um site leve, acessível, fácil de manter e documentado.",
    "description": [
      "Página estática com HTML semântico, variáveis CSS e JavaScript. Os projetos e a formação usam arquivos de dados e contam com um resumo para leitura sem JavaScript.",
      "O projeto foi desenvolvido em colaboração com IA e inclui documentação técnica: arquitetura, guia de manutenção, decisões e registro de testes."
    ],
    "technologies": [
      "HTML",
      "CSS",
      "JavaScript",
      "FFmpeg",
      "Python (ferramentas locais)"
    ],
    "contribution": [
      "Definição do objetivo e do conteúdo do portfólio",
      "Fornecimento das informações profissionais e dos projetos",
      "Seleção da prévia v30 e autorização dos materiais usados na amostra visual",
      "Avaliação e aprovação das entregas (em andamento)"
    ],
    "aiContribution": [
      "Planejamento da estrutura e da direção visual",
      "Implementação de HTML, CSS e JavaScript",
      "Criação da amostra visual e do pôster a partir da prévia v30",
      "Documentação técnica e testes no navegador",
      "Reconstrução iniciada no Codex (identidade, movimento, mapa e estudos JH)",
      "Continuação no Freebuff: projetos futuros, estudos de caso, contato, acessibilidade, testes e publicação"
    ],
    "result": [
      "Página única responsiva, sem frameworks nem dependências externas",
      "Projetos e certificados mantidos por arquivos de dados",
      "Documentação técnica na pasta docs/"
    ],
    "image": "assets/images/portfolio-preview.webp",
    "imageAlt": "Versão anterior do portfólio com monograma JV e quadro de apresentação.",
    "imageCaption": "Versão anterior à reconstrução com a metodologia JH.",
    "links": [
      {
        "label": "Código da versão publicada",
        "href": "https://github.com/JhonHenry109/jhonhenry109.github.io"
      }
    ],
    "change": "A apresentação passou de um quadro de resumo e uma lista de projetos para um mapa com estudos individuais. A versão publicada no GitHub Pages inclui a análise do navegador no Diagnostics, os projetos futuros, os estudos de caso e os canais de contato."
  }
];
