/*
 * Portfólio — João Victor Silva de Lima
 * ---------------------------------------------------------------------------
 * JavaScript sem frameworks e sem dependências externas.
 *
 * O que este arquivo faz:
 *   1. Monta os cartões de projetos a partir de data/projects.js
 *   2. Monta os cartões de formação/certificados a partir de data/certificates.js
 *   3. Mostra os canais de contato configurados em data/site.js (se houver)
 *   4. Abre e fecha o menu de navegação em telas pequenas
 *   5. Aplica uma entrada discreta aos blocos abaixo da primeira dobra
 *   6. Trata erro de carregamento do vídeo e atualiza o ano do rodapé
 *
 * Regra de ouro: nada aqui é obrigatório para ler o conteúdo. Se este arquivo
 * não carregar, o HTML continua legível (há um resumo em <noscript>).
 */
(function () {
  "use strict";

  /* ---------- Dados globais (definidos pelos arquivos em data/) ---------- */
  var site = window.PORTFOLIO_SITE || {};
  var projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  var certificates = Array.isArray(window.PORTFOLIO_CERTIFICATES) ? window.PORTFOLIO_CERTIFICATES : [];

  /* ---------- Utilidades pequenas ---------- */

  // Retorna o primeiro elemento que corresponde ao seletor.
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  // Retorna todos os elementos que correspondem ao seletor, como um array comum.
  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  // Converte um valor em texto limpo (string vazia para qualquer outro tipo).
  function text(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  // Converte texto ou lista em uma lista de textos não vazios.
  function toList(value) {
    if (Array.isArray(value)) {
      return value.map(text).filter(Boolean);
    }
    var single = text(value);
    return single ? [single] : [];
  }

  // Liga externa = começa com http:// ou https:// (abre em nova aba com segurança).
  function isExternal(href) {
    return /^https?:\/\//i.test(href);
  }

  /*
   * Cria um elemento HTML.
   *   tag      nome da tag ("a", "p", "li"...)
   *   attrs    objeto de atributos; "className" vira classe, "text" vira texto
   *   children lista de nós ou textos inseridos dentro do elemento
   */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);

    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "className") {
          node.className = value;
        } else if (key === "text") {
          node.textContent = value;
        } else {
          node.setAttribute(key, value === true ? "" : String(value));
        }
      });
    }

    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });

    return node;
  }

  // Cria um link com aparência de botão. Links externos ganham target e rel seguros.
  function actionLink(href, label, className) {
    var attrs = { href: href, className: className || "btn btn--ghost btn--sm" };
    var children = [document.createTextNode(label)];

    if (isExternal(href)) {
      attrs.target = "_blank";
      attrs.rel = "noopener noreferrer";
      children.push(el("span", { className: "btn__ext", "aria-hidden": "true", text: "↗" }));
      children.push(el("span", { className: "sr-only", text: " (abre em nova aba)" }));
    }

    return el("a", attrs, children);
  }

  // Bloco de detalhes com um título pequeno e um conteúdo.
  function detailBlock(title, contentNodes) {
    return el("div", { className: "details__block" }, [el("h4", { text: title })].concat(contentNodes));
  }

  // Lista vira um parágrafo (1 item) ou uma lista com marcadores (2+ itens).
  function listContent(value) {
    var items = toList(value);
    if (!items.length) return [];
    if (items.length === 1) return [el("p", { text: items[0] })];
    return [
      el(
        "ul",
        null,
        items.map(function (item) {
          return el("li", { text: item });
        })
      )
    ];
  }

  /* ---------- Mídia dos projetos ---------- */

  /*
   * Se o vídeo falhar (arquivo ausente, formato não suportado...), troca o
   * player pela imagem de capa e mostra uma mensagem discreta.
   */
  function watchVideoErrors(videoEl, frame, videoData) {
    function handleError() {
      if (frame.getAttribute("data-failed") === "true") return;
      frame.setAttribute("data-failed", "true");

      if (videoEl.parentNode) videoEl.parentNode.removeChild(videoEl);

      if (text(videoData.poster)) {
        frame.appendChild(
          el("img", {
            className: "media-fallback",
            src: text(videoData.poster),
            alt: text(videoData.alt) || "Imagem de capa da amostra visual"
          })
        );
      }

      var message = el("p", {
        className: "media-error",
        role: "status",
        text: "Não foi possível carregar a demonstração em vídeo neste navegador. A imagem de capa continua disponível."
      });
      frame.parentNode.insertBefore(message, frame.nextSibling);
    }

    var source = videoEl.querySelector("source");
    if (source) source.addEventListener("error", handleError);
    videoEl.addEventListener("error", handleError);
  }

  // Monta a área de mídia do cartão: vídeo (com pôster) ou imagem ou nada.
  function mediaBlock(project) {
    var videoData = project.video;

    if (videoData && text(videoData.src)) {
      var figure = el("figure", { className: "project__media project__media--video" });
      var frame = el("div", { className: "video-frame" });
      var videoEl = el("video", {
        controls: true,
        preload: "none", // nada é baixado até o visitante apertar "reproduzir"
        playsinline: true,
        muted: true, // a amostra não tem áudio
        width: Number(videoData.width) || 1280,
        height: Number(videoData.height) || 720,
        poster: text(videoData.poster) || null
      });
      // Reforça o modo sem áudio também pela propriedade (o atributo basta no HTML
      // estático, mas em elementos criados via JavaScript a propriedade é separada).
      videoEl.muted = true;
      videoEl.defaultMuted = true;

      videoEl.appendChild(
        el("source", { src: text(videoData.src), type: text(videoData.type) || "video/mp4" })
      );
      videoEl.appendChild(
        document.createTextNode("Seu navegador não conseguiu carregar a amostra em vídeo.")
      );

      frame.appendChild(videoEl);
      figure.appendChild(frame);
      watchVideoErrors(videoEl, frame, videoData);

      var caption = el("figcaption", { className: "project__caption" });
      if (text(videoData.caption)) caption.appendChild(el("strong", { text: text(videoData.caption) }));
      if (text(videoData.note)) caption.appendChild(el("span", { text: text(videoData.note) }));
      if (caption.childNodes.length) figure.appendChild(caption);

      return figure;
    }

    if (text(project.image)) {
      var imageFigure = el("figure", { className: "project__media project__figure" });
      var frame = imageFigure;
      if (project.layout === "app" && text(project.repositoryUrl)) {
        frame = el("a", {
          href: text(project.repositoryUrl), className: "project__cover",
          target: "_blank", rel: "noopener noreferrer", tabindex: "-1",
          "aria-label": "Abrir " + project.title + " no GitHub (nova aba)"
        });
        imageFigure.appendChild(frame);
      }
      frame.appendChild(
        el("img", {
          src: text(project.image),
          alt: text(project.imageAlt) || text(project.title),
          loading: "lazy",
          decoding: "async",
          width: 1280,
          height: 720
        })
      );
      if (text(project.imageCaption)) {
        imageFigure.appendChild(
          el("figcaption", { className: "project__caption" }, [
            el("span", { text: text(project.imageCaption) })
          ])
        );
      }
      return imageFigure;
    }

    return null;
  }

  /* ---------- Cartões de projeto ---------- */

  function projectCard(project) {
    var id = text(project.id) || "projeto";
    var titleId = id + "-title";
    var card = el("article", {
      className: "project reveal" + (project.featured ? " project--featured" : project.layout === "app" ? " project--app" : ""),
      id: id,
      "aria-labelledby": titleId
    });

    var media = mediaBlock(project);
    if (media) card.appendChild(media);

    var body = el("div", { className: "project__body" });

    // Linha de metadados: categoria · situação · ano (só o que existir).
    var metaItems = [text(project.category), text(project.status), text(project.year)].filter(Boolean);
    if (metaItems.length) {
      var meta = el("p", { className: "project__meta" });
      metaItems.forEach(function (item, index) {
        if (index > 0) meta.appendChild(el("span", { className: "dot", "aria-hidden": "true" }));
        meta.appendChild(el("span", { text: item }));
      });
      body.appendChild(meta);
    }

    body.appendChild(el("h3", { className: "project__title", id: titleId, text: text(project.title) }));

    if (text(project.summary)) {
      body.appendChild(el("p", { className: "project__summary", text: text(project.summary) }));
    }

    // Números ou destaques curtos (ex.: "104 cenas").
    var highlights = toList(project.highlights);
    if (highlights.length) {
      var stats = el("ul", { className: "stats", "aria-label": "Números do projeto" });
      highlights.forEach(function (item) {
        stats.appendChild(el("li", { text: item }));
      });
      body.appendChild(stats);
    }

    // Tecnologias e ferramentas.
    var technologies = toList(project.technologies);
    if (technologies.length) {
      var tags = el("ul", { className: "tags", "aria-label": "Tecnologias e ferramentas" });
      technologies.forEach(function (item) {
        tags.appendChild(el("li", { text: item }));
      });
      body.appendChild(tags);
    }

    // Botões de acesso direto (só aparecem se a URL existir).
    var actions = el("div", { className: "project__actions" });
    var demoUrl = text(project.demoUrl);
    if (demoUrl) {
      actions.appendChild(
        actionLink(demoUrl, text(project.demoLabel) || "Abrir projeto", "btn btn--primary btn--sm")
      );
    }
    var repositoryUrl = text(project.repositoryUrl);
    if (repositoryUrl) {
      var appCard = project.layout === "app";
      var label = text(project.repositoryLabel) || (appCard ? "Ver no GitHub" : "Ver repositório");
      var link = actionLink(repositoryUrl, label, appCard ? "btn btn--primary btn--sm" : "btn btn--ghost btn--sm");
      link.setAttribute("aria-label", label + " — " + project.title + (isExternal(repositoryUrl) ? " (nova aba)" : ""));
      actions.appendChild(link);
    }
    if (actions.childNodes.length) body.appendChild(actions);

    // Detalhes (elemento nativo <details>: abre e fecha sem JavaScript).
    var detailsBody = el("div", { className: "details__body" });

    if (text(project.objective)) {
      detailsBody.appendChild(detailBlock("Objetivo", [el("p", { text: text(project.objective) })]));
    }

    var description = toList(project.description);
    if (description.length) {
      detailsBody.appendChild(
        detailBlock(
          "Sobre o projeto",
          description.map(function (paragraph) {
            return el("p", { text: paragraph });
          })
        )
      );
    }

    var gridBlocks = [];
    var contribution = listContent(project.contribution);
    if (contribution.length) gridBlocks.push(detailBlock("Participação de João", contribution));
    var aiContribution = listContent(project.aiContribution);
    if (aiContribution.length) gridBlocks.push(detailBlock("Participação da inteligência artificial", aiContribution));
    var result = listContent(project.result);
    if (result.length) gridBlocks.push(detailBlock("Resultado", result));
    if (gridBlocks.length) detailsBody.appendChild(el("div", { className: "details__grid" }, gridBlocks));

    // Links extras (documentação, vídeo completo, etc.), quando existirem.
    var extraLinks = (Array.isArray(project.links) ? project.links : []).filter(function (link) {
      return link && text(link.href) && text(link.label);
    });
    if (extraLinks.length) {
      var linksRow = el("div", { className: "details__links" });
      extraLinks.forEach(function (link) {
        linksRow.appendChild(actionLink(text(link.href), text(link.label), "btn btn--ghost btn--sm"));
      });
      detailsBody.appendChild(linksRow);
    }

    if (text(project.detailsNote)) {
      detailsBody.appendChild(el("p", { className: "details__note", text: text(project.detailsNote) }));
    }

    if (detailsBody.childNodes.length) {
      var details = el("details", { className: "project__details" });
      details.appendChild(
        el("summary", null, [el("span", { text: text(project.detailsLabel) || "Ver detalhes do projeto" })])
      );
      details.appendChild(detailsBody);
      body.appendChild(details);
    }

    card.appendChild(body);
    return card;
  }

  function renderProjects() {
    var mount = $('[data-render="projects"]');
    if (!mount) return;

    mount.textContent = "";

    // Projetos com featured: true vêm primeiro; a ordem dos demais é mantida.
    var ordered = projects.slice().sort(function (a, b) {
      return Number(Boolean(b && b.featured)) - Number(Boolean(a && a.featured));
    });

    ordered.forEach(function (project) {
      if (!project || !text(project.title)) return; // ignora entradas inválidas
      mount.appendChild(projectCard(project));
    });
  }

  /* ---------- Formação e certificados ---------- */

  function certificateCard(cert) {
    var card = el("article", { className: "cert reveal", id: text(cert.id) || null });

    var metaItems = [text(cert.type), text(cert.status), text(cert.date)].filter(Boolean);
    if (metaItems.length) {
      var meta = el("p", { className: "cert__meta" });
      metaItems.forEach(function (item, index) {
        if (index > 0) meta.appendChild(el("span", { className: "sep", "aria-hidden": "true", text: "·" }));
        meta.appendChild(el("span", { text: item }));
      });
      card.appendChild(meta);
    }

    card.appendChild(el("h3", { text: text(cert.title) }));

    if (text(cert.institution)) {
      card.appendChild(el("p", { className: "cert__institution", text: text(cert.institution) }));
    }
    if (text(cert.description)) {
      card.appendChild(el("p", { className: "cert__desc", text: text(cert.description) }));
    }

    if (text(cert.image)) {
      var figure = el("figure");
      figure.appendChild(
        el("img", {
          src: text(cert.image),
          alt: text(cert.imageAlt) || "Imagem de " + text(cert.title),
          loading: "lazy",
          decoding: "async"
        })
      );
      card.appendChild(figure);
    }

    // Botões só são criados quando o arquivo ou o link existir de verdade.
    var links = el("div", { className: "cert__links" });
    if (text(cert.pdfUrl)) {
      links.appendChild(actionLink(text(cert.pdfUrl), "Abrir PDF", "btn btn--ghost btn--sm"));
    }
    if (text(cert.verificationUrl)) {
      links.appendChild(actionLink(text(cert.verificationUrl), "Verificar certificado", "btn btn--ghost btn--sm"));
    }
    if (links.childNodes.length) card.appendChild(links);

    return card;
  }

  function renderCertificates() {
    var mount = $('[data-render="certificates"]');
    if (!mount) return;

    mount.textContent = "";
    certificates.forEach(function (cert) {
      if (!cert || !text(cert.title)) return;
      mount.appendChild(certificateCard(cert));
    });
  }

  /* ---------- Contato ---------- */

  /*
   * Mostra apenas os canais preenchidos em data/site.js.
   * Se nenhum estiver configurado, o aviso estático do HTML é mantido.
   */
  function renderContact() {
    var mount = $('[data-render="contact"]');
    if (!mount) return;

    var contact = site.contact || {};
    var channels = [];

    var email = text(contact.email);
    if (email) channels.push({ label: "E-mail: " + email, href: "mailto:" + email });

    var github = text(contact.github);
    if (github) channels.push({ label: "GitHub", href: github });

    var linkedin = text(contact.linkedin);
    if (linkedin) channels.push({ label: "LinkedIn", href: linkedin });

    var resume = text(contact.resume);
    if (resume) channels.push({ label: "Currículo (PDF)", href: resume });

    if (!channels.length) return;

    mount.textContent = "";
    channels.forEach(function (channel) {
      mount.appendChild(actionLink(channel.href, channel.label, "btn btn--ghost"));
    });
  }

  /* ---------- Menu de navegação móvel ---------- */

  function initNav() {
    var toggle = $(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
      nav.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(!isOpen());
    });

    // Fecha ao escolher um link.
    nav.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest("a")) setOpen(false);
    });

    // Fecha com Esc e devolve o foco ao botão.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Fecha ao clicar fora do menu.
    document.addEventListener("click", function (event) {
      if (isOpen() && !nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });

    // Se a janela crescer para o layout de desktop, limpa o estado aberto.
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && isOpen()) setOpen(false);
    });
  }

  /* ---------- Entrada discreta dos blocos abaixo da primeira dobra ---------- */

  function initReveal() {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    // Só anima o que está fora da tela ao carregar (nada pisca na primeira dobra).
    var items = $all(".reveal").filter(function (item) {
      return item.getBoundingClientRect().top > window.innerHeight * 0.92;
    });
    if (!items.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );

    items.forEach(function (item) {
      item.classList.add("will-reveal");
      observer.observe(item);
    });

    // Rede de segurança: mesmo que a animação não dispare, o conteúdo aparece.
    window.setTimeout(function () {
      $all(".will-reveal").forEach(function (item) {
        if (item.getBoundingClientRect().top < window.innerHeight) item.classList.add("is-visible");
      });
    }, 3000);
  }

  /* ---------- Inicialização ---------- */

  function init() {
    renderProjects();
    renderCertificates();
    renderContact();
    initNav();
    initReveal();

    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
