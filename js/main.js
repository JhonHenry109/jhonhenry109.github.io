(() => {
  "use strict";
  const projects = window.PORTFOLIO_PROJECTS || [];
  const $ = id => document.getElementById(id);
  const list = value => (Array.isArray(value) ? value : [value]).filter(Boolean);
  const root = $("projects-list");
  const down = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v17M4 12l8 8 8-8"/></svg>';
  const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
  const icons = [
    'M2 12h5l3-9 4 18 3-9h5',
    'M3 5h18v14H3z M9 5v14m6-14v14M3 10h6m6 4h6',
    'M2 18h20M4 18V8m16 10V8M2 12c6 0 8-1 10-7 2 6 4 7 10 7M12 5v13',
    'm12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5'
  ];
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function decorate(node, svg) {
    // Somente ícones constantes entram como marcação. Dados sempre usam textContent.
    node.insertAdjacentHTML("beforeend", svg);
    return node;
  }
  function link(href, label, cls = "textlink") {
    const a = el("a", cls, label);
    a.href = href;
    if (href.startsWith("#")) return decorate(a, down);
    if (/^https?:/.test(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return decorate(a, arrow);
  }
  function disclosure(label) {
    const d = el("details");
    d.append(el("summary", "", label));
    return d;
  }
  function map(apps) {
    const map = $("mapa");
    const board = el("div", "board");
    const panel = el("div", "selection");
    panel.id = "escolha";
    panel.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-atomic", "true");
    const circuits = ['M120 65H224L286 150H320','M520 65H416L354 150H320',
      'M120 235H224L286 150H320','M520 235H416L354 150H320'];
    decorate(board, '<svg class="wires" viewBox="0 0 640 300" preserveAspectRatio="none" fill="none" aria-hidden="true">' +
      circuits.map(d => '<path d="' + d + '"/>').join("") + '</svg><div class="die"><svg viewBox="0 0 62 34" width="56" height="32" aria-hidden="true"><path fill="currentColor" d="M17 2h8l-4 20Q19 32 9 32H0l1.6-7H9q4 0 4.6-4ZM30 2h8l-2.3 11H46l2.3-11h8l-6.2 30h-8l2.5-12H34.3l-2.5 12h-8Z"/><path fill="#ff662c" d="M55 25h7l-1.4 7h-7z"/></svg></div>');
    const buttons = apps.map((p, i) => {
      const b = el("button", "node");
      b.setAttribute("aria-controls", panel.id);
      decorate(b, '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="' + icons[i] + '"/></svg>');
      b.append(el("span", "", p.title.replace(/^JH /, "")));
      b.setAttribute("aria-label", p.title);
      b.onclick = () => select(i);
      board.append(b);
      return b;
    });
    board.addEventListener("keydown", e => {
      const diff = {ArrowRight:1, ArrowLeft:-1, ArrowUp:-2, ArrowDown:2}[e.key];
      if (!diff) return;
      e.preventDefault();
      const i = (buttons.indexOf(e.target) + diff + buttons.length) % buttons.length;
      buttons[i].focus();
      select(i);
    });
    function select(index) {
      const p = apps[index];
      if (map.dataset.theme === p.id) return;
      map.dataset.theme = p.id;
      board.dataset.port = index;
      board.style.setProperty("--x",index % 2 ? "1" : "-1");
      board.style.setProperty("--y",index > 1 ? "1" : "-1");
      buttons.forEach((b,i) => {
        b.setAttribute("aria-pressed", String(i === index));
        board.querySelectorAll(".wires path")[i].classList.toggle("live",i === index);
      });
      const symbol = buttons[index].querySelector("svg").cloneNode(true);
      const meta = el("div","selected-label");
      meta.append(symbol, el("span","mono","0" + (index+1) + " / " + p.category));
      const go = link("#" + p.id,"Ver projeto");
      go.setAttribute("aria-label","Ver projeto " + p.title);
      panel.replaceChildren(meta,el("h3","",p.title),el("p","",p.summary),
        el("p","relation",p.relation),go);
    }
    const nav = disclosure("Lista de todos os projetos");
    const items = el("div","index");
    for (const p of projects) items.append(link("#"+p.id,p.title));
    nav.append(items);
    map.append(board, panel, nav);
    select(0);
  }
  function caseFrame(p, index) {
    const item = el("article", "chapter feature");
    item.id = item.dataset.theme = p.id;
    const box = el("div", "wrap");
    const head = el("header", "case-head");
    const info = el("div");
    info.append(el("p", "mono", "0" + (index+1) + " / " + p.category + " · v" + p.version),
      el("h3", "case-title", p.title), el("p", "prose", p.summary));
    head.append(info);
    if (p.repositoryUrl) head.append(link(p.repositoryUrl,"Código no GitHub"));
    const actions = el("div","case-actions");
    if (head.lastChild !== info) actions.append(head.lastChild);
    const back = link("#projetos","Voltar ao mapa","to-map");
    back.onclick = () => document.querySelectorAll(".node")[index]?.click();
    actions.append(back);
    head.append(actions);
    box.append(head);
    item.append(box);
    root.append(item);
    return box;
  }
  function infoBlock(label,value) {
    const block = el("div");
    block.append(el("h4","",label));
    list(value).forEach(text => block.append(el("p","",text)));
    return block;
  }
  function credits(p) {
    const more = disclosure("Processo e autoria");
    more.className = "credits";
    const grid = el("div","roles");
    for (const [label,value] of [
      ["Objetivo",p.objective],["Como funciona",p.description],
      ["Participação de João",p.contribution],["Participação da inteligência artificial",p.aiContribution],
      ["Resultado",p.result],["Ferramentas",list(p.technologies).join(" · ")]
    ]) if(list(value).length) grid.append(infoBlock(label,value));
    more.append(grid);
    return more;
  }
  function capture(p) {
    const fig = el("figure","capture");
    const view = el("a","zoom");
    view.href = p.image;
    view.setAttribute("aria-label", "Ampliar captura de " + p.title);
    const img = el("img");
    img.alt = p.imageAlt || p.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.fetchPriority = "low";
    img.width = p.imageWidth || 1200;
    img.height = p.imageHeight || ({"jh-diagnostics":1856,"jh-studio":834})[p.id] || 675;
    img.src = p.preview || p.image;
    view.append(img);
    const icon = decorate(el("span"),arrow);
    view.append(icon);
    fig.append(view);
    if (p.imageCaption) fig.append(el("figcaption","",p.imageCaption));
    img.onerror = () => view.replaceWith(el("p","prose",img.alt + " Imagem indisponível."));
    view.onclick = e => {
      if (!window.HTMLDialogElement || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const modal = el("dialog");
      modal.setAttribute("aria-label",p.title);
      const close = el("button","close","Fechar ×");
      close.onclick = () => modal.close();
      modal.onclick = event => { if (event.target === modal) modal.close(); };
      modal.onclose = () => { modal.remove(); view.focus({preventScroll:true}); };
      const full = img.cloneNode();
      full.loading = "eager";
      full.src = p.image;
      modal.append(close,full);
      document.body.append(modal);
      modal.showModal();
    };
    return fig;
  }
  function sequence(p,label) {
    const demo = el("div","sequence");
    const nav = el("div","steps");
    nav.setAttribute("role","group");
    nav.setAttribute("aria-label",label);
    const content = el("div","insight");
    content.setAttribute("aria-live","polite");
    const buttons = p.steps.map(([name], i) => {
      const b = el("button","",name);
      b.onclick = () => pick(i);
      nav.append(b);
      return b;
    });
    function pick(i) {
      buttons.forEach((b,n) => b.setAttribute("aria-pressed", String(n === i)));
      const text = el("p","",p.steps[i][1]);
      content.replaceChildren(text);
      demo.dataset.step = i;
      demo.style.setProperty("--step",String(i));
      demo.dispatchEvent(new Event("stepchange"));
      const path = demo.querySelector(".plot path");
      if (path?.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
        path.getAnimations().forEach(a => a.cancel());
        path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:450});
      }
    }
    pick(0);
    demo.append(el("h4","mono",label),nav,content);
    return demo;
  }
  function diagnostics(p, i) {
    const box = caseFrame(p, i);
    if (p.demoUrl) box.querySelector(".case-actions").prepend(link(p.demoUrl,p.demoLabel || "Baixar para Windows","btn bridge-download"));
    const body = el("div","stage");
    const demo = sequence(p,"Dados simulados · o que investigar");
    const plot = el("div", "plot");
    decorate(plot, '<svg viewBox="0 0 400 76" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path pathLength="1" d="M0 63H30L65 61 76 50 103 48 113 36 156 36 185 32 195 10 220 14 253 10 270 14 295 13 310 15 338 17 350 13 380 16 400 14"/></svg>');
    plot.append(el("small","","Curva fictícia para mostrar como investigar um alerta."));
    demo.append(plot);
    body.append(demo,capture(p));
    body.id = "diag-sample";
    box.append(body,credits(p));
  }
  function studio(p, i) {
    const box = caseFrame(p,i);
    const strip = el("div","reel");
    const scene = sequence(p,"Fluxo ilustrativo de uma produção");
    const track = el("div","track");
    track.setAttribute("aria-hidden","true");
    for (let n = 0; n < 6; n++) track.append(el("span","",String(n+1).padStart(2,"0")));
    scene.querySelector(".steps").before(track);
    strip.append(capture(p),scene);
    box.append(strip,credits(p));
  }
  function bridge(p, i) {
    const box = caseFrame(p,i);
    const stage = el("div","stage");
    const actions = box.querySelector(".case-actions");
    if (p.releaseUrl) actions.prepend(link(p.releaseUrl,"GitHub Releases"));
    if (p.androidUrl) actions.prepend(link(p.androidUrl,"Android 11+ · APK","btn bridge-download"));
    if (p.demoUrl) actions.prepend(link(p.demoUrl,p.demoLabel || "Baixar para Windows","btn bridge-download"));
    const guide = sequence(p,"Simulação do mês · exemplo conceitual");
    const ledger = el("div","ledger");
    const label = el("label","","Empresa fictícia");
    const picker = el("select");
    label.append(picker);
    const sheet = el("div","sheet");
    sheet.setAttribute("aria-live","polite");
    p.samples.forEach(([name]) => picker.append(el("option","",name)));
    const money = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
    function organize() {
      const [name,area,income,cost] = p.samples[picker.selectedIndex];
      const step = Number(guide.dataset.step);
      sheet.replaceChildren(el("p","sector",area + " · Simulação de um mês"));
      sheet.setAttribute("aria-label",name);
      if (!step) {
        sheet.append(el("p","","Selecione Registros para organizar as entradas e saídas do mês."));
        return;
      }
      const entries = [["Entradas",income],["Saídas",cost]];
      if (step === 2) entries.push(["Diferença",income-cost]);
      for (const [key,value] of entries) {
        const line = el("div","entry");
        line.append(el("span","",key),el("strong","",money.format(value)));
        line.style.setProperty("--amount",String(Number(value)/income));
        sheet.append(line);
      }
    }
    guide.addEventListener("stepchange",organize);
    picker.onchange = organize;
    organize();
    ledger.append(label,sheet);
    guide.append(ledger);
    if (p.roadmap) guide.append(el("p","future",p.roadmap));
    const media = el("div","bridge-media");
    const controls = el("div","views");
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Telas e demonstração do JH Bridge");
    const views = [];
    if (p.image) views.push(["Painel", () => capture(p)]);
    if (p.mobile?.image) views.push(["Android", () => {
      const figure = capture({title:p.title + " · Android", ...p.mobile});
      figure.classList.add("phone-view");
      return figure;
    }]);
    if (p.scan?.image) views.push(["Digitalização", () => capture({title:p.title + " · digitalização", ...p.scan})]);
    if (p.video?.src) views.push(["Vídeo", () => movie(p.video)]);
    const screen = el("div","bridge-view");
    screen.id = p.id + "-telas";
    function show(index) {
      const button = controls.children[index];
      if (button.getAttribute("aria-pressed") === "true") return;
      screen.querySelector("video")?.pause();
      screen.replaceChildren(views[index][1]());
      Array.from(controls.children).forEach(b => b.setAttribute("aria-pressed",String(b === button)));
    }
    views.forEach(([name],index) => {
      const b = el("button","",name);
      b.setAttribute("aria-controls",screen.id);
      b.onclick = () => show(index);
      controls.append(b);
    });
    if (views.length > 1) media.append(controls);
    if (views.length) {
      media.append(screen);
      show(0);
      stage.append(media,guide);
    } else {
      stage.append(guide);
    }
    box.append(stage);
    const route = list(p.connection).filter(item => Array.isArray(item) && item[0] && item[1]);
    if (route.length) {
      const flow = el("ol","bridge-flow");
      flow.setAttribute("aria-label","Como o Bridge conecta os aparelhos");
      for (const [label, detail] of route) {
        const part = el("li");
        part.append(el("strong","",label),el("span","",detail));
        flow.append(part);
      }
      box.append(flow);
    }
    box.append(credits(p));
  }
  function method(p,i) {
    const box = caseFrame(p,i);
    const body = el("div","method");
    const question = el("div");
    question.append(el("h4","",p.question),el("p","prose",p.problem),el("p","prose",p.origin));
    const flow = sequence(p,"Ciclo de produção");
    const path = el("div","loop");
    path.setAttribute("aria-hidden","true");
    p.steps.forEach(() => path.append(el("i")));
    flow.querySelector(".steps").before(path);
    body.append(question,flow);
    const facts = el("dl","facts");
    p.facts.forEach(([value,key]) => {
      const pair = el("div");
      pair.append(el("dt","",key),el("dd","",value));
      facts.append(pair);
    });
    const research = el("div","research");
    research.append(infoBlock("Como funciona hoje",p.record),infoBlock("O que quero testar",p.roadmap));
    box.append(body,facts,el("p","prose",p.result),research);
    for (const entry of list(p.evidence)) {
      if (entry.label && entry.href) box.append(link(entry.href,entry.label));
    }
    box.append(credits(p));
  }
  function education(cert) {
    const item = el("div","course");
    item.id = cert.id;
    const kind = [cert.type,cert.institution,cert.hours,cert.date].filter(Boolean).join(" · ");
    if (kind) item.append(el("p","mono",kind));
    item.append(el("h3","",cert.title));
    if (cert.status) item.append(el("p","status",cert.status));
    if (cert.description) item.append(el("p","",cert.description));
    if (list(cert.skills).length) item.append(el("p","skills-line","Competências: " + list(cert.skills).join(" · ")));
    if (cert.image) item.append(capture({ ...cert, imageCaption:cert.imageAlt }));
    if (cert.pdfUrl) {
      const pdf = link(cert.pdfUrl,"Abrir certificado (PDF)");
      pdf.setAttribute("aria-label", cert.title + " (PDF em nova aba)");
      pdf.target = "_blank";
      pdf.rel = "noopener noreferrer";
      item.append(pdf);
    }
    if (cert.verificationUrl) item.append(link(cert.verificationUrl,"Verificar certificado"));
    $("certificates-list").append(item);
  }
  function movie(v) {
    const fig = el("figure","movie");
    const video = el("video");
    video.controls = true;
    video.preload = "none";
    video.setAttribute("loading","lazy");
    video.playsInline = true;
    video.width = v.width || 1280;
    video.height = v.height || 720;
    if (v.poster) video.poster = v.poster;
    video.setAttribute("aria-label",v.caption || "Amostra visual");
    video.onerror = () => {
      const fail = el("p","prose","O vídeo não carregou.");
      if (v.poster) fail.append(" ",link(v.poster,"Ver imagem de capa"));
      video.replaceWith(fail);
    };
    video.src = v.src;
    fig.append(video);
    const desc = [v.caption,v.note].filter(Boolean).join(" ");
    if (desc) fig.append(el("figcaption","",desc));
    if (v.transcript) {
      const alt = disclosure("Descrição das cenas");
      alt.className = "transcript";
      alt.append(el("p","",v.transcript));
      fig.append(alt);
    }
    return fig;
  }
  function basic(p) {
    const item = el("article","chapter other");
    item.id = p.id;
    const box = el("div","wrap");
    const grid = el("div","extra");
    const info = el("div");
    const meta = [p.category,p.status,p.year].filter(Boolean).join(" · ");
    if (meta) info.append(el("p","mono",meta));
    info.append(el("h3","",p.title));
    if (p.summary) info.append(el("p","prose",p.summary));
    if (p.demoUrl) info.append(link(p.demoUrl,p.demoLabel || "Abrir projeto"));
    if (p.repositoryUrl) info.append(link(p.repositoryUrl,"Código no GitHub"));
    for (const x of list(p.links)) if (x.href && x.label) info.append(link(x.href,x.label,x.primary ? "btn" : "textlink"));
    grid.append(info);
    if (p.video?.src) grid.append(movie(p.video));
    else if (p.image) grid.append(capture(p));
    box.append(grid);
    if ([p.objective,p.description,p.contribution,p.aiContribution,p.technologies,p.result].some(x=>list(x).length)) box.append(credits(p));
    item.append(box);
    if (p.layout === "showcase") root.prepend(item);
    else root.append(item);
  }
  function journal() {
    const block = el("section","chapter");
    block.id = "evolucao";
    const wrap = el("div","wrap");
    wrap.append(el("p","label","Documentação"),el("h3","case-title","Caderno de versões"));
    projects.filter(p => p.change).forEach(p => {
      const log = disclosure(p.title);
      const version = p.version ? "v" + p.version : p.status;
      if (version) log.firstChild.prepend(el("span","mono",version));
      log.append(el("p","prose",p.change),link("#"+p.id,"Voltar ao projeto"));
      wrap.append(log);
    });
    block.append(wrap);
    root.append(block);
  }
  async function copy(text) {
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch {}
    const area = el("textarea");
    area.value = text;
    area.setAttribute("readonly","");
    area.setAttribute("aria-hidden","true");
    area.style.cssText = "position:fixed;top:-100px;opacity:0";
    document.body.append(area);
    area.select();
    let done = false;
    try { done = document.execCommand("copy"); } catch {}
    area.remove();
    return done;
  }
  function contact() {
    const c = window.PORTFOLIO_SITE?.contact || {};
    const target = $("contact-links");
    const status = $("copy-status");
    target.replaceChildren();
    for (const [label,href] of [["GitHub",c.github],["E-mail",c.email && "mailto:"+c.email],
      ["LinkedIn",c.linkedin],["YouTube",c.youtube],["Currículo (PDF)",c.resume]]) {
      if (href) target.append(link(href,label,target.children.length ? "btn" : "btn primary"));
    }
    if (c.email) {
      const btn = el("button","btn copy");
      btn.type = "button";
      btn.setAttribute("aria-label","Copiar o endereço de e-mail " + c.email);
      const label = document.createTextNode("Copiar e-mail");
      btn.append(label);
      decorate(btn,'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>');
      let timer = 0;
      btn.onclick = async () => {
        const done = await copy(c.email);
        clearTimeout(timer);
        btn.classList.toggle("done",done);
        label.textContent = done ? "E-mail copiado" : "Copiar e-mail";
        if (status) status.textContent = done
          ? c.email + " copiado para a área de transferência."
          : "Não foi possível copiar automaticamente. Selecione o endereço acima e copie.";
        timer = setTimeout(() => { btn.classList.remove("done"); label.textContent = "Copiar e-mail"; },2600);
      };
      target.append(btn);
    }
    if (!target.childElementCount) {
      $("contact-copy").textContent = "Ainda não há canais públicos de contato.";
      if (status) status.textContent = "";
    }
    target.hidden = !target.childElementCount;
    $("year").textContent = String(new Date().getFullYear());
  }
  function plans(items) {
    const host = $("futuros-list");
    if (!host) return;
    host.replaceChildren();
    // Somente desenhos constantes entram como marcação; dados usam textContent.
    const art = {
      voice: '<svg class="plan-art" viewBox="0 0 280 96" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><g class="voice-bars" stroke-width="3">' +
        [14,26,42,60,34,70,46,84,54,88,42,72,32,56,22,30].map((h,i) => '<path d="M' + (22 + i*16) + ' ' + (48 - h/2) + 'V' + (48 + h/2) + '"/>').join("") + '</g></svg>',
      game: '<svg class="plan-art" viewBox="0 0 280 96" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round"><g stroke-width="1.2" opacity=".5">' +
        [[56,48],[100,26],[100,70],[144,48],[188,26],[188,70],[232,48]].map(([x,y]) => '<path d="M' + (x-44) + ' ' + y + 'L' + x + ' ' + (y-22) + 'L' + (x+44) + ' ' + y + 'L' + x + ' ' + (y+22) + 'Z"/>').join("") + '</g>' +
        '<path class="route" pathLength="1" stroke-width="2.4" d="M26 62 56 48 100 26 144 48 188 70 252 64"/><g fill="currentColor" stroke="none"><circle cx="56" cy="48" r="3.4"/><circle cx="144" cy="48" r="3.4"/><circle cx="188" cy="70" r="3.4"/></g></svg>'
    };
    for (const p of items) {
      const card = el("article","plan");
      card.id = p.id;
      card.dataset.accent = p.accent === "game" ? "game" : "voice";
      card.append(el("p","plan-stage",p.stage || "Projeto futuro"));
      const fig = el("div","plan-figure");
      fig.innerHTML = art[card.dataset.accent];
      card.append(fig,el("h3","",p.title));
      if (p.nameStatus) card.append(el("p","name-status",p.nameStatus));
      if (p.summary) card.append(el("p","prose plan-summary",p.summary));
      if (list(p.goals).length) {
        const block = el("div","plan-goals");
        block.append(el("h4","",p.goalsLabel || "Objetivos futuros"));
        const ul = el("ul");
        list(p.goals).forEach(g => ul.append(el("li","",g)));
        block.append(ul);
        card.append(block);
      }
      if (p.note) card.append(el("p","plan-note",p.note));
      host.append(card);
    }
  }
  function studies(items) {
    const host = $("studies-list");
    if (!host) return;
    host.replaceChildren();
    if (!items.length) {
      const box = el("div","studies-empty");
      box.append(el("p","status-line","Em preparação · nenhum vídeo publicado"));
      for (let n = 1; n <= 2; n++) {
        const row = el("div","slot");
        row.append(el("span","no","Gravação 0" + n),
          el("span","desc","Em edição pelo autor. Título, descrição e duração serão definidos antes da publicação."),
          el("span","tag","Em edição"));
        box.append(row);
      }
      host.append(box);
      return;
    }
    for (const s of items) {
      const card = el("article","study");
      if (s.id) card.id = s.id;
      const grid = el("div","study-grid");
      const info = el("div");
      const meta = [s.date,s.duration].filter(Boolean).join(" · ");
      if (meta) info.append(el("p","mono",meta));
      info.append(el("h3","",s.title));
      list(s.description).forEach(t => info.append(el("p","prose",t)));
      if (list(s.tools).length) info.append(el("p","prose","Ferramentas demonstradas: " + list(s.tools).join(" · ")));
      if (list(s.chapters).length) {
        const ch = disclosure("Capítulos");
        const ol = el("ol","chapters");
        for (const pair of s.chapters) if (Array.isArray(pair) && pair[0] && pair[1]) {
          const li = el("li");
          li.append(el("span","mono",pair[0]),el("span","",pair[1]));
          ol.append(li);
        }
        ch.append(ol);
        info.append(ch);
      }
      for (const l of list(s.links)) if (l.href && l.label) info.append(link(l.href,l.label));
      if (s.projectId) info.append(link("#" + s.projectId,"Ver o projeto relacionado"));
      grid.append(info);
      if (s.video) grid.append(movie({ src:s.video, poster:s.cover, caption:s.title, note:s.duration ? "Duração: " + s.duration : "" }));
      else if (s.cover) grid.append(capture({ image:s.cover, preview:s.cover, imageAlt:s.coverAlt || s.title, title:s.title, imageCaption:"" }));
      card.append(grid);
      host.append(card);
    }
  }
  function planTrack(items) {
    const map = $("mapa");
    if (!map || !items.length) return;
    const block = el("div","plan-track");
    block.append(el("p","mono","Em planejamento · projetos futuros"));
    const links = el("div","plan-links");
    for (const p of items) links.append(link("#" + p.id,p.title));
    block.append(links,el("p","plan-track-note","Conceitos e objetivos futuros. Nada foi implementado."));
    map.after(block);
  }
  contact();
  (window.PORTFOLIO_CERTIFICATES || []).forEach(education);
  const layouts = { "jh-diagnostics":diagnostics, "jh-studio":studio, "jh-bridge":bridge, "jh-universal-production":method };
  projects.forEach((p,i) => (layouts[p.id] || basic)(p,i));
  const future = window.PORTFOLIO_FUTURE || [];
  plans(future);
  studies(window.PORTFOLIO_STUDIES || []);
  if (projects.length >= 4) map(projects.slice(0,4));
  planTrack(future);
  if (projects.some(p => p.change)) journal();
})();
