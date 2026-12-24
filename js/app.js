/* ==========================================================
   Permanecer en Él — interacción y animaciones
   ========================================================== */
(() => {
  "use strict";

  const C = window.REGALO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVG = "http://www.w3.org/2000/svg";

  /* ---------------- Contenido desde config ---------------- */
  $("#firma").textContent = C.firma || "";

  const certificado = $("#certificado");
  const marco = certificado.closest(".marco");
  if (C.certificado) {
    certificado.addEventListener("error", () => marco.classList.add("sin-foto"));
    certificado.src = C.certificado;
  } else {
    marco.classList.add("sin-foto");
  }

  const hojaSVG = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 54 C 10 26, 30 10, 56 8 C 54 34, 38 54, 10 54 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 54 C 24 40, 36 28, 48 16" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
  const linea = $("#linea");
  (C.recuerdos || []).forEach((r) => {
    const li = document.createElement("li");
    li.className = "recuerdo revelar";
    li.innerHTML = `
      <figure class="recuerdo__foto${r.foto ? "" : " sin-foto"}">
        <img alt="" loading="lazy">
        <span class="ilustracion">${hojaSVG}</span>
      </figure>
      <div class="recuerdo__texto-bloque">
        <p class="recuerdo__etiqueta"></p>
        <p class="recuerdo__fecha"></p>
        <h3 class="recuerdo__titulo"></h3>
        <p class="recuerdo__texto"></p>
      </div>`;
    $(".recuerdo__etiqueta", li).textContent = r.etiqueta || "";
    $(".recuerdo__fecha", li).textContent = r.fecha || "";
    $(".recuerdo__titulo", li).textContent = r.titulo || "";
    $(".recuerdo__texto", li).textContent = r.texto || "";
    const img = $("img", li);
    img.alt = r.titulo || "Recuerdo";
    if (r.foto) {
      img.addEventListener("error", () => img.parentElement.classList.add("sin-foto"));
      img.src = r.foto;
    }
    linea.appendChild(li);
  });

  /* ---------------- Versículos palabra por palabra ---------------- */
  const claves = /^(permaneced|permanece|permanecéis|permanecer|fruto|amigos?|plenitud|completos|corazón|separar|amor|amado|vid|verbo|carne)\b/i;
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
    p.closest(".versiculo").style.setProperty("--fin", `${palabras.length * 55 + 500}ms`);
  });

  /* ---------------- Apariciones al hacer scroll ---------------- */
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  $$(".revelar, .versiculo, .capitulo").forEach((el) => io.observe(el));

  /* ---------------- Navegación de pliegues ---------------- */
  const nav = $("#pliegues");
  const capitulos = $$(".capitulo");
  const romanos = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
  capitulos.forEach((cap, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Pliegue ${romanos[i]}: ${cap.dataset.titulo}`);
    b.innerHTML = `<span>${romanos[i]} · ${cap.dataset.titulo}</span>`;
    b.addEventListener("click", () => cap.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth" }));
    nav.appendChild(b);
  });
  const botones = $$("button", nav);
  const ioNav = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = capitulos.indexOf(e.target);
      botones.forEach((b, j) => {
        b.classList.toggle("activo", j === i);
        if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  capitulos.forEach((c) => ioNav.observe(c));

  /* ---------------- La vid que crece ---------------- */
  const tronco = $("#tronco");
  const ramasG = $("#ramas");
  const largo = tronco.getTotalLength();
  tronco.style.strokeDasharray = largo;
  tronco.style.strokeDashoffset = largo;

  const ramas = [];
  const puntos = [0.1, 0.19, 0.28, 0.37, 0.46, 0.55, 0.63, 0.71, 0.79, 0.86, 0.93];
  puntos.forEach((f, i) => {
    const P = tronco.getPointAtLength(largo * f);
    const lado = i % 2 === 0 ? -1 : 1;
    const dx = lado * (22 + (i % 3) * 6);
    const fin = { x: P.x + dx, y: P.y - 26 - (i % 2) * 8 };

    const g = document.createElementNS(SVG, "g");
    g.dataset.umbral = f;

    const rama = document.createElementNS(SVG, "path");
    rama.setAttribute("class", "rama");
    rama.setAttribute("d", `M${P.x} ${P.y} Q ${P.x + dx * 0.55} ${P.y - 4}, ${fin.x} ${fin.y}`);
    g.appendChild(rama);

    // Zarcillo en espiral
    const z = document.createElementNS(SVG, "path");
    z.setAttribute("class", "zarcillo");
    const zx = P.x + dx * 0.5, zy = P.y - 8;
    z.setAttribute("d", `M${zx} ${zy} q ${lado * 6} -10 ${lado * 2} -16 q ${-lado * 4} -4 ${-lado * 5} 1 q ${lado * 1} 4 ${lado * 4} 2`);
    g.appendChild(z);

    // Hojas
    const hojas = [
      { x: fin.x, y: fin.y, a: lado < 0 ? 200 : -20, s: 1 },
      { x: P.x + dx * 0.45, y: P.y - 3, a: lado < 0 ? 140 : 40, s: 0.75 }
    ];
    hojas.forEach((h, k) => {
      const pos = document.createElementNS(SVG, "g");
      pos.setAttribute("transform", `translate(${h.x} ${h.y}) rotate(${h.a}) scale(${h.s})`);
      const hoja = document.createElementNS(SVG, "g");
      hoja.setAttribute("class", "hoja");
      hoja.style.transitionDelay = `${0.35 + k * 0.2}s`;
      hoja.innerHTML = `<path d="M0 0 C 6 -9, 18 -10, 26 0 C 18 10, 6 9, 0 0 Z"/><path d="M1 0 L 22 0" stroke="#2f4f24" stroke-width=".8" fill="none"/>`;
      pos.appendChild(hoja);
      g.appendChild(pos);
    });

    // Racimos (fruto) en la parte alta
    if (f >= 0.5) {
      g.classList.add("fruto");
      const racimo = document.createElementNS(SVG, "g");
      racimo.setAttribute("class", "racimo");
      const cx = P.x + dx * 0.78, cy = P.y + 2;
      const rellenos = i % 2 ? ["uvaOro", "uvaRoja"] : ["uvaRoja", "uvaOro"];
      const offs = [[0, 0], [10, 0], [-10, 0], [5, 8.5], [-5, 8.5], [0, 17]];
      offs.forEach(([ox, oy], k) => {
        const c = document.createElementNS(SVG, "circle");
        c.setAttribute("cx", cx + ox);
        c.setAttribute("cy", cy + oy);
        c.setAttribute("r", 5.6);
        c.setAttribute("fill", `url(#${rellenos[k % 2 === 0 ? 0 : 1]})`);
        c.style.transitionDelay = `${0.8 + k * 0.09}s`;
        racimo.appendChild(c);
      });
      g.appendChild(racimo);
    }

    ramasG.appendChild(g);
    [rama, z].forEach((p) => {
      const l = p.getTotalLength();
      p.style.strokeDasharray = l;
      p.style.strokeDashoffset = l;
      p.dataset.l = l;
    });
    ramas.push({ g, f, trazos: [rama, z] });
  });

  let pendiente = false;
  function crecer() {
    pendiente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    const visible = 0.05 + 0.95 * p;
    tronco.style.strokeDashoffset = largo * (1 - visible);
    ramas.forEach((r) => {
      const ok = visible >= r.f + 0.015;
      if (ok === r.g.classList.contains("crecio")) return;
      r.g.classList.toggle("crecio", ok);
      r.trazos.forEach((t) => { t.style.strokeDashoffset = ok ? 0 : t.dataset.l; });
    });
  }
  addEventListener("scroll", () => {
    if (!pendiente) { pendiente = true; requestAnimationFrame(crecer); }
  }, { passive: true });
  addEventListener("resize", crecer);

  /* ---------------- Luz que flota (canvas) ---------------- */
  const lienzo = $("#luz");
  const ctx = lienzo.getContext("2d");
  let W = 0, H = 0, motas = [];
  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (W * H) / 22000));
    motas = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.5 + Math.random() * 1.8,
      v: 0.08 + Math.random() * 0.25,
      d: (Math.random() - 0.5) * 0.15,
      t: Math.random() * Math.PI * 2,
      oro: Math.random() < 0.55
    }));
  }
  function dibujar() {
    ctx.clearRect(0, 0, W, H);
    for (const m of motas) {
      if (!sinMovimiento) {
        m.y -= m.v; m.x += m.d + Math.sin(m.t) * 0.08; m.t += 0.012;
        if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
      }
      const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(m.t * 1.7));
      ctx.beginPath();
      ctx.fillStyle = m.oro ? `rgba(244,197,66,${a})` : `rgba(246,239,226,${a * 0.7})`;
      ctx.shadowColor = m.oro ? "rgba(244,197,66,.8)" : "rgba(246,239,226,.6)";
      ctx.shadowBlur = 8;
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!sinMovimiento && !document.hidden) requestAnimationFrame(dibujar);
  }
  medir();
  dibujar();
  addEventListener("resize", medir);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !sinMovimiento) requestAnimationFrame(dibujar); });

  /* ---------------- Música (YouTube) ---------------- */
  const btnMusica = $("#musica");
  let reproductor = null, listo = false, sonando = false, quiereMusica = false;
  const idYT = (() => {
    const u = (C.youtube || "").trim();
    if (!u) return "";
    const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : "");
  })();

  function marcar(estado) {
    sonando = estado;
    btnMusica.setAttribute("aria-pressed", String(estado));
    btnMusica.setAttribute("aria-label", estado ? "Pausar música" : "Reproducir música");
  }
  function tocar() { if (listo) { reproductor.playVideo(); marcar(true); } }
  function pausar() { if (listo) { reproductor.pauseVideo(); marcar(false); } }

  if (idYT) {
    btnMusica.hidden = false;
    window.onYouTubeIframeAPIReady = () => {
      reproductor = new YT.Player("yt", {
        width: 1, height: 1, videoId: idYT,
        playerVars: { autoplay: 0, controls: 0, start: C.youtubeInicio || 0, loop: 1, playlist: idYT, playsinline: 1 },
        events: {
          onReady: () => { listo = true; reproductor.setVolume(70); if (document.body.classList.contains("listo") && quiereMusica) tocar(); },
          onStateChange: (e) => { if (e.data === 1) marcar(true); else if (e.data === 2) marcar(false); }
        }
      });
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
    btnMusica.addEventListener("click", () => (sonando ? pausar() : tocar()));
  }

  /* ---------------- Abrir el origami ---------------- */
  const portada = $("#portada");
  const origami = $("#origami");
  origami.addEventListener("click", () => {
    if (portada.classList.contains("abierta")) return;
    portada.classList.add("abierta");
    quiereMusica = true;
    tocar(); // dentro del gesto del usuario, para que el navegador lo permita
    setTimeout(() => {
      portada.classList.add("oculta");
      document.body.classList.remove("bloqueado");
      document.body.classList.add("listo");
      scrollTo(0, 0);
      crecer();
      $("#semilla").classList.add("visible");
    }, sinMovimiento ? 300 : 3000);
  }, { once: false });

  /* ---------------- Interacciones pequeñas ---------------- */
  const mirada = $(".mirada__boton");
  mirada.addEventListener("click", () => {
    mirada.setAttribute("aria-pressed", String(mirada.getAttribute("aria-pressed") !== "true"));
  });

  const nota = $("#nota");
  nota.addEventListener("click", () => {
    nota.setAttribute("aria-expanded", String(nota.getAttribute("aria-expanded") !== "true"));
  });

  $("#volver").addEventListener("click", () => $("#semilla").scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth" }));

  crecer();
})();
