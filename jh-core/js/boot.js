/* JH CORE — boot: rotas por hash, modo direto independente e carregamento tardio do 3D. */
const C = window.JHC_CONTENT;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const REF = 'máquina';
const state = { view: 'maquina', started: false, ready: false, machine: null, pending: null, routeHash: '' };

function parseHash() {
  const raw = (location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'direto') {
    const sect = parts[1] || 'sobre';
    return { view: 'direto', section: sect, project: sect === 'projetos' ? parts[2] : null };
  }
  if (parts[0] === 'maquina') {
    const comp = parts[1] || null;
    const project = parts[2] || null;
    return { view: 'maquina', comp: comp, project: project };
  }
  return { view: 'maquina', comp: null, project: null };
}

function setView(view) {
  state.view = view;
  $('#btn-quality').hidden = view !== 'maquina' || !state.ready;
  const palco = $('#palco');
  const direto = $('#direto');
  palco.hidden = view !== 'maquina';
  direto.hidden = view !== 'direto';
  $$('.nav a').forEach(a => {
    const nav = a.getAttribute('data-nav');
    const active = (view === 'direto' && nav === 'direto') || (view === 'maquina' && nav === 'maquina');
    if (active) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
  });
  document.title = view === 'direto'
    ? 'Modo direto — JH CORE · João Victor Silva de Lima'
    : 'JH CORE — João Victor Silva de Lima · A máquina por trás da mente';
}

function webglSupport() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return true;
  } catch (e) { return false; }
}

function showFallback(title, text) {
  state.ready = false;
  const fb = $('#fallback');
  if (title) $('#fallback-title').textContent = title;
  if (text) $('#fallback-text').textContent = text;
  fb.hidden = false;
  $('#carregando').hidden = true;
  $('#hero').hidden = true;
  $('.controls').hidden = true;
}

function showLoading(text) {
  const l = $('#carregando');
  l.hidden = false;
  $('#carregando-texto').textContent = text || 'Carregando a máquina…';
}

function updateChips(comp) {
  const sel = $('#comp-select');
  if (sel) sel.value = comp || '';
  $('#btn-back').hidden = !comp;
}

function setHint(text) { $('#hint').textContent = text || ''; }

function applyRoute(route, fromHash) {
  state.routeHash = location.hash;
  if (route.view === 'direto') {
    setView('direto');
    window.JHCUI.renderDirect();
    const explicit = (location.hash.match(/^#\/direto\/(.+)$/) || [])[1];
    const project = route.project && document.getElementById('projeto-' + route.project);
    if (project && project.hidden) {
      $$('#sec-projetos .filter[data-value="all"]').forEach(button => button.click());
    }
    const el = project && !project.hidden ? project : (explicit ? document.getElementById('sec-' + route.section) : null);
    $$('.nav a').forEach(a => {
      const current = a.dataset.nav === (explicit ? route.section : 'direto');
      if (current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76), behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    const heading = el ? el.querySelector('h2, h3') : document.getElementById('direct-title');
    if (heading && fromHash) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    return;
  }
  setView('maquina');
  if (!webglSupport()) {
    showFallback('WebGL indisponível neste dispositivo', 'O navegador não oferece WebGL 2. Todo o conteúdo continua disponível no modo direto, sem carregar o modelo 3D.');
    return;
  }
  if (!state.started) {
    state.started = true;
    showLoading('Preparando a cena 3D…');
    import('./app.js?v=20270101').then(mod => {
      state.machine = mod;
      return mod.init({
        canvas: $('#cena'),
        onReady: () => {
          state.ready = true;
          $('#carregando').hidden = true;
          $('#btn-quality').hidden = state.view !== 'maquina';
          setHint('Arraste para orbitar · role para zoom · clique em um componente');
          if (state.pending) {
            const p = state.pending; state.pending = null;
            if (p.explore) { $('#hero').hidden = true; mod.explore(); }
            else runRouteOnMachine(p);
          }
        },
        onProgress: (p) => { showLoading('Carregando a máquina… ' + Math.round(p * 100) + '%'); },
        onError: (msg) => { showFallback('A cena 3D não pôde ser exibida', msg + ' Todo o conteúdo continua disponível no modo direto.'); },
        onSelect: (comp, projectId, extra) => {
          window.JHCUI.renderPanel(comp, { projectId: projectId });
          $('#painel').hidden = false;
          updateChips(comp);
          setHint('Inspeção: arraste para rodar · role ou pinça para aproximar · botões para vistas · Escape para fechar.');
          const target = '#/maquina/' + comp + (projectId ? '/' + projectId : '');
          if (comp && !(extra && extra.fromRoute) && location.hash !== target) history.pushState(null, '', target);
        },
        onDeselect: () => {
          $('#painel').hidden = true;
          updateChips(null);
          setHint('Clique num componente (ou use o seletor) · arraste para orbitar · role para zoom.');
          if (location.hash.indexOf('#/maquina/') === 0) history.pushState(null, '', '#/maquina');
        },
        onState: (s) => {
          const st = s.state || s.phase;
          $('#btn-panel').setAttribute('aria-pressed', s.panel ? 'true' : 'false');
          $('#btn-panel').textContent = s.panel ? 'Fechar painel lateral' : 'Abrir painel lateral';
          $('#btn-explode').setAttribute('aria-pressed', s.exploded ? 'true' : 'false');
          $('#btn-explode').textContent = s.exploded ? 'Sair da vista explodida' : 'Vista explodida (técnica)';
          $('#btn-quality').textContent = 'Qualidade: ' + (s.quality === 'high' ? 'alta' : 'reduzida');
          $('#btn-quality').setAttribute('aria-pressed', s.quality === 'reduced' ? 'true' : 'false');
          $('#btn-back').hidden = !(s.focused || s.exploded || s.inspecting);
          const hints = {
            CLOSED: 'Máquina montada. Use “Explorar a máquina” para abrir o painel lateral e ver o interior.',
            OPENING: 'A abrir o painel lateral…',
            INTERIOR: 'Clique num componente (ou use o seletor) · arraste para orbitar · role para zoom.',
            SELECTING: 'Componente selecionado.',
            EXTRACTING: 'A desmontar o componente selecionado…',
            INSPECTING: 'Inspeção: arraste para rodar · role ou pinça para aproximar · botões para vistas · Escape para fechar.',
            RETURNING: 'A devolver o componente à máquina…',
            REASSEMBLING: 'A remontar…',
            EXPLODED_OVERVIEW: 'Vista explodida (modo técnico). Clique numa peça ou use “Voltar à visão geral”.',
            ERROR_FALLBACK: ''
          };
          if (st && hints[st] !== undefined) setHint(hints[st]);
        }
      });
    }).catch(err => {
      console.error('JH CORE: falha ao carregar o runtime 3D', err);
      showFallback('A cena 3D não pôde ser exibida', 'O runtime 3D não carregou. Todo o conteúdo continua disponível no modo direto.');
    });
    state.pending = route;
    return;
  }
  if (state.ready) runRouteOnMachine(route);
  else state.pending = route;
}

function runRouteOnMachine(route) {
  if (!state.machine || !state.ready) { state.pending = route; return; }
  if (route.comp) state.machine.select(route.comp, { projectId: route.project, fromRoute: true });
  else state.machine.overview();
}

window.JHCRouter = {
  go(hash) {
    if (location.hash === hash) { applyRoute(parseHash(), true); }
    else { location.hash = hash; }
  },
  sync(hash) {
    if (location.hash !== hash) history.pushState(null, '', hash);
  }
};

function wireUI() {
  // Um segundo clique na mesma seção deve voltar a ela após a rolagem.
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#/direto"]');
    if (!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
    if (link.hash === location.hash) {
      e.preventDefault();
      applyRoute(parseHash(), true);
    }
  });
  const machine = () => (state.ready ? state.machine : null);
  $('#btn-explorar').addEventListener('click', () => {
    $('#hero').hidden = true;
    window.JHCRouter.sync('#/maquina');
    const m = machine();
    if (m) m.explore(); else { state.pending = { view: 'maquina', comp: null, project: null, explore: true }; }
  });
  $('#btn-panel').addEventListener('click', () => { const m = machine(); if (m) m.togglePanel(); });
  $('#btn-explode').addEventListener('click', () => { const m = machine(); if (m) m.toggleExplode(); });
  $('#btn-mount').addEventListener('click', () => {
    const m = machine(); if (!m) return;
    $('#hero').hidden = false;
    m.mount();
    history.pushState(null, '', '#/maquina');
    $('#painel').hidden = true; updateChips(null);
  });
  $('#btn-back').addEventListener('click', () => { const m = machine(); if (m) m.back(); });
  $('#btn-quality').addEventListener('click', () => { const m = machine(); if (m) m.toggleQuality(); });
  const compSel = $('#comp-select');
  if (compSel) compSel.addEventListener('change', () => {
    const comp = compSel.value;
    if (!comp) { const m = machine(); if (m) m.back(); return; }
    window.JHCRouter.go('#/maquina/' + comp);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = machine();
      const panelOpen = !$('#painel').hidden;
      const st = window.JHC && window.JHC.getState ? window.JHC.getState() : null;
      if (m && ((st && (st.focused || ['EXTRACTING','SELECTING'].includes(st.state))) || panelOpen || (st && st.project))) { e.preventDefault(); m.back(); }
    }
  });
}

function init() {
  // Mantém os favoritos antigos e as âncoras compartilhadas antes da troca.
  const classic = document.querySelector('.classic-link').href;
  if (/^#(?:inicio|projetos|jh-[a-z-]+|portfolio-profissional|projeto-45|calculadora-web|futuros|sobre|competencias|formacao|estudos|contato)$/.test(location.hash)) {
    location.replace(classic + location.hash);
    return;
  }
  if (!C || !window.JHCUI) {
    $('#palco').hidden = false;
    showFallback('Não foi possível abrir o portfólio interativo', 'Use o site clássico para ver os projetos, os certificados e o contato.');
    $('#fallback .primary').hidden = true;
    return;
  }
  wireUI();
  setHint('');
  const route = parseHash();
  applyRoute(route, false);
  window.addEventListener('hashchange', () => {
    const r = parseHash();
    if (r.view === 'direto') {
      applyRoute(r, true);
    } else {
      // ao voltar para a maquina, o estado ja pode estar sincronizado pelo app
      applyRoute(r, false);
    }
  });
  window.addEventListener('popstate', () => {
    if (location.hash.indexOf('#/direto') === 0) applyRoute(parseHash(), false);
  });
}

document.addEventListener('DOMContentLoaded', init);
