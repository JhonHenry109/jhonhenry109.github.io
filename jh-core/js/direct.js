/* JH CORE — P2-R (U03/U04): apresentacoes profissionais por componente.
 * Script classico, sem dependencias. Fonte unica: window.JHC_CONTENT (site/data/portfolio.js).
 * Aqui so existe apresentacao e agrupamento visual: nenhum dado profissional e criado.
 * Modo direto (HTML sem 3D) e painel contextual usam os mesmos renderizadores. */
(function () {
  'use strict';
  var C = window.JHC_CONTENT;
  if (!C) { return; }

  var SELECTABLE = ['cpu', 'gpu', 'ram', 'ssd', 'mobo', 'psu', 'cool', 'io'];
  var COMP_SECTION = {
    cpu: 'formacao', gpu: 'projetos', ram: 'habilidades', ssd: 'cursos',
    mobo: 'metodologia', psu: 'sobre', cool: 'metodologia', io: 'contato'
  };
  var DIRECT_SECTIONS = [
    { id: 'sobre', label: 'Sobre', kicker: 'Apresentação', title: 'Quem é João Victor' },
    { id: 'formacao', label: 'Formação e experiência', kicker: 'CPU · linha do tempo', title: 'Formação e experiência' },
    { id: 'projetos', label: 'Projetos', kicker: 'GPU · laboratório de projetos', title: 'Projetos' },
    { id: 'habilidades', label: 'Habilidades', kicker: 'RAM · módulos de competência', title: 'Habilidades' },
    { id: 'cursos', label: 'Cursos e certificados', kicker: 'Armazenamento · biblioteca', title: 'Cursos, certificados e biblioteca' },
    { id: 'metodologia', label: 'Metodologia e qualidade', kicker: 'Placa-mãe · Refrigeração', title: 'JH Universal Production e qualidade' },
    { id: 'contato', label: 'Contato', kicker: 'Interfaces de rede', title: 'Contato profissional' }
  ];

  /* ---------- agrupamento dos projetos (derivado de projects[].status/currentState) ---------- */
  var STATE_GROUPS = [
    { key: 'disponivel', label: 'Disponível' },
    { key: 'desenvolvimento', label: 'Em desenvolvimento' },
    { key: 'prototipo', label: 'Protótipo' },
    { key: 'experimental', label: 'Experimental' },
    { key: 'planejamento', label: 'Em planejamento' }
  ];
  var PROJECT_STATE = {
    'jh-diagnostics': { group: 'disponivel', note: 'Aplicativo local 1.5.1 com release pública para Windows.' },
    'jh-studio': { group: 'disponivel', note: 'Código-fonte público no GitHub; ainda sem instalador público.' },
    'jh-bridge': { group: 'disponivel', note: 'O Android usa os dados autorizados no computador.' },
    'jh-core': { group: 'disponivel', note: 'Portfólio principal com versão clássica e modo direto.' },
    'jh-universal-production': { group: 'experimental', note: 'Metodologia autoral experimental, em evolução; casos iniciais simulados.' },
    'projetos-audiovisuais': { group: 'experimental', note: 'Projeto 45 publicado; 46 e 47 experimentais; 48 não localizado.' },
    'calculadora-web': { group: 'disponivel', note: 'Demonstração online publicada no Netlify.' },
    'portfolio-profissional': { group: 'disponivel', note: 'Versão leve do portfólio, disponível sem 3D.' },
    'jh-inventory': { group: 'planejamento', note: 'Proposta em planejamento; sem implementação comprovada.' }
  };
  var PROJECT_ORDER = ['jh-diagnostics', 'jh-studio', 'jh-bridge', 'jh-core', 'jh-universal-production', 'projetos-audiovisuais', 'calculadora-web', 'portfolio-profissional', 'jh-inventory'];
  var PROJECT_FEATURED = ['jh-diagnostics', 'jh-studio', 'jh-bridge', 'jh-core'];
  var PROJECT_CATS = [
    { key: 'soft', label: 'Software' }, { key: 'web', label: 'Web e 3D' },
    { key: 'pesquisa', label: 'Pesquisa e método' }, { key: 'audiovisual', label: 'Audiovisual' }
  ];
  var PROJECT_CAT = {
    'jh-diagnostics': 'soft', 'jh-studio': 'soft', 'jh-bridge': 'soft', 'jh-inventory': 'soft',
    'calculadora-web': 'soft', 'jh-core': 'web', 'portfolio-profissional': 'web',
    'jh-universal-production': 'pesquisa', 'projetos-audiovisuais': 'audiovisual'
  };
  var PROJECT_ALIASES = ['JH Diagnostics', 'JH Studio', 'JH Bridge', 'JH Inventory', 'JH CORE', 'JH Universal Production', 'Calculadora Web', 'Projeto 45', 'portfólio', 'Portfólio'];

  /* ---------- helpers ---------- */
  // O início e o endereço /jh-core/ compartilham o mesmo diretório de mídia.
  var resourceBase = new URL('../', document.currentScript.src);
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) { return; }
        if ((k === 'src' || k === 'href' || k === 'poster') && typeof v === 'string' && v.indexOf('assets/') === 0) {
          v = new URL(v, resourceBase).href;
        }
        if (k === 'className') { el.className = v; }
        else if (k === 'text') { el.textContent = v; }
        else if (k === 'href') { el.setAttribute('href', v); }
        else { el.setAttribute(k, v === true ? '' : String(v)); }
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) { return; }
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }
  function frag(children) {
    var f = document.createDocumentFragment();
    (children || []).forEach(function (c) { if (c) { f.appendChild(c); } });
    return f;
  }
  function extLink(label, href, cls) {
    var external = /^https?:\/\//i.test(href || '');
    var a = h('a', { href: href, className: cls || null, text: label });
    if (external) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
      a.setAttribute('aria-label', label + ' (abre em nova aba)');
    }
    return a;
  }
  function details(summary, children, open, cls) {
    var d = h('details', { className: cls || 'more' });
    if (open) { d.setAttribute('open', ''); }
    d.appendChild(h('summary', { text: summary }));
    (children || []).forEach(function (c) { if (c) { d.appendChild(c); } });
    return d;
  }
  function factsList(facts) {
    if (!facts || !facts.length) { return null; }
    var dl = h('dl', { className: 'kv' });
    facts.forEach(function (f) {
      dl.appendChild(h('div', { className: 'fact' }, [h('dt', { text: f.label }), h('dd', { text: f.value })]));
    });
    return dl;
  }
  function techTags(list) {
    var row = h('div', { className: 'tagrow' });
    (list || []).forEach(function (t) { row.appendChild(h('span', { className: 'tag', text: t })); });
    return row;
  }
  function detailList(rows) {
    var dl = h('dl', { className: 'detail-list' });
    rows.forEach(function (r) {
      if (!r[1]) { return; }
      dl.appendChild(h('div', {}, [h('dt', { text: r[0] }), h('dd', { text: r[1] })]));
    });
    return dl;
  }
  function ul(items, cls) {
    var list = h('ul', { className: cls || null });
    (items || []).forEach(function (t) { list.appendChild(h('li', { text: t })); });
    return list;
  }
  function lead(text) { return h('p', { className: 'sec-lead', text: text }); }
  function backToIndex() {
    return h('p', { className: 'sec-back' }, [h('a', { href: '#/direto', text: '↑ Voltar ao índice do modo direto' })]);
  }
  function projectById(id) {
    for (var i = 0; i < C.projects.length; i++) { if (C.projects[i].id === id) { return C.projects[i]; } }
    return null;
  }
  function orderedProjects() {
    var out = [];
    PROJECT_ORDER.forEach(function (id) { var p = projectById(id); if (p) { out.push(p); } });
    C.projects.forEach(function (p) { if (out.indexOf(p) === -1) { out.push(p); } });
    return out;
  }
  function stateOf(p) {
    var s = PROJECT_STATE[p.id] || { group: 'desenvolvimento', note: p.status };
    var g = null;
    STATE_GROUPS.forEach(function (x) { if (x.key === s.group) { g = x; } });
    return { group: s.group, label: g ? g.label : s.group, note: s.note };
  }
  function catOf(p) {
    var key = PROJECT_CAT[p.id] || 'soft';
    var out = { key: key, label: key };
    PROJECT_CATS.forEach(function (c) { if (c.key === key) { out = c; } });
    return out;
  }
  function projectsMentioned(text) {
    var found = [];
    if (!text) { return found; }
    PROJECT_ALIASES.forEach(function (name) {
      if (text.indexOf(name) !== -1 && found.indexOf(name) === -1) { found.push(name); }
    });
    return found;
  }

  /* =====================================================================
   * CPU — linha do tempo (formação, experiência, prática)
   * ===================================================================== */
  function timelineBlock(compact) {
    var comp = C.components.cpu;
    var wrap = h('div', { className: 'cpu-wrap' });
    var ol = h('ol', { className: 'timeline', 'aria-label': 'Linha do tempo da formação e experiência' });
    (comp.timeline || []).forEach(function (t, i) {
      var kindLabel = { formacao: 'Formação', experiencia: 'Experiência profissional', pratica: 'Prática autónoma' }[t.kind] || 'Etapa';
      var li = h('li', { className: 'tl-item tl-' + t.kind, 'data-kind': t.kind });
      var head = h('div', { className: 'tl-head' }, [
        h('p', { className: 'tl-period', text: t.period }),
        h('span', { className: 'tl-kind', text: kindLabel })
      ]);
      li.appendChild(head);
      li.appendChild(h('h3', { className: 'tl-title', text: t.title }));
      li.appendChild(h('p', { className: 'tl-org', text: t.org }));
      li.appendChild(h('p', { className: 'tl-status', text: t.status }));
      if (t.note) { li.appendChild(h('p', { className: 'tl-note', text: t.note })); }
      if (t.items && t.items.length) {
        var label = t.kind === 'formacao' ? 'Áreas de estudo' : (t.kind === 'experiencia' ? 'Atividades operacionais' : 'O que fazia');
        var body = [ul(t.items, 'tl-list')];
        if (t.noteKind) { body.push(h('p', { className: 'tl-note', text: t.noteKind })); }
        if (compact) {
          li.appendChild(details(label + ' (' + t.items.length + ')', body));
        } else {
          li.appendChild(details(label + ' (' + t.items.length + ') e detalhes', body, t.kind === 'experiencia'));
        }
      }
      ol.appendChild(li);
    });
    wrap.appendChild(ol);

    /* ligação entre experiência, aprendizagem e projetos (texto derivado da fonte) */
    var bridge = h('aside', { className: 'cpu-bridge' }, [
      h('p', { className: 'bridge-kick', text: 'Da operação ao projeto' }),
      h('p', { text: 'A conferência de preços e de estoque no varejo mostrou problemas reais de controle de validade e de auditoria. Essa observação deu origem à proposta do JH Inventory, ainda em planejamento.' }),
      h('p', { text: 'A manutenção autónoma de computadores trouxe sintomas e causas reais de hardware e de sistema. Essa prática está na origem do interesse por diagnóstico que o JH Diagnostics transforma em aplicação.' })
    ]);
    if (!compact) {
      bridge.appendChild(h('p', { className: 'bridge-links' }, [
        h('a', { href: '#/direto/projetos', text: 'Ver JH Inventory e JH Diagnostics →' })
      ]));
    }
    wrap.appendChild(bridge);

    if (!compact) {
      wrap.appendChild(h('h3', { text: 'Objetivos profissionais' }));
      wrap.appendChild(h('p', { className: 'editorial-pull', text: C.profile.objective }));
      wrap.appendChild(factsList(comp.facts));
    }
    return wrap;
  }
  function renderCpu(comp, mode) { return timelineBlock(mode === 'panel'); }

  /* =====================================================================
   * GPU — galeria de projetos e estudos de caso
   * ===================================================================== */
  function projectLinks(p) {
    var box = h('div', { className: 'links case-links' });
    var seen = {};
    (p.links || []).forEach(function (l) {
      if (!l || !l.href || seen[l.href]) { return; }
      seen[l.href] = true;
      box.appendChild(extLink(l.label, l.href, 'btn'));
    });
    if (!box.childNodes.length) {
      box.appendChild(h('span', { className: 'no-links', text: p.state && p.state.indexOf('PLANEJADO') === 0 ? 'Sem links públicos: projeto em planejamento.' : 'Sem repositório ou download público.' }));
    }
    return box;
  }
  function projectVideo(p) {
    if (!p.video) { return null; }
    var wrap = h('figure', { className: 'case-video' });
    var v = h('video', { controls: true, preload: 'none', playsinline: true, poster: p.video.poster, width: '640', height: '360' });
    v.setAttribute('aria-label', p.video.caption || 'Amostra em vídeo');
    v.appendChild(h('source', { src: p.video.src, type: 'video/mp4' }));
    wrap.appendChild(v);
    wrap.appendChild(h('figcaption', { className: 'note', text: p.video.caption + (p.video.note ? ' ' + p.video.note : '') }));
    if (p.video.transcript) {
      wrap.appendChild(details('Transcrever a amostra visual', [h('p', { className: 'note', text: p.video.transcript })]));
    }
    return wrap;
  }

  /* Estudo de caso com 15 campos: primeiros campos visiveis, restantes em expansao. */
  function caseStudy(p, opts) {
    opts = opts || {};
    var st = stateOf(p);
    var ct = catOf(p);
    var headingTag = opts.heading || 'h3';
    var isPanel = opts.mode === 'panel';
    var art = h('article', {
      className: 'case' + (opts.cls ? ' ' + opts.cls : '') + (PROJECT_FEATURED.indexOf(p.id) !== -1 ? ' is-featured' : ''),
      id: opts.cls ? ((isPanel ? 'painel-' : 'projeto-') + p.id) : null,
      'data-project': p.id, 'data-state': st.group, 'data-cat': ct.key
    });

    var badges = h('div', { className: 'case-badges' }, [
      h('span', { className: 'badge state state-' + st.group, text: st.label }),
      h('span', { className: 'badge cat', text: ct.label }),
      PROJECT_FEATURED.indexOf(p.id) !== -1 ? h('span', { className: 'badge principal', text: 'Projeto principal' }) : null
    ]);
    art.appendChild(h('header', { className: 'case-head' }, [
      badges,
      h(headingTag, { className: 'case-title', text: p.title }),
      h('p', { className: 'case-summary', text: p.summary }),
      h('p', { className: 'case-cat', text: p.category + ' · ' + p.status + (p.version && p.version !== '—' ? ' · ' + p.version : '') })
    ]));

    if (p.image) {
      var fig = h('figure', { className: 'case-fig' });
      var img = h('img', { src: p.image, alt: p.imageAlt || p.title, loading: 'lazy', width: '640', height: '360' });
      img.addEventListener('error', function () { img.style.display = 'none'; });
      fig.appendChild(img);
      if (p.imageCaption) { fig.appendChild(h('figcaption', { className: 'note', text: p.imageCaption })); }
      art.appendChild(fig);
    }

    if (p.mobile && p.mobile.image && Array.isArray(p.mobile.steps)) {
      var phone = p.mobile;
      art.appendChild(h('section', { className: 'bridge-mobile' }, [
        h('div', {}, [
          h('p', { className: 'mobile-eyebrow', text: 'JH Bridge Mobile · Android 11+' }),
          h('h4', { text: 'O painel do computador no celular' }),
          h('ol', {}, phone.steps.map(function (step) { return h('li', { text: step }); })),
          h('p', { className: 'note', text: phone.note })
        ]),
        h('a', { href: phone.image, target: '_blank', rel: 'noopener noreferrer',
          'aria-label': 'Ampliar a tela do JH Bridge Mobile em nova aba' }, [
          h('img', { src: phone.image, alt: phone.imageAlt, loading: 'lazy', width: phone.imageWidth, height: phone.imageHeight }),
          h('span', { text: 'Ampliar tela ↗' })
        ])
      ]));
    }

    /* Campos visiveis na primeira camada */
    art.appendChild(h('dl', { className: 'case-core' }, [
      h('div', {}, [h('dt', { text: 'Problema observado' }), h('dd', { text: p.problem })]),
      h('div', {}, [h('dt', { text: 'Motivação' }), h('dd', { text: p.context })]),
      h('div', {}, [h('dt', { text: 'Estado atual' }), h('dd', { text: p.currentState }), h('p', { className: 'state-note', text: st.note })])
    ]));
    art.appendChild(projectLinks(p));
    var vid = projectVideo(p);
    if (vid) { art.appendChild(vid); }

    /* Estudo de caso completo (expansao) */
    var full = h('div', { className: 'case-full' });
    full.appendChild(h('h4', { text: 'Estudo de caso' }));
    full.appendChild(detailList([
      ['Problema observado', p.problem],
      ['Motivação', p.context],
      ['Hipótese', p.hypothesis],
      ['Solução', p.solution],
      ['Arquitetura e descrição', p.description],
      ['Desenvolvimento', p.development],
      ['Participação humana (João)', p.contribution],
      ['Participação da IA', p.aiContribution],
      ['Resultados', p.result],
      ['Testes e evidências', p.tests],
      ['Limitações', p.limitations],
      ['Estado atual', p.currentState],
      ['Estado da informação', p.state],
      ['Downloads disponíveis', p.download ? 'Sim: ' + p.download + ' (ver botões acima).' : 'Nenhum download público disponível.'],
      ['Próximos passos', p.roadmap]
    ]));
    if (p.technologies && p.technologies.length) {
      full.appendChild(h('h5', { text: 'Tecnologias declaradas' }));
      full.appendChild(techTags(p.technologies));
    }
    if (p.verifiedTechnologies && p.verifiedTechnologies.length) {
      full.appendChild(h('h5', { text: 'Tecnologias verificadas' }));
      full.appendChild(techTags(p.verifiedTechnologies));
    }
    /* R08: lista de evidencias internas fica na documentacao, nao no estudo de caso publico */
    if (p.note) { full.appendChild(h('p', { className: 'note', text: p.note })); }
    if (p.highlights && p.highlights.length) {
      full.appendChild(h('div', { className: 'hlrow' }, p.highlights.map(function (x) { return h('span', { className: 'hl', text: x }); })));
    }
    art.appendChild(details('Ler estudo de caso completo (' + (p.problem ? '15 campos' : 'detalhes') + ')', [full], false, 'more case-more'));
    if (isPanel) { art.classList.add('pdetail'); }
    return art;
  }
  function projectDetail(p) {
    /* compatibilidade: ficha usada no painel e por testes; mantem <h4> e <video> */
    return caseStudy(p, { heading: 'h4', cls: 'pdetail', mode: 'panel' });
  }

  function gpuDirect(comp) {
    var wrap = h('div', { className: 'gpu-wrap' });
    var projects = orderedProjects();

    function filterBar(label, options, kind) {
      var bar = h('div', { className: 'filters', role: 'group', 'aria-label': label });
      options.forEach(function (o, i) {
        var b = h('button', {
          type: 'button', className: 'filter', 'aria-pressed': i === 0 ? 'true' : 'false',
          'data-kind': kind, 'data-value': o.value
        }, [h('span', { text: o.label }), h('small', { text: String(o.count) })]);
        bar.appendChild(b);
      });
      return bar;
    }
    var allStates = [{ value: 'all', label: 'Todos', count: projects.length }];
    STATE_GROUPS.forEach(function (g) {
      var n = projects.filter(function (p) { return stateOf(p).group === g.key; }).length;
      if (n) { allStates.push({ value: g.key, label: g.label, count: n }); }
    });
    var allCats = [{ value: 'all', label: 'Todas as categorias', count: projects.length }];
    PROJECT_CATS.forEach(function (c) {
      var n = projects.filter(function (p) { return catOf(p).key === c.key; }).length;
      if (n) { allCats.push({ value: c.key, label: c.label, count: n }); }
    });

    wrap.appendChild(h('p', { className: 'filters-label', text: 'Estado' }));
    wrap.appendChild(filterBar('Filtrar projetos por estado', allStates, 'state'));
    wrap.appendChild(h('p', { className: 'filters-label', text: 'Categoria' }));
    wrap.appendChild(filterBar('Filtrar projetos por categoria', allCats, 'cat'));
    var counter = h('p', { className: 'filter-count', role: 'status', 'aria-live': 'polite', text: 'A mostrar ' + projects.length + ' de ' + projects.length + ' projetos.' });
    wrap.appendChild(counter);
    wrap.appendChild(h('p', { className: 'note', text: 'Ordem: projetos principais primeiro; depois pesquisa, audiovisual, web e planejamento. O estado de cada projeto vem da fonte única.' }));

    var list = h('div', { className: 'case-list' });
    projects.forEach(function (p) { list.appendChild(caseStudy(p, { cls: 'card' })); });
    var empty = h('p', { className: 'empty-filter', hidden: true, text: 'Nenhum projeto corresponde a estes filtros.' });
    wrap.appendChild(list);
    wrap.appendChild(empty);

    var state = 'all';
    var cat = 'all';
    function apply() {
      var shown = 0;
      Array.prototype.forEach.call(list.children, function (el) {
        var okS = state === 'all' || el.getAttribute('data-state') === state;
        var okC = cat === 'all' || el.getAttribute('data-cat') === cat;
        el.hidden = !(okS && okC);
        if (okS && okC) { shown++; }
      });
      counter.textContent = 'A mostrar ' + shown + ' de ' + projects.length + ' projetos.';
      empty.hidden = shown !== 0;
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button.filter') : null;
      if (!b || !wrap.contains(b)) { return; }
      var kind = b.getAttribute('data-kind');
      var val = b.getAttribute('data-value');
      if (kind === 'state') { state = val; } else { cat = val; }
      wrap.querySelectorAll('button.filter[data-kind="' + kind + '"]').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      apply();
    });
    return wrap;
  }

  function gpuPanel(comp, opts) {
    opts = opts || {};
    var wrap = h('div', { className: 'gpu-panel' });
    var projects = orderedProjects();
    wrap.appendChild(h('p', { className: 'panel-sub', text: 'Escolha um projeto na galeria para abrir o estudo de caso.' }));
    var gal = h('div', { className: 'gallery', role: 'group', 'aria-label': 'Galeria de projetos' });
    projects.forEach(function (p) {
      var st = stateOf(p);
      var btn = h('button', {
        type: 'button', className: 'pcard', 'aria-pressed': 'false', 'data-project': p.id,
        'data-state': st.group, 'data-cat': catOf(p).key
      }, [
        h('span', { className: 'pcard-thumb' }, [p.image ? h('img', { src: p.image, alt: '', width: '160', height: '72', loading: 'lazy' }) : h('span', { className: 'pcard-noimg', text: p.title.slice(0, 2).toUpperCase() })]),
        h('span', { className: 'pcard-title', text: p.title }),
        h('small', { text: st.label + (p.version && p.version !== '—' && p.version.indexOf(' ') === -1 ? ' · ' + p.version : '') })
      ]);
      var img = btn.querySelector('img');
      if (img) { img.addEventListener('error', function () { img.style.display = 'none'; }); }
      btn.addEventListener('click', function () {
        if (window.JHC && window.JHC.openProject) { window.JHC.openProject(p.id); }
        else { showProjectInPanel(p.id); }
      });
      gal.appendChild(btn);
    });
    wrap.appendChild(gal);
    var slot = h('div', { id: 'project-slot' });
    if (opts.projectId && projectById(opts.projectId)) { slot.appendChild(projectDetail(projectById(opts.projectId))); }
    wrap.appendChild(slot);
    return wrap;
  }

  function renderGpu(comp, mode, opts) {
    if (mode === 'panel') { return gpuPanel(comp, opts); }
    var wrap = h('div', { className: 'gpu-wrap' });
    wrap.appendChild(gpuDirect(comp));
    wrap.appendChild(h('p', { className: 'note', text: 'O JH CORE é a página principal. O site clássico permite consultar os projetos sem carregar a cena 3D.' }));
    return wrap;
  }

  /* =====================================================================
   * RAM — modulos de competencia (niveis qualitativos, sem percentagens)
   * ===================================================================== */
  function levelClass(level) {
    var l = (level || '').toLowerCase();
    if (l.indexOf('inicial') !== -1 || l.indexOf('básic') !== -1 || l.indexOf('basico') !== -1) { return 'lv-inicial'; }
    if (l.indexOf('intermedi') !== -1) { return 'lv-interm'; }
    if (l.indexOf('prática') !== -1 || l.indexOf('demonstrada') !== -1) { return 'lv-pratica'; }
    return 'lv-desenv';
  }
  function renderRam(comp, mode) {
    var compact = mode === 'panel';
    var wrap = h('div', { className: 'ram-wrap' });
    var mods = comp.modules || [];
    wrap.appendChild(h('p', { className: 'ram-how', text: comp.sections && comp.sections[0] ? comp.sections[0].body : '' }));
    if (comp.distinctions && comp.distinctions.length) {
      wrap.appendChild(h('ul', { className: 'distinctions' }, comp.distinctions.map(function (d) { return h('li', { text: d }); })));
    }
    var grid = h('div', { className: 'modules' });
    mods.forEach(function (m) {
      var related = [];
      var sec = h('section', { className: 'module', 'data-module': m.id, 'aria-label': 'Módulo ' + m.title });
      sec.appendChild(h('header', { className: 'module-head' }, [
        h('h3', { text: m.title }),
        h('span', { className: 'module-count', text: m.items.length + ' conhecimentos' })
      ]));
      var list = h('ul', { className: 'skills' });
      m.items.forEach(function (it) {
        var txt = [it.name, it.level, it.note || ''].join(' ');
        projectsMentioned(txt).forEach(function (p) { if (related.indexOf(p) === -1) { related.push(p); } });
        var li = h('li', { className: 'skill' });
        li.appendChild(h('div', { className: 'skill-line' }, [
          h('span', { className: 'skill-name', text: it.name }),
          h('span', { className: 'level ' + levelClass(it.level), text: it.level })
        ]));
        if (it.note) { li.appendChild(h('p', { className: 'skill-note', text: 'Aplicação prática: ' + it.note })); }
        list.appendChild(li);
      });
      sec.appendChild(list);
      if (related.length) {
        sec.appendChild(h('p', { className: 'module-projects', text: 'Projetos relacionados: ' + related.join(' · ') }));
      }
      grid.appendChild(sec);
    });
    wrap.appendChild(grid);
    if (!compact) {
      wrap.appendChild(h('p', { className: 'note', text: 'Nenhuma percentagem de domínio é apresentada: os níveis são qualitativos e vêm da fonte única.' }));
      wrap.appendChild(factsList(comp.facts));
    }
    return wrap;
  }

  /* =====================================================================
   * SSD — biblioteca de formacao complementar
   * ===================================================================== */
  function renderSsd(comp, mode) {
    var compact = mode === 'panel';
    var wrap = h('div', { className: 'ssd-wrap' });
    var lib = comp.library || [];
    lib.forEach(function (grp) {
      var g = h('section', { className: 'lib-group' });
      if (grp.items.some(function (it) { return !!(it.pdfUrl && it.thumbnail); })) { g.classList.add('credentials'); }
      g.appendChild(h('h3', { className: 'lib-title', text: grp.group }));
      grp.items.forEach(function (it) {
        if (it.pdfUrl && it.thumbnail) {
          g.appendChild(h('a', {
            className: 'credential', href: it.pdfUrl, target: '_blank', rel: 'noopener noreferrer',
            'aria-label': [it.title, it.period, it.hours, 'Abrir certificado em PDF em nova aba'].filter(Boolean).join(' · ')
          }, [
            h('img', { src: it.thumbnail, alt: '', loading: 'lazy', width: 580, height: 410 }),
            h('div', {}, [
              h('p', { className: 'cred-meta', text: [it.institution && it.institution.split(' · ')[0], it.period, it.hours].filter(Boolean).join(' · ') }),
              h('h4', { text: it.title }),
              h('span', { text: 'Abrir PDF ↗' })
            ])
          ]));
          return;
        }
        var isIsbet = !!(it.hoursRegistered || it.hoursApproved || it.subjectsApproved);
        var card = h('article', { className: 'lib-item' + (isIsbet ? ' lib-isbet' : '') });
        card.appendChild(h('h4', { className: 'lib-name', text: it.title }));
        var metaBits = [];
        if (it.institution && it.institution !== '—') { metaBits.push(it.institution); }
        if (it.period && it.period !== '—') { metaBits.push(it.period); }
        if (metaBits.length) { card.appendChild(h('p', { className: 'lib-meta', text: metaBits.join(' · ') })); }
        card.appendChild(h('p', { className: 'lib-status', text: it.status }));
        if (it.pdfUrl) {
          card.appendChild(h('a', { href: it.pdfUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Abrir PDF ↗' }));
        }
        if (isIsbet) {
          var stats = h('dl', { className: 'lib-stats' }, [
            h('div', {}, [h('dt', { text: 'Horas registradas' }), h('dd', { text: it.hoursRegistered + ' h' })]),
            h('div', {}, [h('dt', { text: 'Horas aprovadas' }), h('dd', { text: it.hoursApproved + ' h' })]),
            h('div', {}, [h('dt', { text: 'Disciplinas aprovadas' }), h('dd', { text: String(it.subjectsApproved) })])
          ]);
          card.appendChild(stats);
          if (it.note) { card.appendChild(h('p', { className: 'lib-warn', text: it.note })); }
          if (it.highlights && it.highlights.length) {
            card.appendChild(details('Destaques de desempenho (' + it.highlights.length + ')', [ul(it.highlights, 'lib-list')], !compact));
          }
          if (it.contents && it.contents.length) {
            card.appendChild(details('Conteúdos estudados (' + it.contents.length + ')', [ul(it.contents, 'lib-list chips-list'), h('p', { className: 'note', text: 'Conteúdos estudados são distintos das 15 disciplinas aprovadas.' })], false));
          }
          if (it.activities && it.activities.length) {
            card.appendChild(details('Atividades práticas (' + it.activities.length + ')', [ul(it.activities, 'lib-list'), it.activitiesNote ? h('p', { className: 'note', text: it.activitiesNote }) : null], false));
          }
        } else if (it.note) {
          card.appendChild(h('p', { className: 'note', text: it.note }));
        }
        g.appendChild(card);
      });
      wrap.appendChild(g);
    });
    if (!compact) {
      wrap.appendChild(factsList(comp.facts));
    }
    return wrap;
  }

  /* =====================================================================
   * Placa-mae — metodologia em fluxo (HTML/CSS acessivel) + exemplo real
   * ===================================================================== */
  var FLOW = [
    { t: 'PROBLEMA', d: 'O que dói e por quê: 40 etapas improdutivas registradas em uma execução do Freebuff.' },
    { t: 'PESQUISA', d: 'Critérios observáveis, avaliação por evidências e protocolos de qualidade.' },
    { t: 'DIREÇÃO', d: 'Scripts de produção definem o que produzir; skills orientam a execução.' },
    { t: 'CRITÉRIOS', d: 'Scripts de critérios definem como verificar, com itens PASS / PARCIAL / PLANEJADO.' },
    { t: 'PRODUÇÃO', d: 'Unidades pequenas com resultado verificado e registrado.' },
    { t: 'TESTES', d: 'Baterias reais no navegador, no Blender e nos projetos JH.' },
    { t: 'CORREÇÃO', d: 'Corrigir a causa sem esconder erros; revalidar só a verificação afetada.' },
    { t: 'INTEGRAÇÃO', d: 'Só quando os critérios do gate estão satisfeitos.' },
    { t: 'DOCUMENTAÇÃO', d: 'Evidências, hashes, decisões, problemas e relatório.' }
  ];
  var FLOW_BACK = [
    { after: 'TESTES', text: 'Critério não atendido: volta à PRODUÇÃO.', to: 'PRODUÇÃO' },
    { after: 'CORREÇÃO', text: 'A correção não resolveu: nova PRODUÇÃO.', to: 'PRODUÇÃO' },
    { after: 'INTEGRAÇÃO', text: 'Falha de integração: volta a TESTES.', to: 'TESTES' }
  ];
  function flowDiagram() {
    var fig = h('figure', { className: 'flow-fig', role: 'group', 'aria-label': 'Fluxograma da metodologia JH Universal Production, com caminhos de retorno' });
    var ol = h('ol', { className: 'flow' });
    FLOW.forEach(function (s, i) {
      var li = h('li', { className: 'flow-node' });
      li.appendChild(h('span', { className: 'flow-step', text: String(i + 1).padStart(2, '0') }));
      li.appendChild(h('strong', { className: 'flow-name', text: s.t }));
      li.appendChild(h('span', { className: 'flow-desc', text: s.d }));
      ol.appendChild(li);
    });
    fig.appendChild(ol);
    var backs = h('div', { className: 'flow-backs', role: 'list', 'aria-label': 'Caminhos de retorno quando os resultados não atendem aos critérios' });
    backs.appendChild(h('p', { className: 'flow-backs-title', text: 'Caminhos de retorno (resultado fora dos critérios)' }));
    FLOW_BACK.forEach(function (b) {
      var bl = h('p', { className: 'flow-back', role: 'listitem' });
      bl.appendChild(h('span', { className: 'flow-back-icon', 'aria-hidden': 'true', text: '↺' }));
      bl.appendChild(h('strong', { text: b.after }));
      bl.appendChild(h('span', { text: ' → ' + b.text }));
      backs.appendChild(bl);
    });
    fig.appendChild(backs);
    fig.appendChild(h('figcaption', { className: 'note', text: 'Fluxograma em HTML e CSS (sem imagem estática). A ordem é lida pelo número e pela seta; cada retorno tracejado indica o caminho quando o resultado não atende aos critérios.' }));
    return fig;
  }
  function renderMobo(comp, mode) {
    var compact = mode === 'panel';
    var m = comp.method || {};
    var wrap = h('div', { className: 'mobo-wrap' });
    if (!compact) {
      wrap.appendChild(h('h3', { text: 'Como a metodologia funciona' }));
      wrap.appendChild(flowDiagram());
    } else {
      wrap.appendChild(details('Ver fluxograma do método (9 etapas e caminhos de retorno)', [flowDiagram()], false));
    }
    wrap.appendChild(h('h3', { text: 'Exemplo real: as 40 etapas improdutivas' }));
    wrap.appendChild(h('p', { text: 'Em uma execução do Freebuff foram registradas 40 etapas consecutivas sem mudança em arquivos nem informação nova. O problema não foi falta de capacidade do modelo: foi ausência de critério de progresso. O método introduziu a regra antirrepetição — após cinco operações sem progresso verificável, a estratégia muda — e gates com bloqueio explícito.' }));
    wrap.appendChild(h('div', { className: 'method-grid' }, [
      h('div', { className: 'method-col' }, [
        h('h4', { text: 'Problema' }), h('p', { text: m.problem || '' }),
        h('h4', { text: 'Pesquisa' }), h('p', { text: m.research || '' }),
        h('h4', { text: 'Planejamento' }), h('p', { text: m.planning || '' })
      ]),
      h('div', { className: 'method-col' }, [
        h('h4', { text: 'Sete etapas' }), h('div', { className: 'steps' }, (m.stages || []).map(function (x) { return h('span', { text: x }); })),
        h('h4', { text: 'Dez passos de trabalho' }), h('div', { className: 'steps steps-ten' }, (m.methodSteps || []).map(function (x) { return h('span', { text: x }); })),
        h('h4', { text: 'Quatro escalas de avaliação' }), ul(m.scales, 'plain')
      ])
    ]));
    wrap.appendChild(details('Critérios, papéis, aplicações e estado', [
      h('h4', { text: 'Critérios' }), ul(m.criteria, 'plain'),
      h('h4', { text: 'Papel humano' }), h('p', { text: m.roles ? m.roles.human : '' }),
      h('h4', { text: 'Papel da IA' }), h('p', { text: m.roles ? m.roles.ai : '' }),
      h('h4', { text: 'Aplicações' }), ul(m.applications, 'plain'),
      h('h4', { text: 'Estado' }), h('p', { text: m.state || '' }),
      h('div', { className: 'steps' }, (m.metrics || []).map(function (x) { return h('span', { text: x }); }))
    ], !compact));
    if (!compact) {
      wrap.appendChild(h('p', { className: 'note', text: 'Metodologia experimental em evolução. Não há evidência de superioridade universal em relação a outras formas de produzir.' }));
      wrap.appendChild(factsList(comp.facts));
    }
    return wrap;
  }

  /* =====================================================================
   * Fonte — motivacao (editorial)
   * ===================================================================== */
  function renderPsu(comp, mode) {
    var compact = mode === 'panel';
    var wrap = h('div', { className: 'psu-wrap' });
    var text = h('div', { className: 'editorial' });
    (comp.sections || []).forEach(function (s) {
      text.appendChild(h('h3', { text: s.heading }));
      text.appendChild(h('p', { text: s.body }));
    });
    wrap.appendChild(text);
    wrap.appendChild(h('blockquote', { className: 'pull' }, [
      h('p', { text: C.profile.objective })
    ]));
    if (!compact) {
      wrap.appendChild(h('h3', { text: 'Interesses' }));
      wrap.appendChild(ul(comp.interests, 'interests'));
      wrap.appendChild(pushFacts(comp));
    }
    return wrap;
  }
  function pushFacts(comp) { return factsList(comp.facts); }

  /* =====================================================================
   * Refrigeracao — qualidade e otimizacao (estudos de caso)
   * ===================================================================== */
  function renderCool(comp, mode) {
    var compact = mode === 'panel';
    var wrap = h('div', { className: 'cool-wrap' });
    var cases = h('div', { className: 'qa-grid' });
    (comp.cases || []).forEach(function (c) {
      cases.appendChild(h('article', { className: 'qa-card' }, [
        h('p', { className: 'qa-title', text: c.title }),
        h('p', { className: 'qa-metric', text: c.metric }),
        h('p', { className: 'qa-detail', text: c.detail })
      ]));
    });
    wrap.appendChild(cases);
    var art = h('div', { className: 'qa-studies' });
    (comp.sections || []).forEach(function (s, i) {
      art.appendChild(h('article', { className: 'qa-study' }, [
        h('h3', { text: s.heading }),
        h('p', { text: s.body })
      ]));
    });
    wrap.appendChild(art);
    wrap.appendChild(h('h3', { text: 'Leitura correta das métricas' }));
    wrap.appendChild(h('dl', { className: 'metric-notes' }, [
      h('div', {}, [h('dt', { text: 'Callbacks por segundo' }), h('dd', { text: '75,1 callbacks/s de requestAnimationFrame medem o ritmo do callback no Edge headless, não FPS renderizado. O número real de desenhos medido foi 78 renderizações em cada 15 s (renderização sob demanda). FPS em monitor físico não foi medido.' })]),
      h('div', {}, [h('dt', { text: 'Heap JavaScript' }), h('dd', { text: 'Duas leituras de heap (11,44 MB e 9,52 MB) não comprovam ausência de vazamentos. A memória de GPU não foi medida.' })]),
      h('div', {}, [h('dt', { text: '28 testes aprovados' }), h('dd', { text: 'Os 28 testes P2 são os executados naquela bateria. Não equivalem à aprovação integral dos 62 critérios da matriz (35 PASS, 14 PARCIAL, 13 PLANEJADO).' })]),
      h('div', {}, [h('dt', { text: '2,53% de CPU no JH Diagnostics' }), h('dd', { text: 'Auditoria histórica, de versão e condições não identificadas. Não representa a versão 1.5.1 atual.' })])
    ]));
    if (!compact) {
      wrap.appendChild(h('p', { className: 'note', text: 'Ausência de falhas observadas não é segurança comprovada.' }));
      wrap.appendChild(factsList(comp.facts));
    }
    return wrap;
  }

  /* =====================================================================
   * Interfaces — contacto profissional
   * ===================================================================== */
  function renderIo(comp, mode) {
    var compact = mode === 'panel';
    var wrap = h('div', { className: 'io-wrap' });
    var grid = h('div', { className: 'contact-grid' });
    (comp.channels || []).forEach(function (ch) {
      var isMail = ch.href.indexOf('mailto:') === 0;
      var a = h('a', { href: ch.href, className: 'contact-card', 'data-channel': ch.id });
      if (!isMail) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        a.setAttribute('aria-label', ch.label + ' (abre em nova aba)');
      }
      a.appendChild(h('small', { text: ch.label }));
      a.appendChild(h('strong', { text: ch.value }));
      if (ch.note) { a.appendChild(h('span', { className: 'contact-note', text: ch.note })); }
      grid.appendChild(a);
    });
    wrap.appendChild(grid);
    wrap.appendChild(h('p', { className: 'note', text: C.contact.youtubeNote + ' YouTube (secundário): ' }));
    var yt = wrap.lastChild;
    yt.appendChild(extLink('youtube.com/@Jhonhenry557', C.contact.youtube));
    wrap.appendChild(h('p', { text: C.contact.note }));
    wrap.appendChild(h('p', { className: 'note', text: 'Use os canais acima para contato profissional.' }));
    if (!compact) {
      wrap.appendChild(h('h3', { text: 'Site clássico' }));
      wrap.appendChild(h('p', {}, [h('a', { href: document.querySelector('.classic-link').href, text: 'Abrir a versão leve do portfólio' })]));
      wrap.appendChild(factsList(comp.facts));
    }
    return wrap;
  }

  /* ---------- despacho por componente ---------- */
  function componentBody(compId, mode, opts) {
    var comp = C.components[compId];
    if (!comp) { return h('p', { text: 'Componente sem conteúdo.' }); }
    switch (compId) {
      case 'cpu': return renderCpu(comp, mode);
      case 'gpu': return renderGpu(comp, mode, opts);
      case 'ram': return renderRam(comp, mode);
      case 'ssd': return renderSsd(comp, mode);
      case 'mobo': return renderMobo(comp, mode);
      case 'psu': return renderPsu(comp, mode);
      case 'cool': return renderCool(comp, mode);
      case 'io': return renderIo(comp, mode);
      default: return h('p', { text: comp.summary });
    }
  }

  function panelIntro(compId) {
    var comp = C.components[compId];
    return frag([
      h('p', { className: 'panel-kicker', text: comp.kicker + ' · ' + comp.label }),
      h('h2', { text: comp.title }),
      h('p', { className: 'panel-lead', text: comp.summary })
    ]);
  }

  function renderPanel(compId, opts) {
    opts = opts || {};
    var panel = document.getElementById('painel');
    if (!panel || !C.components[compId]) { return; }
    panel.textContent = '';
    var head = h('div', { className: 'panel-head' });
    var closeBtn = h('button', { type: 'button', className: 'panel-close', 'aria-label': 'Fechar painel', text: '×' });
    closeBtn.addEventListener('click', function () {
      if (window.JHC && window.JHC.closePanel) { window.JHC.closePanel(); }
      else { panel.hidden = true; if (window.JHCRouter) { window.JHCRouter.go('#/maquina'); } }
    });
    head.appendChild(closeBtn);
    panel.appendChild(head);
    panel.appendChild(panelIntro(compId));
    panel.appendChild(componentBody(compId, 'panel', opts));
    var sec = COMP_SECTION[compId] || 'sobre';
    panel.appendChild(h('div', { className: 'panel-actions' }, [
      h('a', { className: 'btn primary panel-open', href: '#/direto/' + sec, text: 'Abrir apresentação completa' })
    ]));
    /* R08: fonte/auditoria ficam na documentacao interna, nao na interface publica */
    panel.hidden = false;
    panel.setAttribute('data-comp', compId);
    panel.className = 'panel panel-wide';
    panel.scrollTop = 0;
  }

  function showProjectInPanel(projectId) {
    var slot = document.getElementById('project-slot');
    var p = projectById(projectId);
    if (!slot || !p) { return; }
    slot.textContent = '';
    slot.appendChild(projectDetail(p));
    var cards = document.querySelectorAll('#painel .pcard');
    cards.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-project') === projectId ? 'true' : 'false'); });
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    slot.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }

  /* =====================================================================
   * Modo direto — sete seccoes
   * ===================================================================== */
  function sobreSection() {
    var s = frag([]);
    var p = C.profile;
    var hero = h('div', { className: 'about-grid' }, [
      h('div', { className: 'about-main' }, [
        h('p', { className: 'about-role', text: p.role }),
        h('p', { className: 'sec-lead', text: p.lead }),
        h('p', { text: p.fullText }),
        h('p', { text: p.complementary })
      ]),
      h('aside', { className: 'about-side' }, [
        h('h3', { text: 'Como a IA participa' }),
        h('p', { text: p.aiParticipation }),
        h('p', { className: 'note', text: p.positioningNote + ' ' + p.photos })
      ])
    ]);
    s.appendChild(hero);
    var toc = h('nav', { className: 'about-toc', 'aria-label': 'Atalhos para as seções do modo direto' }, [
      h('a', { href: '#/direto/formacao', text: 'Formação e experiência' }),
      h('a', { href: '#/direto/projetos', text: 'Projetos' }),
      h('a', { href: '#/direto/habilidades', text: 'Habilidades' }),
      h('a', { href: '#/direto/cursos', text: 'Cursos e certificados' }),
      h('a', { href: '#/direto/metodologia', text: 'Metodologia e qualidade' }),
      h('a', { href: '#/direto/contato', text: 'Contato' })
    ]);
    s.appendChild(toc);
    s.appendChild(h('div', { className: 'note', text: 'Projetos futuros (nada implementado): ' + C.future.map(function (f) { return f.title + ' — ' + f.stage; }).join(' · ') }));
    return s;
  }

  function directSection(sec) {
    var s = h('section', { className: 'direct-sec', id: 'sec-' + sec.id, 'aria-labelledby': 'h-' + sec.id });
    s.appendChild(h('p', { className: 'kicker', text: sec.kicker }));
    s.appendChild(h('h2', { id: 'h-' + sec.id, text: sec.title }));
    if (sec.id === 'sobre') {
      s.appendChild(sobreSection());
    } else if (sec.id === 'formacao') {
      s.appendChild(lead(C.components.cpu.summary));
      s.appendChild(componentBody('cpu', 'direct'));
    } else if (sec.id === 'projetos') {
      s.appendChild(lead(C.components.gpu.summary));
      s.appendChild(componentBody('gpu', 'direct'));
    } else if (sec.id === 'habilidades') {
      s.appendChild(lead(C.components.ram.summary));
      s.appendChild(componentBody('ram', 'direct'));
    } else if (sec.id === 'cursos') {
      s.appendChild(lead(C.components.ssd.summary));
      s.appendChild(componentBody('ssd', 'direct'));
    } else if (sec.id === 'metodologia') {
      s.appendChild(lead(C.components.mobo.summary));
      s.appendChild(componentBody('mobo', 'direct'));
      s.appendChild(h('h3', { className: 'sub-h3', text: 'Qualidade e otimização — Refrigeração' }));
      s.appendChild(h('p', { className: 'sec-lead', text: C.components.cool.summary }));
      s.appendChild(componentBody('cool', 'direct'));
    } else if (sec.id === 'contato') {
      s.appendChild(lead(C.components.io.summary));
      s.appendChild(componentBody('io', 'direct'));
    }
    s.appendChild(backToIndex());
    return s;
  }

  function renderDirect() {
    var body = document.getElementById('direct-body');
    if (!body) { return; }
    if (body.getAttribute('data-rendered') === '1') { return; }
    body.textContent = '';
    DIRECT_SECTIONS.forEach(function (sec) { body.appendChild(directSection(sec)); });
    body.setAttribute('data-rendered', '1');
  }

  window.JHCUI = {
    SELECTABLE: SELECTABLE,
    DIRECT_SECTIONS: DIRECT_SECTIONS,
    COMP_SECTION: COMP_SECTION,
    STATE_GROUPS: STATE_GROUPS,
    stateOf: stateOf,
    renderDirect: renderDirect,
    renderPanel: renderPanel,
    showProjectInPanel: showProjectInPanel,
    projectById: projectById,
    projectDetail: projectDetail
  };

  /* fallback minimo: garante o modo direto mesmo se o modulo de boot nao carregar */
  function directFallback() {
    if (location.hash.indexOf('#/direto') === 0) {
      renderDirect();
      var palco = document.getElementById('palco');
      var direto = document.getElementById('direto');
      if (palco) { palco.hidden = true; }
      if (direto) { direto.hidden = false; }
    }
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', directFallback); }
  else { directFallback(); }
})();
