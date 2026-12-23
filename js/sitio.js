(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const raiz = document.documentElement;

  // Cabecera: transparente sobre la foto, sólida al bajar
  const cab = $('[data-cabecera]');
  const alBajar = () => cab.classList.toggle('solida', scrollY > 24);
  addEventListener('scroll', alBajar, { passive: true }); alBajar();

  // Menú del celular
  const bm = $('[data-menu-boton]');
  const menu = abierto => { cab.classList.toggle('abierta', abierto); bm.setAttribute('aria-expanded', abierto); bm.textContent = abierto ? 'Cerrar' : 'Menú'; };
  bm.addEventListener('click', () => menu(!cab.classList.contains('abierta')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('abierta')) { menu(false); bm.focus(); } });

  // Modo claro y oscuro
  $('[data-tema-boton]').addEventListener('click', () => {
    const oscuro = raiz.dataset.tema ? raiz.dataset.tema === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
    raiz.dataset.tema = oscuro ? 'claro' : 'oscuro';
    try { localStorage.setItem('levitar-tema', raiz.dataset.tema); } catch (e) {}
  });

  // Titular palabra por palabra
  $$('[data-palabras]').forEach(h => {
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.split(' ').map((p, i) => `<span aria-hidden="true" style="--i:${i}">${p}</span>`).join(' ');
  });

  // Filtros del portafolio (también con portafolio.html#redes)
  const grilla = $('[data-grilla]');
  if (grilla) {
    const botones = $$('[data-filtro]');
    const filtrar = f => {
      botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.filtro === f));
      $$('li', grilla).forEach(li => { li.hidden = f !== 'todos' && !li.dataset.tipo.split(' ').includes(f); });
    };
    botones.forEach(b => b.addEventListener('click', () => { filtrar(b.dataset.filtro); history.replaceState(null, '', b.dataset.filtro === 'todos' ? location.pathname : '#' + b.dataset.filtro); }));
    const inicial = location.hash.slice(1);
    if (botones.some(b => b.dataset.filtro === inicial)) filtrar(inicial);
  }

  // Ampliar imágenes
  const visor = $('[data-visor]');
  if (visor) {
    $$('[data-ampliar]').forEach(b => b.addEventListener('click', () => { const o = $('img', b), d = $('img', visor); d.src = o.src; d.alt = o.alt; visor.showModal(); }));
    visor.addEventListener('click', e => { if (e.target === visor || e.target.tagName === 'IMG') visor.close(); });
  }

  // Contacto: abre WhatsApp con lo que se escribió
  const f = $('[data-contacto]');
  if (f) {
    const pedido = new URLSearchParams(location.search).get('interes');
    if (pedido && [...f.interes.options].some(o => o.value === pedido)) f.interes.value = pedido;
    f.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const texto = `Hola Levitar, soy ${d.nombre}.\nMe interesa: ${d.interes}\n\n${d.mensaje}`;
      const url = `https://wa.me/${f.dataset.whatsapp}?text=${encodeURIComponent(texto)}`;
      window.open(url, '_blank', 'noopener');
      const enlace = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'Abrir WhatsApp' });
      $('[data-aviso]').replaceChildren('Si no se abrió WhatsApp, usá este enlace: ', enlace);
    });
  }
})();
