/* Todas as consultas ficam dentro de uma sessão explicitamente iniciada.
   Sem persistência, identificação de hardware, extensões do usuário ou envio. */
(() => {
  "use strict";
  const sample = document.getElementById("diag-sample");
  if (!sample) return;
  function ui(tag, text = "", cls = "") {
    const x = document.createElement(tag);
    x.className = cls;
    x.textContent = text;
    return x;
  }
  const modes = ui("div","","modes");
  modes.setAttribute("role","group");
  modes.setAttribute("aria-label","Modo de demonstração");
  const example = ui("button","Demonstração ilustrativa");
  const browser = ui("button","Análise do navegador");
  const panel = ui("div","","local-test");
  panel.id = "analise";
  modes.append(example,browser);
  const intro = ui("div");
  intro.append(ui("h4","Somente nesta aba","mono"),
    ui("p","Com a sua autorização, consulto os processadores lógicos disponíveis, a memória aproximada e o suporte a WebGL. Meço também o carregamento e o intervalo entre quadros desta página. Quando possível, estimo a memória da aplicação.","prose"),
    ui("p","Os resultados ficam nesta aba, sem envio ou armazenamento. O aplicativo de desktop pode consultar sensores que a página não acessa. Esta amostra não diagnostica o computador.","prose"));
  const run = ui("button","Analisar meu navegador","btn");
  const reset = ui("button","Limpar análise","textlink");
  const controls = ui("div","","actions");
  controls.append(run,reset);
  const message = ui("p","","notice");
  message.setAttribute("role","status");
  const rows = ui("dl","","readings");
  panel.append(intro,controls,message,rows);
  sample.before(modes);
  sample.after(panel);
  const unavailable = "Indisponível";
  let ticket = 0, active = false, frame = 0, timer = 0;
  function stop(label = "") {
    ticket++;
    if (frame) cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    active = false;
    run.disabled = false;
    reset.hidden = true;
    rows.replaceChildren();
    message.textContent = label;
    panel.removeAttribute("aria-busy");
  }
  function mode(live) {
    stop();
    example.setAttribute("aria-pressed",String(!live));
    browser.setAttribute("aria-pressed",String(live));
    example.setAttribute("aria-controls",sample.id);
    browser.setAttribute("aria-controls",panel.id);
    sample.hidden = live;
    panel.hidden = !live;
  }
  mode(false);
  example.onclick = () => mode(false);
  browser.onclick = () => { if (panel.hidden) mode(true); };
  reset.onclick = () => {
    stop(active ? "Análise cancelada." : "Resultados apagados.");
    run.focus({preventScroll:true});
  };
  window.addEventListener("pagehide",() => stop());
  document.addEventListener("visibilitychange",() => {
    if (document.hidden && active) stop("Análise interrompida ao sair da aba.");
  });

  function read(fn) {
    try { return fn(); } catch { return undefined; }
  }
  function graphics() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    for (const id of ["webgl2","webgl"]) {
      const context = read(() => canvas.getContext(id,{antialias:false}));
      if (!context) continue;
      read(() => context.getExtension("WEBGL_lose_context")?.loseContext());
      return id === "webgl2" ? "WebGL 2" : "WebGL";
    }
  }
  function result(title,value,source,note) {
    const row = ui("div");
    const dd = ui("dd",value || unavailable);
    dd.append(ui("small",value ? source : "Sem leitura nesta sessão"),ui("p",note));
    row.append(ui("dt",title),dd);
    rows.append(row);
  }
  const ms = n => Number.isFinite(n) && n > 0 ? n.toLocaleString("pt-BR",{maximumFractionDigits:1}) + " ms" : "";
  run.onclick = () => {
    if (active) return;
    stop();
    active = true;
    const session = ticket;
    run.disabled = true;
    reset.textContent = "Cancelar";
    reset.hidden = false;
    panel.setAttribute("aria-busy","true");
    message.textContent = "Consultando os recursos disponíveis…";
    reset.focus({preventScroll:true});
    let count = 0, start = 0, interval = 0;
    const perf = read(() => window.performance);
    function finish(bytes = 0) {
      if (ticket !== session || !active) return;
      clearTimeout(timer);
      active = false;
      result("Memória da aplicação",bytes > 0 ? (bytes / 1048576).toLocaleString("pt-BR",{maximumFractionDigits:1})+" MiB" : "",
        "Estimativa da aplicação","Requer API compatível, conexão segura e isolamento entre origens. Não representa a RAM total.");
      message.textContent = rows.querySelectorAll("small").length &&
        [...rows.querySelectorAll("small")].every(s => s.textContent.startsWith("Sem leitura"))
        ? "Nenhuma das leituras está disponível neste navegador." : "Análise concluída. Os valores refletem apenas esta sessão.";
      panel.removeAttribute("aria-busy");
      run.disabled = false;
      reset.textContent = "Limpar análise";
    }
    function summarize() {
      if (ticket !== session || !active) return;
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(timer);
      frame = 0;
      result("Intervalo entre quadros",ms(interval),"Medição da página","Média de 12 intervalos de atualização da aba. Não é um teste de velocidade da GPU.");
      const measure = read(() => perf?.measureUserAgentSpecificMemory);
      if (!window.isSecureContext || !window.crossOriginIsolated || typeof measure !== "function") {
        finish();
        return;
      }
      message.textContent = "Aguardando a estimativa de memória da aplicação…";
      timer = window.setTimeout(() => finish(),2500);
      const pending = read(() => measure.call(perf));
      if (!pending) { finish(); return; }
      pending.then(data => finish(data.bytes), () => finish());
    }
    function tick(time) {
      if (ticket !== session || !active) return;
      if (!count) start = time;
      if (++count === 13) {
        interval = (time-start)/12;
        summarize();
      } else frame = requestAnimationFrame(tick);
    }
    timer = window.setTimeout(() => {
      if (ticket !== session) return;
      const cores = read(() => window.navigator.hardwareConcurrency);
      const memory = read(() => window.navigator.deviceMemory);
      const nav = read(() => perf?.getEntriesByType?.("navigation")?.[0]);
      result("Processadores lógicos",cores > 0 ? String(cores) : "","Informação do navegador","Quantidade disponível para esta página. Pode diferir do número de núcleos físicos.");
      result("Memória do dispositivo",memory > 0 ? "≈ "+memory.toLocaleString("pt-BR")+" GiB" : "","Estimativa do navegador","Faixa arredondada e limitada pelo navegador. Não indica a quantidade exata instalada.");
      result("Contexto gráfico",graphics(),"Compatibilidade","Verifica se é possível criar um contexto WebGL, sem identificar a placa.");
      result("Carregamento",ms(nav?.loadEventEnd),"Medição da página","Do início da navegação ao fim do evento de carregamento.");
      message.textContent = "Observando os intervalos entre quadros…";
      if (typeof window.requestAnimationFrame !== "function") { summarize(); return; }
      timer = window.setTimeout(summarize,1500);
      frame = requestAnimationFrame(tick);
    },0);
  };
})();
