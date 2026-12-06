/* Levitar — interacciones. Sin dependencias. */
(function () {
  "use strict";

  var EMAIL = "hola@levitar.com";
  var root = document.documentElement;
  var reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
  var fineMQ = matchMedia("(hover: hover) and (pointer: fine)");
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------
     Resorte críticamente amortiguado (Apple: damping + response).
     Arranca desde el valor actual y la velocidad actual: interrumpible.
     ------------------------------------------------------------------ */
  function Spring(opts) {
    this.value = opts.value || 0;
    this.velocity = 0; // unidades por segundo
    this.target = this.value;
    this.damping = opts.damping == null ? 1 : opts.damping;
    this.response = opts.response || 0.4;
    this.onUpdate = opts.onUpdate;
    this.onRest = null;
    this.raf = 0;
    this.last = 0;
  }
  Spring.prototype.to = function (target, o) {
    o = o || {};
    this.target = target;
    if (o.velocity != null) this.velocity = o.velocity;
    if (o.damping != null) this.damping = o.damping;
    if (o.response != null) this.response = o.response;
    this.onRest = o.onRest || null;
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.step.bind(this)); }
  };
  Spring.prototype.set = function (v) {
    this.stop(); this.value = v; this.target = v; this.velocity = 0; this.onUpdate(v);
  };
  Spring.prototype.stop = function () { cancelAnimationFrame(this.raf); this.raf = 0; };
  Spring.prototype.step = function (now) {
    var dt = Math.min(0.064, (now - this.last) / 1000);
    this.last = now;
    var k = Math.pow((2 * Math.PI) / this.response, 2);
    var c = (4 * Math.PI * this.damping) / this.response;
    var n = 8, h = dt / n;
    for (var i = 0; i < n; i++) {
      var a = -k * (this.value - this.target) - c * this.velocity;
      this.velocity += a * h;
      this.value += this.velocity * h;
    }
    this.onUpdate(this.value);
    if (Math.abs(this.velocity) < 0.5 && Math.abs(this.value - this.target) < 0.05) {
      this.value = this.target; this.velocity = 0; this.onUpdate(this.value);
      this.raf = 0;
      var cb = this.onRest; this.onRest = null;
      if (cb) cb();
      return;
    }
    this.raf = requestAnimationFrame(this.step.bind(this));
  };

  /* ------------------------------------------------------------------
     Tema claro/oscuro: crossfade suave (sin saltos bruscos de brillo)
     ------------------------------------------------------------------ */
  var themeBtn = $("#theme");
  function syncThemeUI() {
    var dark = root.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    $$('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", dark ? "#0e0f11" : "#ffffff"); });
  }
  syncThemeUI();
  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    var done = false;
    var apply = function () {
      if (done) return; done = true;
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("lv-theme", next); } catch (e) {}
      syncThemeUI();
    };
    if (document.startViewTransition && !reduceMQ.matches) {
      document.startViewTransition(apply);
      setTimeout(apply, 400); // por si el navegador no llega a pintar la transición
    } else apply();
  });

  /* ------------------------------------------------------------------
     Header: borde solo cuando el contenido pasa por debajo
     ------------------------------------------------------------------ */
  var header = $(".site-header");
  var onScroll = function () {
    if (window.scrollY > 4) header.setAttribute("data-scrolled", "");
    else header.removeAttribute("data-scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     Navegación: marcar la sección actual (orientación / wayfinding)
     ------------------------------------------------------------------ */
  var navLinks = $$(".nav-links a");
  if ("IntersectionObserver" in window) {
    var sectionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) {
      var s = document.querySelector(a.getAttribute("href"));
      if (s) sectionIO.observe(s);
    });
  }

  /* ------------------------------------------------------------------
     Menú móvil (popover nativo: Esc y clic fuera gratis)
     ------------------------------------------------------------------ */
  var menu = $("#menu"), menuBtn = $(".menu-btn");
  if (menu && menu.showPopover) {
    menu.addEventListener("toggle", function (e) {
      var open = e.newState === "open";
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.hidePopover(); }); });
  } else if (menu) {
    menu.removeAttribute("popover"); menu.hidden = true;
    menuBtn.addEventListener("click", function () {
      menu.hidden = !menu.hidden; menuBtn.setAttribute("aria-expanded", String(!menu.hidden));
    });
  }

  /* ------------------------------------------------------------------
     Revelado: una sola vez por contenedor
     ------------------------------------------------------------------ */
  var reveals = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ------------------------------------------------------------------
     Cubo del hero: sigue al mouse con resortes independientes en X e Y.
     Decorativo, solo con puntero fino y sin "menos movimiento".
     ------------------------------------------------------------------ */
  var stage = $(".stage"), cube = $(".cube-wrap");
  if (stage && cube) {
    var rx = 0, ry = 0;
    var paint = function () { cube.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)"; };
    var sx = new Spring({ response: 0.9, damping: 0.75, onUpdate: function (v) { rx = v; paint(); } });
    var sy = new Spring({ response: 0.9, damping: 0.75, onUpdate: function (v) { ry = v; paint(); } });
    var hero = $(".hero");
    hero.addEventListener("pointermove", function (e) {
      if (!fineMQ.matches || reduceMQ.matches || e.pointerType !== "mouse") return;
      var r = stage.getBoundingClientRect();
      var nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      var ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      sx.to(-ny * 10); sy.to(nx * 14);
    });
    hero.addEventListener("pointerleave", function () { sx.to(0); sy.to(0); });
    // La animación de entrada usa transform; al terminar, el resorte toma el control.
    cube.addEventListener("animationend", function () { cube.style.animation = "none"; paint(); });
  }

  /* ------------------------------------------------------------------
     Plan interactivo
     ------------------------------------------------------------------ */
  var plan = $("#planForm");
  var onceOut = $("#once"), monthOut = $("#monthly"), seg = $("#seg"), toolSub = $("#toolSub");
  var TOOL = { none: { m: 0, o: 0, sub: "Sin herramienta por ahora", label: "" }, qr: { m: 50, o: 0, sub: "Menú QR, $50 al mes", label: "Menú QR" }, syntra: { m: 50, o: 150, sub: "Syntra, $50 al mes + $150 de implementación", label: "Syntra" } };

  function setNum(el, val) {
    var txt = "$" + val;
    if (el.textContent === txt) return;
    el.textContent = txt;
    if (reduceMQ.matches) return;
    el.classList.remove("ticking"); void el.offsetWidth; el.classList.add("ticking");
  }
  function calc() {
    var marca = plan.marca.checked, redes = plan.redes.checked, tool = plan.tool.value;
    var t = TOOL[tool];
    var once = (marca ? 600 : 0) + t.o;
    var monthly = (redes ? 250 : 0) + t.m;
    setNum(onceOut, once); setNum(monthOut, monthly);
    toolSub.textContent = t.sub;
    var idx = ["none", "qr", "syntra"].indexOf(tool);
    seg.style.setProperty("--i", idx);
    return { marca: marca, redes: redes, tool: t, once: once, monthly: monthly };
  }
  plan.addEventListener("change", calc);
  calc();

  plan.addEventListener("submit", function (e) {
    e.preventDefault();
    var p = calc();
    var parts = [];
    if (p.marca) parts.push("Ecosistema de marca");
    if (p.redes) parts.push("Manejo de redes");
    if (p.tool.label) parts.push(p.tool.label);
    $("#svc").value = parts.length > 1 ? "Un plan combinado" : (parts[0] || "Otra cosa");
    $("#msg").value = "Me interesa este plan: " + (parts.join(" + ") || "todavía no sé") + ". Pago único $" + p.once + " y $" + p.monthly + " al mes.";
    document.getElementById("contacto").scrollIntoView({ behavior: reduceMQ.matches ? "auto" : "smooth" });
    setTimeout(function () { $('#contact [name="n"]').focus({ preventScroll: true }); }, reduceMQ.matches ? 0 : 500);
  });

  /* Botones de servicio: preseleccionan el interés en el formulario */
  $$("[data-svc]").forEach(function (a) {
    a.addEventListener("click", function () { $("#svc").value = a.dataset.svc; });
  });

  /* ------------------------------------------------------------------
     Formulario de contacto: validación en línea, sin esperar al envío
     ------------------------------------------------------------------ */
  var form = $("#contact"), ok = $("#ok"), submit = $(".submit", form);
  var MSG = { n: "Cuéntanos cómo te llamas.", c: "Déjanos un correo o un WhatsApp para responderte." };
  function check(input) {
    var field = input.closest(".field"), err = $(".err", field), bad = !input.value.trim();
    if (bad) { field.setAttribute("data-invalid", ""); err.textContent = MSG[input.name]; input.setAttribute("aria-invalid", "true"); }
    else { field.removeAttribute("data-invalid"); err.textContent = ""; input.removeAttribute("aria-invalid"); }
    return !bad;
  }
  $$("input[required]", form).forEach(function (i) {
    i.addEventListener("blur", function () { if (i.value || i.getAttribute("aria-invalid")) check(i); });
    i.addEventListener("input", function () { if (i.getAttribute("aria-invalid")) check(i); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fields = $$("input[required]", form), valid = fields.map(check).every(Boolean);
    if (!valid) { fields.filter(function (i) { return i.getAttribute("aria-invalid"); })[0].focus(); return; }
    var d = new FormData(form);
    var b = "Nombre: " + d.get("n") + "\nContacto: " + d.get("c") + "\nInterés: " + d.get("s") + "\n\n" + d.get("m");
    submit.classList.add("busy");
    setTimeout(function () {
      submit.classList.remove("busy");
      ok.hidden = false;
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Consulta Levitar: " + d.get("s")) + "&body=" + encodeURIComponent(b);
    }, 200);
  });
})();
