(() => {
  "use strict";
  const mast = document.querySelector(".mast");
  const github = window.PORTFOLIO_SITE?.contact?.github;
  const hub = /** @type {HTMLAnchorElement} */ (mast.querySelector(".hub"));
  if (github) hub.href = github;
  else hub.remove();

  const toggle = document.getElementById("toggle");
  const nav = document.querySelector("#nav");
  const mobile = matchMedia("(max-width:840px)");
  function menu(show) {
    toggle.setAttribute("aria-expanded", String(show));
    toggle.setAttribute("aria-label", show ? "Fechar menu" : "Abrir menu");
  }
  toggle.hidden = false;
  mast.classList.add("ready");
  toggle.addEventListener("click", () => menu(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", e => { if (e.target instanceof Node && !toggle.contains(e.target)) menu(false); });
  document.addEventListener("focusin", e => {
    if (e.target instanceof Node && e.target !== toggle && !nav.contains(e.target)) menu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      menu(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", () => menu(false));

  // Mede os capítulos apenas ao mudar o layout. A rolagem consulta os valores em memória.
  const links = [...nav.querySelectorAll("a")];
  let positions = [], current, frame = 0;
  function update() {
    frame = 0;
    const y = window.scrollY + innerHeight * .33;
    let next = links[0];
    for (const [top, link] of positions) if (y >= top) next = link;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) next = links.at(-1);
    if (current === next) return;
    links.forEach(a => a.removeAttribute("aria-current"));
    next.setAttribute("aria-current", "location");
    current = next;
  }
  function measure() {
    positions = links.map(a => /** @type {[number, HTMLAnchorElement]} */ ([document.getElementById(a.hash.slice(1))?.offsetTop ?? Infinity, a]))
      .sort(([x], [y]) => x - y);
    update();
  }
  // Só os sinais do circuito e o traçado animam ao entrar no campo de visão.
  const targets = ".chip,.board,.plot,.stamp,.feature,.timeline,.courses,.plans,.studies,.other,.explorer";
  const parts = new Set();
  const scenes = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      target.classList.toggle("visible", isIntersecting);
      if (!isIntersecting && target.matches(".chip")) target.classList.add("settled");
      if (isIntersecting) target.classList.add("visited");
    });
  }, {rootMargin:"-66px 0px 0px"}) : null;
  function start() {
    document.querySelectorAll(targets).forEach(node => parts.add(node));
    parts.forEach(node => scenes?.observe(node));
    measure();
  }
  document.addEventListener("DOMContentLoaded",start,{once:true});
  const observer = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
  observer?.observe(document.body);
  if (!observer) {
    window.addEventListener("resize",measure);
    document.addEventListener("toggle",measure,true);
  }
  document.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener("pageshow", () => { start(); observer?.observe(document.body); });
  window.addEventListener("pagehide", () => {
    observer?.disconnect();
    scenes?.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
  });
})();
