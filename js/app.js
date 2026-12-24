/* ==========================================================
   Permanecer en Él — interacción y movimiento
   ========================================================== */
(() => {
  "use strict";

  const C = window.REGALO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVG = "http://www.w3.org/2000/svg";
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- Scroll suave (Lenis) ---------------- */
  let lenis = null;
  if (window.Lenis && !sinMovimiento) {
    lenis = new window.Lenis({ duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true, touchMultiplier: 1.4 });
    lenis.stop();
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const irA = (el) => {
    if (lenis) lenis.scrollTo(el, { duration: 1.8 });
    else el.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth" });
  };

  /* ---------------- Contenido desde config ---------------- */
  $("#firma").textContent = C.firma || "";

  const lista = $("#lista-recuerdos");
  const romanos = ["i.", "ii.", "iii.", "iv.", "v."];
  (C.recuerdos || []).forEach((r, i) => {
    const art = document.createElement("article");
    art.className = "recuerdo";
    const fotos = (r.fotos || []).slice(0, 2);

    const galeria = document.createElement("div");
    galeria.className = "recuerdo__galeria" + (fotos.length < 2 ? " recuerdo__galeria--una" : "");
    fotos.forEach((f, k) => {
      const fig = document.createElement("figure");
      fig.className = "foto " + (k === 0 ? "foto--principal" : "foto--segunda");
      const img = new Image();
      img.alt = f.alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("load", () => {
        if (k === 0 && img.naturalHeight > img.naturalWidth) fig.classList.add("foto--retrato");
      });
      img.src = f.src;
      fig.appendChild(img);
      galeria.appendChild(fig);
    });

    const info = document.createElement("div");
    info.className = "recuerdo__info";
    info.innerHTML = `
      <span class="recuerdo__num" aria-hidden="true"></span>
      <p class="recuerdo__etiqueta"></p>
      <p class="recuerdo__fecha"></p>
      <h3 class="recuerdo__titulo"><span></span><em></em></h3>
      <p class="recuerdo__texto"></p>
      <blockquote class="recuerdo__verso"><p></p><cite></cite></blockquote>`;
    $(".recuerdo__num", info).textContent = romanos[i] || "";
    $(".recuerdo__etiqueta", info).textContent = r.etiqueta || "";
    $(".recuerdo__fecha", info).textContent = r.fecha || "";
    const [t1, t2] = Array.isArray(r.titulo) ? r.titulo : [r.titulo || "", ""];
    $(".recuerdo__titulo span", info).textContent = t1;
    $(".recuerdo__titulo em", info).textContent = t2;
    $(".recuerdo__texto", info).textContent = r.texto || "";
    if (r.versiculo) {
      $(".recuerdo__verso p", info).textContent = `“${r.versiculo.texto}”`;
      $(".recuerdo__verso cite", info).textContent = r.versiculo.cita;
    } else {
      $(".recuerdo__verso", info).remove();
    }

    art.append(galeria, info);
    lista.appendChild(art);
  });

  /* ---------------- Certificado (adelante / atrás) ---------------- */
  const cert = $("#cert");
  const certC = C.certificado || {};
  $("#cert-adelante").src = certC.adelante || "";
  $("#cert-atras").src = certC.atras || "";
  const chips = $$(".chip[data-lado]");
  const lados = $$(".lado[data-lado]");
  function mostrarLado(lado) {
    cert.setAttribute("aria-pressed", String(lado === "dorso"));
    chips.forEach((c) => { c.classList.toggle("activo", c.dataset.lado === lado); c.setAttribute("aria-pressed", String(c.dataset.lado === lado)); });
    lados.forEach((l) => l.classList.toggle("activo", l.dataset.lado === lado));
  }
  cert.addEventListener("click", () => mostrarLado(cert.getAttribute("aria-pressed") === "true" ? "frente" : "dorso"));
  chips.forEach((c) => c.addEventListener("click", () => mostrarLado(c.dataset.lado)));

  /* ---------------- Versículos palabra por palabra ---------------- */
  const claves = /^(permaneced|permanece|permanecéis|fruto|amigos?|plenitud|completos|corazón|separar|amor|amado|vid|verbo|carne)\b/i;
  $$(".versiculo .palabras").forEach((p) => {
    const palabras = p.textContent.trim().split(/\s+/);
    p.textContent = "";
    palabras.forEach((w, i) => {
      const s = document.createElement("span");
      s.className = "p" + (claves.test(w) ? " clave" : "");
      s.style.setProperty("--i", i);
      s.textContent = w;
      p.append(s, " ");
    });
    p.closest(".versiculo").style.setProperty("--fin", `${palabras.length * 45 + 500}ms`);
  });

  /* ---------------- Apariciones ---------------- */
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -10% 0px" });
  $$(".revelar, .versiculo, .recuerdo").forEach((el) => io.observe(el));
  const ioCap = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); ioCap.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -25% 0px" });
  $$(".capitulo").forEach((el) => ioCap.observe(el));

  /* ---------------- Navegación de pliegues ---------------- */
  const nav = $("#pliegues");
  const contador = $("#contador");
  const capitulos = $$(".capitulo");
  capitulos.forEach((cap, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Pliegue ${i + 1}: ${cap.dataset.titulo}`);
    const etiqueta = document.createElement("span");
    etiqueta.textContent = cap.dataset.titulo;
    b.appendChild(etiqueta);
    b.addEventListener("click", () => irA(cap));
    nav.appendChild(b);
  });
  const botones = $$("button", nav);
  let activo = -1;
  function marcarCapitulo() {
    const medio = innerHeight / 2;
    let i = 0;
    capitulos.forEach((c, j) => { if (c.getBoundingClientRect().top <= medio) i = j; });
    if (i === activo) return;
    activo = i;
    contador.textContent = String(i + 1).padStart(2, "0");
    botones.forEach((b, j) => {
      b.classList.toggle("activo", j === i);
      if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
  }

  /* ---------------- La vid ---------------- */
  const tronco = $("#tronco");
  const ramasG = $("#ramas");
  const largo = tronco.getTotalLength();
  tronco.style.strokeDasharray = largo;
  tronco.style.strokeDashoffset = largo;

  const ramas = [];
  [0.1, 0.19, 0.28, 0.37, 0.46, 0.55, 0.63, 0.71, 0.79, 0.86, 0.93].forEach((f, i) => {
    const P = tronco.getPointAtLength(largo * f);
    const lado = i % 2 === 0 ? -1 : 1;
    const dx = lado * (22 + (i % 3) * 6);
    const fin = { x: P.x + dx, y: P.y - 26 - (i % 2) * 8 };
    const g = document.createElementNS(SVG, "g");

    const rama = document.createElementNS(SVG, "path");
    rama.setAttribute("class", "rama");
    rama.setAttribute("d", `M${P.x} ${P.y} Q ${P.x + dx * 0.55} ${P.y - 4}, ${fin.x} ${fin.y}`);
    g.appendChild(rama);

    const z = document.createElementNS(SVG, "path");
    z.setAttribute("class", "zarcillo");
    z.setAttribute("d", `M${P.x + dx * 0.5} ${P.y - 8} q ${lado * 6} -10 ${lado * 2} -16 q ${-lado * 4} -4 ${-lado * 5} 1 q ${lado} 4 ${lado * 4} 2`);
    g.appendChild(z);

    [{ x: fin.x, y: fin.y, a: lado < 0 ? 200 : -20, s: 1 }, { x: P.x + dx * 0.45, y: P.y - 3, a: lado < 0 ? 140 : 40, s: 0.75 }].forEach((h, k) => {
      const pos = document.createElementNS(SVG, "g");
      pos.setAttribute("transform", `translate(${h.x} ${h.y}) rotate(${h.a}) scale(${h.s})`);
      const hoja = document.createElementNS(SVG, "g");
      hoja.setAttribute("class", "hoja");
      hoja.style.transitionDelay = `${0.35 + k * 0.2}s`;
      hoja.innerHTML = `<path d="M0 0 C 6 -9, 18 -10, 26 0 C 18 10, 6 9, 0 0 Z"/><path d="M1 0 L 22 0" stroke="#2f4f24" stroke-width=".8" fill="none"/>`;
      pos.appendChild(hoja);
      g.appendChild(pos);
    });

    if (f >= 0.5) {
      g.classList.add("fruto");
      const racimo = document.createElementNS(SVG, "g");
      racimo.setAttribute("class", "racimo");
      const cx = P.x + dx * 0.78, cy = P.y + 2;
      const rellenos = i % 2 ? ["uvaOro", "uvaRoja"] : ["uvaRoja", "uvaOro"];
      [[0, 0], [10, 0], [-10, 0], [5, 8.5], [-5, 8.5], [0, 17]].forEach(([ox, oy], k) => {
        const c = document.createElementNS(SVG, "circle");
        c.setAttribute("cx", cx + ox);
        c.setAttribute("cy", cy + oy);
        c.setAttribute("r", 5.6);
        c.setAttribute("fill", `url(#${rellenos[k % 2]})`);
        c.style.transitionDelay = `${0.8 + k * 0.09}s`;
        racimo.appendChild(c);
      });
      g.appendChild(racimo);
    }

    ramasG.appendChild(g);
    const trazos = [rama, z];
    trazos.forEach((p) => {
      const l = p.getTotalLength();
      p.style.strokeDasharray = l;
      p.style.strokeDashoffset = l;
      p.dataset.l = l;
    });
    ramas.push({ g, f, trazos });
  });

  /* ---------------- Bucle de movimiento ---------------- */
  const barra = $("#progreso");
  const numerales = $$(".numeral-gigante");
  let suave = 0;
  function progreso() {
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  }
  function cuadro() {
    const p = progreso();
    suave = sinMovimiento ? p : lerp(suave, p, 0.08);
    const visible = 0.05 + 0.95 * suave;
    tronco.style.strokeDashoffset = largo * (1 - visible);
    barra.style.transform = `scaleX(${suave})`;
    marcarCapitulo();
    ramas.forEach((r) => {
      const ok = visible >= r.f + 0.015;
      if (ok === r.g.classList.contains("crecio")) return;
      r.g.classList.toggle("crecio", ok);
      r.trazos.forEach((t) => { t.style.strokeDashoffset = ok ? 0 : t.dataset.l; });
    });
    if (!sinMovimiento) {
      const vh = innerHeight;
      numerales.forEach((n) => {
        const r = n.parentElement.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const centro = r.top + r.height / 2 - vh / 2;
        n.style.setProperty("--py", `${(centro * -0.18).toFixed(1)}px`);
      });
    }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  /* ---------------- Luz que flota ---------------- */
  const lienzo = $("#luz");
  const ctx = lienzo.getContext("2d");
  let W = 0, H = 0, motas = [];
  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(64, (W * H) / 24000));
    motas = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 0.5 + Math.random() * 1.7, v: 0.08 + Math.random() * 0.22,
      d: (Math.random() - 0.5) * 0.14, t: Math.random() * Math.PI * 2,
      oro: Math.random() < 0.6
    }));
  }
  let ultimoY = scrollY;
  function dibujar() {
    const dy = scrollY - ultimoY; ultimoY = scrollY;
    ctx.clearRect(0, 0, W, H);
    for (const m of motas) {
      if (!sinMovimiento) {
        m.y -= m.v + dy * 0.04 * m.r; m.x += m.d + Math.sin(m.t) * 0.08; m.t += 0.012;
        if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
        if (m.y > H + 10) { m.y = -10; m.x = Math.random() * W; }
      }
      const a = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(m.t * 1.7));
      ctx.beginPath();
      ctx.fillStyle = m.oro ? `rgba(245,200,76,${a})` : `rgba(247,241,230,${a * 0.7})`;
      ctx.shadowColor = m.oro ? "rgba(245,200,76,.8)" : "rgba(247,241,230,.6)";
      ctx.shadowBlur = 8;
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!sinMovimiento && !document.hidden) requestAnimationFrame(dibujar);
  }
  medir(); dibujar();
  addEventListener("resize", medir);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !sinMovimiento) requestAnimationFrame(dibujar); });

  /* ---------------- Música (YouTube) ---------------- */
  const btnMusica = $("#musica");
  let reproductor = null, listo = false, sonando = false, quiereMusica = false;
  const idYT = (() => {
    const u = (C.youtube || "").trim();
    const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : "");
  })();
  function marcar(estado) {
    sonando = estado;
    btnMusica.setAttribute("aria-pressed", String(estado));
    btnMusica.setAttribute("aria-label", estado ? "Pausar música" : "Reproducir música");
  }
  function tocar() { if (listo) { reproductor.unMute(); reproductor.playVideo(); } }
  function pausar() { if (listo) reproductor.pauseVideo(); }

  if (idYT) {
    btnMusica.hidden = false;
    window.onYouTubeIframeAPIReady = () => {
      reproductor = new YT.Player("yt", {
        width: 200, height: 200, videoId: idYT,
        playerVars: { autoplay: 0, controls: 0, start: C.youtubeInicio || 0, loop: 1, playlist: idYT, playsinline: 1, rel: 0 },
        events: {
          onReady: () => { listo = true; reproductor.setVolume(75); if (quiereMusica) tocar(); },
          onStateChange: (e) => { if (e.data === 1) marcar(true); else if (e.data === 2 || e.data === 0) marcar(false); }
        }
      });
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
    btnMusica.addEventListener("click", () => { quiereMusica = !sonando; sonando ? pausar() : tocar(); });
  }

  /* ---------------- Abrir el origami ---------------- */
  const portada = $("#portada");
  $("#origami").addEventListener("click", () => {
    if (portada.classList.contains("abierta")) return;
    portada.classList.add("abierta");
    quiereMusica = true;
    tocar(); // dentro del gesto, para que el navegador permita el sonido
    setTimeout(() => {
      portada.classList.add("oculta");
      document.body.classList.remove("bloqueado");
      document.body.classList.add("listo");
      scrollTo(0, 0);
      if (lenis) lenis.start();
      $("#semilla").classList.add("visible");
    }, sinMovimiento ? 300 : 2900);
  });

  /* ---------------- Interacciones pequeñas ---------------- */
  const mirada = $("#mirada");
  mirada.addEventListener("click", () => mirada.setAttribute("aria-pressed", String(mirada.getAttribute("aria-pressed") !== "true")));
  const nota = $("#nota");
  nota.addEventListener("click", () => nota.setAttribute("aria-expanded", String(nota.getAttribute("aria-expanded") !== "true")));
  $("#volver").addEventListener("click", () => irA($("#semilla")));
})();
