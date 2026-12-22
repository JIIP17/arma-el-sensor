/* Arma el sensor — un juego de un solo botón.
 *
 * Las piezas son las del despiece del sensor de campo de enginelx.com. Todo se mide en los píxeles de esa imagen
 * (768 × 1376): `y` es donde queda cada pieza con el sensor cerrado. Sin librerías ni compilación.
 */

const EN = (new URLSearchParams(location.search).get("l") ?? navigator.language).toLowerCase().startsWith("en");
const tactil = matchMedia("(pointer: coarse)").matches;
const T = EN
  ? {
      titulo: "Build the sensor", bajada: "Seven parts, one button. Drop each one right on the center and the dry field comes to life.",
      jugar: "Play", otra: "Play again", seguir: "Continue", pausa: "Paused", bajadaPausa: "Your sensor is waiting, right where you left it.", compartir: "Share", copiado: "Copied",
      guia: tactil ? "Tap to drop the part" : "Press <kbd>Space</kbd> or click to drop the part", hecho: "Made by", sonidoSi: "Mute", sonidoNo: "Turn sound on", pausar: "Pause",
      fin: (n) => (n === 0 ? "So close" : n === 1 ? "One sensor planted" : `${n} sensors planted`), bajadaFin: "You ran out of spare parts.",
      puntos: "Points", precision: "Accuracy", mejor: "Best", repuestos: (n) => `Spare parts left: ${n}`, sensor: (n, c) => `Sensor ${n}${c ? " · " + c : ""}`,
      perfecto: "Perfect", bien: "Good", justo: "Just made it", falla: (n) => (n ? `It fell off · ${n} left` : "It fell off"), listo: "Sensor online",
      climas: { calma: "", viento: "wind", noche: "at night", temblor: "tremor" },
      pistas: { viento: "The wind pushes to the right: aim a little to the left", noche: "Only the part is lit: drop it as it crosses the center", temblor: "The ground is shaking: follow the sensor as it sways" },
      texto: (n, p) => (n ? `I planted ${n === 1 ? "a field sensor" : n + " field sensors"} with ${p}% accuracy. Can you beat me?` : "I almost planted a field sensor. Your turn?"),
      escena: "Game scene", cargando: "Loading…", sinRed: "Some images did not load. Check your connection and try again.", reintentar: "Try again", noCopiado: "Could not copy",
    }
  : {
      titulo: "Arma el sensor", bajada: "Siete piezas, un botón. Suelta cada una justo en el centro y el campo seco cobra vida.",
      jugar: "Jugar", otra: "Otra vez", seguir: "Seguir", pausa: "En pausa", bajadaPausa: "Tu sensor te espera, tal como lo dejaste.", compartir: "Compartir", copiado: "Copiado",
      guia: tactil ? "Toca para soltar la pieza" : "Pulsa <kbd>Espacio</kbd> o haz clic para soltar la pieza", hecho: "Hecho por", sonidoSi: "Silenciar", sonidoNo: "Activar el sonido", pausar: "Pausar",
      fin: (n) => (n === 0 ? "Estuviste cerca" : n === 1 ? "Plantaste un sensor" : `Plantaste ${n} sensores`), bajadaFin: "Te quedaste sin piezas de repuesto.",
      puntos: "Puntos", precision: "Precisión", mejor: "Récord", repuestos: (n) => `Repuestos: ${n}`, sensor: (n, c) => `Sensor ${n}${c ? " · " + c : ""}`,
      perfecto: "Perfecto", bien: "Bien", justo: "Justo", falla: (n) => (n > 1 ? `Se cayó · quedan ${n}` : n ? "Se cayó · queda 1" : "Se cayó"), listo: "Sensor en línea",
      climas: { calma: "", viento: "con viento", noche: "de noche", temblor: "con temblor" },
      pistas: { viento: "El viento empuja a la derecha: apunta un poco a la izquierda", noche: "Solo se ilumina la pieza: suéltala cuando cruce el centro", temblor: "El suelo tiembla: sigue el vaivén del sensor" },
      texto: (n, p) => (n ? `Planté ${n === 1 ? "un sensor" : n + " sensores"} de campo con ${p} % de precisión. ¿Me ganas?` : "Casi planto un sensor de campo. ¿Te animas?"),
      escena: "Escena del juego", cargando: "Cargando…", sinRed: "No se cargaron algunas imágenes. Revisa tu conexión y vuelve a intentarlo.", reintentar: "Reintentar", noCopiado: "No se pudo copiar",
    };

/* ───────────── Piezas ───────────── */
const CX = 387;
const PIEZAS = [
  { n: "bateria", w: 50, h: 120, y: 755, abierta: 707 },
  { n: "copa", w: 181, h: 129, y: 651, abierta: 578 },
  { n: "bandeja", w: 152, h: 57, y: 672, abierta: 515 },
  { n: "placa", w: 150, h: 54, y: 666, abierta: 449 },
  { n: "junta", w: 172, h: 60, y: 650, abierta: 378 },
  { n: "bisel", w: 212, h: 70, y: 642, abierta: 302 },
  { n: "cristal", w: 213, h: 77, y: 635, abierta: 225 },
];
/** Orden de pintado: la copa va en dos capas para que la bandeja y la placa queden dentro. */
const PINTADO = ["bateria", "copa_fondo", "bandeja", "placa", "copa_frente", "junta", "bisel", "cristal"];
const ARRIBA = 262; // altura a la que viaja la pieza
const RIEL = 182;
const VISTA = { arriba: 0, alto: 1348 };

const $ = (id) => document.getElementById(id);
document.documentElement.lang = EN ? "en" : "es"; document.title = T.titulo; $("lienzo").setAttribute("aria-label", T.escena);
$("titulo").textContent = T.titulo; $("hecho").textContent = T.hecho; $("guia").innerHTML = T.guia;

const img = {};
const cargar = () =>
  Promise.all(
    ["barra", "tierra", "bateria", "copa_fondo", "copa_frente", "bandeja", "placa", "junta", "bisel", "cristal"].map((n) => {
      img[n] = new Image();
      img[n].src = `piezas/${n}.webp`;
      return img[n].decode();
    }),
  );
for (let listo = false; !listo; ) {
  $("bajada").textContent = T.bajada; $("jugar").textContent = T.cargando; $("jugar").disabled = true;
  try { await cargar(); listo = true; } catch {
    // Sin las piezas no hay juego: se avisa y se vuelve a intentar cuando la persona lo pida.
    $("bajada").textContent = T.sinRed; $("jugar").textContent = T.reintentar; $("jugar").disabled = false;
    await new Promise((seguir) => $("jugar").addEventListener("click", seguir, { once: true }));
  }
}
$("jugar").textContent = T.jugar; $("jugar").disabled = false;

/* ───────────── Utilidades ───────────── */
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = (x) => ((x = limitar(x, 0, 1)), x * x * (3 - 2 * x));
const sale = (x) => 1 - (1 - limitar(x, 0, 1)) ** 4;
let semilla = 7;
/** Azar con semilla: el campo es siempre el mismo y la demostración se puede repetir. */
const azar = () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const guardado = {
  leer: (k, d) => { try { return JSON.parse(localStorage.getItem("arma-el-sensor:" + k)) ?? d; } catch { return d; } },
  poner: (k, v) => { try { localStorage.setItem("arma-el-sensor:" + k, JSON.stringify(v)); } catch { /* sin almacenamiento: se juega igual */ } },
};

/* ───────────── Sonido, sintetizado ───────────── */
const sonido = {
  si: guardado.leer("sonido", true), ctx: null,
  abrir() { try { if (this.si && !this.ctx) this.ctx = new (window.AudioContext ?? window.webkitAudioContext)(); this.ctx?.resume?.(); } catch { /* navegador sin Web Audio: se juega en silencio */ } },
  nota(f, dur, { tipo = "sine", vol = 0.12, hasta = f, en = 0 } = {}) {
    if (!this.si || !this.ctx) return;
    const t = this.ctx.currentTime + en, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, hasta), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  cae() { this.nota(520, 0.22, { tipo: "triangle", vol: 0.035, hasta: 170 }); },
  encaja() { this.nota(165, 0.16, { vol: 0.24, hasta: 62 }); this.nota(1500, 0.03, { tipo: "square", vol: 0.03, hasta: 500 }); },
  perfecto(racha) { const f = 523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(racha - 1, 7)] / 12); this.encaja(); this.nota(f, 0.5, { vol: 0.13 }); this.nota(f * 2, 0.35, { vol: 0.05, en: 0.03 }); },
  falla() { this.nota(230, 0.42, { tipo: "sawtooth", vol: 0.07, hasta: 58 }); },
  listo() { [0, 4, 7, 12].forEach((s, i) => this.nota(392 * 2 ** (s / 12), 0.6, { vol: 0.11, en: i * 0.085 })); [0.5, 0.95, 1.4].forEach((en) => this.nota(1320, 0.3, { vol: 0.04, en })); },
};

/* ───────────── Estado ───────────── */
const CLIMAS = ["calma", "viento", "noche", "temblor"];
const PERFECTO = 9, BIEN = 27, JUSTO = 48;
/** Empuje del viento mientras la pieza cae: sin corregir la puntería, la batería (la que más cae) entra «justo». */
const EMPUJE = 300;
const e = {
  modo: "menu", // menu · juego · listo · fin
  pausa: false, t: 0, puntos: 0, racha: 0, repuestos: 3, sensores: 0, aciertos: [],
  clima: "calma", puestas: 0, pieza: null, caidas: [], chispas: [], anillos: [], ondas: [],
  golpe: 0, golpeV: 0, sacudida: 0, vida: 0, luz: 0, desliza: 0, oscuro: 0, tiembla: 0, abierto: 1, menuEn: 0, mejor: guardado.leer("mejor", 0),
};
let ancho = 0, alto = 0, escala = 1, mitad = 0;

/** Vaivén del sensor con temblor. `tiembla` sube y baja de a pocos para que no salte al empezar ni al completarlo. */
const base = () => Math.sin(e.t * 1.7) * 30 * e.tiembla;
const viento = () => (e.clima === "viento" ? 1 : 0);

/** Mitad del recorrido del riel: lo que cabe en la pantalla, sin pasarse. */
const recorrido = () => Math.max(40, Math.min(400, mitad - 118));
function nuevaPieza() {
  // En pantallas angostas el recorrido es corto: el ritmo sube para que la pieza cruce el centro a la misma velocidad.
  const v = 500 * (1 + 0.1 * Math.min(e.sensores, 12)) * (1 + 0.045 * e.puestas);
  e.pieza = { i: e.puestas, fase: azar() < 0.5 ? -Math.PI / 2 : Math.PI / 2, ritmo: v / recorrido(), x: 0, y: ARRIBA, vy: 0, vx: 0, suelta: false, edad: 0 };
}

function empezar() {
  sonido.abrir();
  Object.assign(e, { modo: "juego", pausa: false, puntos: 0, racha: 0, repuestos: 3, sensores: 0, aciertos: [], clima: "calma", puestas: 0, caidas: [], chispas: [], anillos: [], ondas: [], vida: 0, luz: 0, desliza: 0, abierto: 0 });
  $("menu").hidden = true; $("marcador").hidden = false; $("guia").innerHTML = T.guia; $("guia").hidden = false;
  nuevaPieza(); e.pieza.edad = -0.35; pintarMarcador(); // un doble clic en «Jugar» no suelta la primera pieza
}

function soltar() {
  const p = e.pieza;
  if (e.modo !== "juego" || e.pausa || !p || p.suelta || p.edad < 0.12) return;
  p.suelta = true; p.vx = 0; $("guia").hidden = true; sonido.cae();
}

function avisar(texto, clase = "") {
  const a = $("aviso");
  a.className = ""; void a.offsetWidth; // reinicia la animación
  a.textContent = texto; a.className = `sube ${clase}`;
}

function caer(p, dx) {
  // La pieza toca el borde y se va rodando hacia el lado del error.
  e.caidas.push({ n: PIEZAS[p.i].n, x: CX + p.x, y: p.y, vx: Math.sign(dx || 1) * (170 + azar() * 120), vy: -260, g: 0, vg: Math.sign(dx || 1) * (2.4 + azar() * 2) });
  e.repuestos--; e.racha = 0; e.sacudida = 1; e.aciertos.push(0); sonido.falla(); avisar(T.falla(e.repuestos), "falla"); pintarMarcador();
  if (e.repuestos <= 0) { e.pieza = null; e.modo = "fin"; e.finEn = e.t + 1.1; } else nuevaPieza();
}

function encajar(p, dx) {
  const d = Math.abs(dx), y = PIEZAS[p.i].y + PIEZAS[p.i].h * 0.5;
  e.aciertos.push(1 - 0.5 * Math.max(0, d - PERFECTO) / (JUSTO - PERFECTO));
  e.golpeV += 95; p.dx = dx;
  if (d <= PERFECTO) {
    e.racha++; e.puntos += 100 * Math.min(e.racha, 5); sonido.perfecto(e.racha); avisar(e.racha > 1 ? `${T.perfecto} ×${Math.min(e.racha, 5)}` : T.perfecto, "perfecto");
    e.anillos.push({ y, t: 0 });
    for (let k = 0; k < (quieto.matches ? 0 : 26); k++) { const a = azar() * Math.PI * 2, v = 120 + azar() * 330; e.chispas.push({ x: CX + base() + Math.cos(a) * 70, y: y + Math.sin(a) * 18, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.55 - 90, t: 0, dura: 0.45 + azar() * 0.5 }); }
  } else { e.racha = 0; e.puntos += d <= BIEN ? 60 : 30; sonido.encaja(); avisar(d <= BIEN ? T.bien : T.justo); }
  e.asienta = { i: p.i, dx, t: 0 };
  e.puestas++;
  if (e.puestas === PIEZAS.length) {
    e.pieza = null; e.modo = "listo"; e.listoEn = e.t; e.sensores++; e.puntos += 200 + 50 * e.sensores;
    if (e.repuestos < 3) e.repuestos++;
    e.saluda = true; sonido.listo();
  } else nuevaPieza();
  pintarMarcador();
}

function siguiente() {
  Object.assign(e, { modo: "juego", puestas: 0, vida: 0, luz: 0, desliza: 0, ondas: [], asienta: null, clima: e.sensores < 4 ? CLIMAS[e.sensores] : CLIMAS[Math.floor(azar() * 4)] });
  if (T.pistas[e.clima]) { $("guia").textContent = T.pistas[e.clima]; $("guia").hidden = false; }
  nuevaPieza(); pintarMarcador();
}

function terminar() {
  const p = precision();
  if (e.puntos > e.mejor) { e.mejor = e.puntos; guardado.poner("mejor", e.mejor); }
  e.modo = "menu"; e.acabo = true; e.menuEn = e.t; $("aviso").className = ""; $("guia").hidden = true;
  $("titulo").textContent = T.fin(e.sensores); $("bajada").textContent = T.bajadaFin; $("jugar").textContent = T.otra; $("compartir").hidden = false; $("compartir").textContent = T.compartir;
  $("resumen").replaceChildren(...[[T.puntos, e.puntos.toLocaleString("en-US")], [T.precision, EN ? `${p}%` : `${p} %`], [T.mejor, e.mejor.toLocaleString("en-US")]].map(([a, b]) => { const d = document.createElement("div"), k = document.createElement("dt"), v = document.createElement("dd"); k.textContent = a; v.textContent = b; d.append(k, v); return d; }));
  $("resumen").hidden = false; $("marcador").hidden = true; $("menu").hidden = false; $("jugar").focus({ preventScroll: true });
}
const precision = () => (e.aciertos.length ? Math.round((100 * e.aciertos.reduce((a, b) => a + b, 0)) / e.aciertos.length) : 0);

function pausar(si) {
  if (e.modo !== "juego" && e.modo !== "listo") return;
  e.pausa = si; $("menu").hidden = !si; $("aviso").className = "";
  if (si) { $("titulo").textContent = T.pausa; $("bajada").textContent = T.bajadaPausa; $("jugar").textContent = T.seguir; $("resumen").hidden = true; $("compartir").hidden = true; $("jugar").focus({ preventScroll: true }); }
}

/* ───────────── Avance ───────────── */
function avanzar(dt) {
  if (e.pausa) return;
  e.t += dt;
  const p = e.pieza;
  if (p) {
    p.edad += dt;
    if (!p.suelta) { p.fase += p.ritmo * dt; p.x = Math.sin(p.fase) * recorrido(); }
    else {
      p.vy += 5200 * dt; p.y += p.vy * dt;
      if (viento()) { p.vx += EMPUJE * dt; p.x += p.vx * dt; }
      const y = PIEZAS[p.i].y;
      if (p.y >= y) { p.y = y; const dx = p.x - base(); if (Math.abs(dx) <= JUSTO) encajar(p, dx); else caer(p, dx); }
    }
  }
  // Rebote de todo el sensor al recibir una pieza: un resorte amortiguado.
  e.golpeV += (-900 * e.golpe - 24 * e.golpeV) * dt; e.golpe += e.golpeV * dt;
  e.sacudida = Math.max(0, e.sacudida - dt * 2.6);
  if (e.asienta) e.asienta.t += dt;
  for (const c of e.caidas) { c.vy += 2300 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.g += c.vg * dt; }
  e.caidas = e.caidas.filter((c) => c.y < 1700);
  for (const c of e.chispas) { c.t += dt; c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt; }
  e.chispas = e.chispas.filter((c) => c.t < c.dura);
  for (const a of e.anillos) a.t += dt; e.anillos = e.anillos.filter((a) => a.t < 0.8);
  e.tiembla += ((e.clima === "temblor" && e.modo === "juego" ? 1 : 0) - e.tiembla) * Math.min(1, dt * 4);
  e.oscuro += ((e.clima === "noche" && e.modo !== "menu" ? 1 : 0) - e.oscuro) * Math.min(1, dt * 3);
  if (e.modo === "menu") {
    // El menú cuenta la historia solo: el sensor se arma, manda la señal, el campo brota y vuelve a empezar.
    const s = ((e.t - e.menuEn) % 12.5) + (e.acabo && e.t - e.menuEn < 12.5 ? 4.2 : 0), c = s - 4.2;
    e.abierto = c < 0 ? (e.t - e.menuEn > 12 ? sale(s / 1.4) : 1) : 1 - suave(c / 0.8);
    e.luz = suave((c - 0.8) / 0.3) * (1 - suave((c - 6.4) / 0.9));
    e.ondas = [0.95, 1.4, 1.85].map((i) => (c - i) / 1.8).filter((u) => u > 0 && u < 1);
    e.vida = sale((c - 1.1) / 2.2) * (1 - suave((c - 6.9) / 1.2));
    if (quieto.matches) Object.assign(e, { abierto: 0, luz: 0, ondas: [], vida: 1 });
  }
  if (e.modo === "listo") {
    const s = e.t - e.listoEn;
    if (e.saluda && s > 0.42) { e.saluda = false; avisar(T.listo, "perfecto"); }
    e.luz = suave((s - 0.25) / 0.35);
    e.ondas = [0.45, 0.9, 1.35].map((i) => (s - i) / 1.7).filter((u) => u > 0 && u < 1);
    e.vida = sale((s - 0.55) / 2.1);
    e.desliza = suave((s - 3.1) / 0.95);
    if (s > 4.05) siguiente();
  }
  if (e.modo === "fin" && e.t > e.finEn) terminar();
}

/* ───────────── Dibujo ───────────── */
const lienzo = $("lienzo"), x = lienzo.getContext("2d");
function medir() {
  const d = Math.min(2, devicePixelRatio || 1);
  ancho = innerWidth; alto = innerHeight; lienzo.width = Math.round(ancho * d); lienzo.height = Math.round(alto * d);
  escala = alto / VISTA.alto; mitad = ancho / escala / 2; e.dpr = d;
  if (e.pieza && !e.pieza.suelta) e.pieza.ritmo = (500 * (1 + 0.1 * Math.min(e.sensores, 12)) * (1 + 0.045 * e.puestas)) / recorrido();
}
const dibuja = (n, X, Y, w, h) => x.drawImage(img[n], X, Y, w, h);

/* El campo: cinco surcos en perspectiva. Cada planta guarda su sitio y su carácter. */
const PLANTAS = [];
for (let s = 0; s < 5; s++) {
  const k = 0.5 + s * 0.2, paso = 58 * k;
  for (let X = -1500; X < 1500; X += paso) PLANTAS.push({ s, k, x: X + (azar() - 0.5) * paso * 0.5, y: 1168 + s * s * 7 + s * 17, alto: 34 + azar() * 26, giro: (azar() - 0.5) * 0.3, fase: azar() * 6.3, hojas: 2 + Math.floor(azar() * 3), demora: azar() * 0.16 });
}
const mezcla = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")})`;
function planta(p, X, vida, brisa) {
  // La señal llega primero a las plantas cercanas al sensor.
  const g = suave((vida * 1.7 - Math.abs(X - CX) / 1500 - p.demora) / 0.5), h = p.alto * p.k * (0.3 + 1.05 * g);
  const ang = p.giro * (1 - g * 0.5) + (1 - g) * 0.5 * Math.sign(p.giro || 1) + Math.sin(e.t * 1.5 + p.fase) * 0.035 * (1 + brisa * 3) + brisa * 0.2;
  const niebla = 0.45 + 0.55 * (p.s / 4), tono = mezcla([74, 66, 55], [58, 176, 126], g);
  x.save(); x.translate(X, p.y); x.rotate(ang); x.globalAlpha = niebla; x.strokeStyle = tono; x.fillStyle = tono; x.lineWidth = Math.max(1, 2.5 * p.k);
  x.beginPath(); x.moveTo(0, 2); x.quadraticCurveTo(h * 0.07, -h * 0.5, 0, -h); x.stroke();
  for (let i = 0; i < p.hojas; i++) {
    const u = 0.32 + (0.62 * (i + 1)) / p.hojas, l = h * 0.44 * (1.15 - u * 0.5) * (0.4 + 0.6 * g), d = i % 2 ? 1 : -1;
    x.beginPath(); x.moveTo(0, -h * u); x.quadraticCurveTo(d * l * 0.55, -h * u - l * (0.15 + 0.55 * g), d * l, -h * u - l * (0.42 * g - 0.28)); x.quadraticCurveTo(d * l * 0.4, -h * u + l * 0.1, 0, -h * u); x.fill();
  }
  x.restore();
}

/** `dx` corre todo el sensor; `b` es el vaivén del temblor, que la tierra apenas acompaña. */
function sensor(dx, b, { puestas, abierto = 0, luz = 0, ondas = [] }) {
  const y0 = e.golpe * 0.55;
  dibuja("barra", 365 + dx, 855, 42, 364);
  dibuja("tierra", 239 + dx - b * 0.75, 1193, 298, 122);
  if (ondas.length) for (const u of ondas) { x.globalAlpha = (1 - u) ** 1.5; x.strokeStyle = "#6e9bff"; x.lineWidth = 5; x.beginPath(); x.ellipse(CX + dx, 673, 90 + 760 * sale(u), 32 + 262 * sale(u), 0, 0, 7); x.stroke(); }
  x.globalAlpha = 1;
  for (const n of PINTADO) {
    const i = PIEZAS.findIndex((p) => p.n === n.replace(/_.*/, "")), p = PIEZAS[i];
    if (i >= puestas) continue;
    let X = CX - p.w / 2 + dx, Y = p.y + (p.abierta - p.y) * abierto + y0 + (abierto ? Math.sin(e.t * 1.3 + i * 0.7) * 5 * abierto : 0);
    if (e.asienta?.i === i && !abierto) X += e.asienta.dx * (1 - sale(e.asienta.t / 0.22)); // la pieza termina de centrarse sola
    dibuja(n, X, Y, p.w, p.h);
  }
  if (luz) { const G = x.createRadialGradient(CX + dx, 673, 0, CX + dx, 673, 130); G.addColorStop(0, `rgb(205 220 255 / ${0.95 * luz})`); G.addColorStop(0.4, `rgb(110 155 255 / ${0.5 * luz})`); G.addColorStop(1, "rgb(110 155 255 / 0)"); x.save(); x.translate(0, 673 * 0.62); x.scale(1, 0.38); x.fillStyle = G; x.fillRect(CX + dx - 130, 543, 260, 260); x.restore(); }
}

function parcela(dx, estado, brisa) {
  for (const p of PLANTAS) {
    const X = CX + p.x + dx;
    if (X < CX - e.vistaX - 480 || X > CX + e.vistaX + 480 || Math.abs(p.x) < 62 + p.s * 24) continue;
    if (p.s < 3) planta(p, X, estado.vida, brisa);
  }
  const b = dx ? 0 : base(); sensor(dx + b, b, estado);
  for (const p of PLANTAS) { const X = CX + p.x + dx; if (p.s >= 3 && X > CX - e.vistaX - 480 && X < CX + e.vistaX + 480 && Math.abs(p.x) > 62 + p.s * 24) planta(p, X, estado.vida, brisa); }
}

function dibujar() {
  const d = e.dpr, temblor = quieto.matches ? 0 : e.sacudida ** 2 * 11;
  x.setTransform(d, 0, 0, d, 0, 0);
  // En el menú, el sensor se corre a la derecha (o arriba) para dejar sitio al título.
  const angosta = ancho <= 720 || ancho < alto, m = e.modo === "menu" || e.pausa ? 1 : 0; e.menu = (e.menu ?? m) + (m - (e.menu ?? m)) * 0.09;
  const corre = angosta ? 0 : e.menu * Math.min(420, mitad * 0.42), k = escala * (angosta ? 1 - 0.44 * e.menu : 1), Y0 = angosta ? e.menu * (alto * 0.045 - 205 * k) : 0;
  // Mismo fondo que la portada de enginelx.com: casi negro, con el brillo azul del logo detrás del sensor.
  const fx = ancho / 2 + corre * k, fy = Y0 + 660 * k, F = x.createRadialGradient(fx, fy, 0, fx, fy, 780 * k);
  x.fillStyle = "#0b0d12"; x.fillRect(0, 0, ancho, alto);
  F.addColorStop(0, "rgb(45 107 255 / 0.27)"); F.addColorStop(0.45, "rgb(45 107 255 / 0.1)"); F.addColorStop(1, "rgb(45 107 255 / 0)"); x.fillStyle = F; x.fillRect(0, 0, ancho, alto);
  x.setTransform(d * k, 0, 0, d * k, d * (ancho / 2 - (CX - corre) * k + Math.sin(e.t * 71) * temblor * k), d * (Y0 - VISTA.arriba * k * (1 - e.menu) + Math.cos(e.t * 57) * temblor * k));
  e.vistaX = ancho / k / 2;
  const S = x.createLinearGradient(0, 1150, 0, 1390); S.addColorStop(0, "rgb(12 14 17 / 0)"); S.addColorStop(0.35, "rgb(12 14 17 / 0.55)"); S.addColorStop(1, "rgb(9 10 13 / 0.95)"); x.fillStyle = S; x.fillRect(CX - e.vistaX - 500, 1150, e.vistaX * 2 + 1000, 900);

  const brisa = viento(), menu = e.modo === "menu";
  const actual = menu ? { puestas: 7, abierto: e.abierto, vida: e.vida, luz: e.luz, ondas: e.ondas } : { puestas: e.puestas, vida: e.vida, luz: e.luz, ondas: e.ondas };
  const paso = mitad * 2 + 260;
  parcela(-e.desliza * paso, actual, brisa);
  if (e.desliza > 0) parcela((1 - e.desliza) * paso, { puestas: 0, vida: 0 }, 0);

  // Riel, carro y cables
  const p = e.pieza;
  if (p) {
    const q = PIEZAS[p.i], X = CX + p.x, entra = sale(p.edad / 0.3), yp = p.y - (p.suelta ? 0 : (1 - entra) * 150);
    if (e.sensores === 0) { x.strokeStyle = "rgb(110 155 255 / 0.28)"; x.lineWidth = 2; x.setLineDash([7, 12]); x.beginPath(); x.moveTo(CX, 350); x.lineTo(CX, q.y - 8); x.stroke(); x.setLineDash([]); }
    const xc = p.suelta ? (p.xs ??= X) : X, yr = RIEL;
    x.fillStyle = "rgb(255 255 255 / 0.12)"; x.fillRect(CX - e.vistaX - 500, yr - 2, e.vistaX * 2 + 1000, 4);
    x.strokeStyle = "rgb(205 220 255 / 0.7)"; x.lineWidth = 2; x.globalAlpha = p.suelta ? Math.max(0, 1 - (p.y - ARRIBA) / 90) : 1;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(xc + s * 17, yr); x.lineTo(xc + s * Math.min(q.w * 0.36, 60), (p.suelta ? ARRIBA - 10 : yp) + q.h * 0.36); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = "#6e9bff"; x.beginPath(); x.roundRect ? x.roundRect(xc - 29, yr - 11, 58, 22, 7) : x.rect(xc - 29, yr - 11, 58, 22); x.fill();
    if (p.i === 1) { dibuja("copa_fondo", X - q.w / 2, yp, q.w, q.h); dibuja("copa_frente", X - q.w / 2, yp, q.w, q.h); } else dibuja(q.n, X - q.w / 2, yp, q.w, q.h);
  }
  for (const c of e.caidas) { const q = PIEZAS.find((k) => k.n === c.n); x.save(); x.translate(c.x, c.y + q.h / 2); x.rotate(c.g); if (c.n === "copa") { dibuja("copa_fondo", -q.w / 2, -q.h / 2, q.w, q.h); dibuja("copa_frente", -q.w / 2, -q.h / 2, q.w, q.h); } else dibuja(c.n, -q.w / 2, -q.h / 2, q.w, q.h); x.restore(); }
  for (const a of e.anillos) { const u = a.t / 0.8; x.globalAlpha = (1 - u) ** 2; x.strokeStyle = "#cddcff"; x.lineWidth = 7 * (1 - u) + 1; x.beginPath(); x.ellipse(CX + base(), a.y, 90 + 210 * sale(u), 28 + 66 * sale(u), 0, 0, 7); x.stroke(); }
  for (const c of e.chispas) { x.globalAlpha = 1 - c.t / c.dura; x.fillStyle = "#cddcff"; x.beginPath(); x.arc(c.x, c.y, 3.4 * (1 - (0.5 * c.t) / c.dura), 0, 7); x.fill(); }
  x.globalAlpha = 1;

  // Viento: trazos que cruzan la pantalla hacia donde empuja (quietos, si la persona pidió menos movimiento).
  if (brisa) { const reloj = quieto.matches ? 0 : e.t; x.strokeStyle = "rgb(205 220 255 / 0.2)"; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const u = (reloj * (0.5 + (i % 5) * 0.09) + i * 0.137) % 1, X = CX - mitad + u * (mitad * 2 + 260) - 130, Y = 250 + ((i * 173) % 780); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 60, Y - 8, X + 120, Y + 3); x.stroke(); } }
  // Noche: solo alumbra una linterna sobre la pieza y otra, tenue, sobre el sensor.
  if (e.oscuro > 0.01) {
    x.setTransform(d, 0, 0, d, 0, 0); const o = (e.capa ??= document.createElement("canvas")), q = d / 3, w = Math.ceil(ancho * q), h = Math.ceil(alto * q); if (o.width !== w || o.height !== h) { o.width = w; o.height = h; }
    const c = o.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, o.width, o.height); c.fillStyle = `rgb(5 7 11 / ${0.93 * e.oscuro * (1 - e.luz)})`; c.fillRect(0, 0, o.width, o.height); c.globalCompositeOperation = "destination-out";
    const foco = (X, Y, r, a) => { const px = (ancho / 2 + (X - CX + corre) * k) * q, py = (Y0 + Y * k) * q, R = r * k * q, G = c.createRadialGradient(px, py, 0, px, py, R); G.addColorStop(0, `rgb(0 0 0 / ${a})`); G.addColorStop(1, "rgb(0 0 0 / 0)"); c.fillStyle = G; c.fillRect(px - R, py - R, R * 2, R * 2); };
    if (p) foco(CX + p.x, p.y + 60, 250, 1); foco(CX, 740, 210, 0.42 + 0.3 * Math.sin(e.t * 2.1)); x.drawImage(o, 0, 0, ancho, alto);
  }
}

/* ───────────── Marcador y controles ───────────── */
const TRAZO = {
  si: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  no: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/></svg>',
  pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>',
};
function pintarMarcador() {
  $("puntos").textContent = e.puntos.toLocaleString("en-US");
  $("nivel").textContent = T.sensor(e.sensores + (e.modo === "listo" ? 0 : 1), T.climas[e.clima]);
  const r = $("repuestos"); r.setAttribute("role", "img"); r.setAttribute("aria-label", T.repuestos(e.repuestos));
  if (!r.children.length) r.append(...[0, 1, 2].map(() => Object.assign(new Image(), { src: "piezas/cristal.webp", alt: "" })));
  [...r.children].forEach((i, k) => i.classList.toggle("gastado", k >= e.repuestos));
}
function pintarSonido() { const b = $("sonido"); b.innerHTML = sonido.si ? TRAZO.si : TRAZO.no; b.setAttribute("aria-label", sonido.si ? T.sonidoSi : T.sonidoNo); }

$("pausa").innerHTML = TRAZO.pausa; $("pausa").setAttribute("aria-label", T.pausar); pintarSonido();

$("jugar").addEventListener("click", () => { if (e.pausa) { sonido.abrir(); pausar(false); } else { e.acabo = false; e.menuEn = e.t; empezar(); } $("jugar").blur(); });
$("pausa").addEventListener("click", () => pausar(!e.pausa));
$("sonido").addEventListener("click", (ev) => {
  if (ev.detail) $("sonido").blur(); // con el ratón o el dedo, el espacio debe seguir soltando piezas
  sonido.si = !sonido.si; guardado.poner("sonido", sonido.si); sonido.abrir(); pintarSonido(); });
$("compartir").addEventListener("click", async () => {
  const datos = { title: T.titulo, text: T.texto(e.sensores, precision()), url: location.origin + location.pathname + (new URLSearchParams(location.search).has("l") ? `?l=${EN ? "en" : "es"}` : "") };
  try { if (navigator.share) await navigator.share(datos); else { await navigator.clipboard.writeText(`${datos.text} ${datos.url}`); $("compartir").textContent = T.copiado; setTimeout(() => ($("compartir").textContent = T.compartir), 1600); } } catch (error) {
    if (error?.name === "AbortError") return; // la persona cerró el menú de compartir
    $("compartir").textContent = T.noCopiado; setTimeout(() => ($("compartir").textContent = T.compartir), 2200);
  }
});
lienzo.addEventListener("pointerdown", (ev) => { if (ev.button === 0) { ev.preventDefault(); soltar(); } });
addEventListener("keydown", (ev) => {
  if (ev.repeat) return;
  if (["Space", "Enter", "ArrowDown"].includes(ev.code) && e.modo === "juego" && !e.pausa && !(ev.target instanceof HTMLButtonElement)) { ev.preventDefault(); soltar(); }
  if (ev.code === "Escape" || ev.code === "KeyP") pausar(!e.pausa);
  if (ev.code === "KeyM") $("sonido").click();
});
document.addEventListener("visibilitychange", () => document.hidden && e.modo === "juego" && pausar(true));
addEventListener("resize", medir);

/* ───────────── Reloj ───────────── */
medir();
let antes = 0;
const PASO = 1 / 120;
let resto = 0;
/** Pasos fijos de 1/120 s: la dificultad es la misma en pantallas de 60, 120 o 144 Hz. */
function correr(dt) { resto += Math.min(dt, 0.1); while (resto >= PASO) { avanzar(PASO); resto -= PASO; } const p = e.pieza; if (p && !p.suelta && !e.pausa) p.x = Math.sin(p.fase + p.ritmo * resto) * recorrido(); dibujar(); }
if (new URLSearchParams(location.search).has("manual")) window.juego = { e, empezar, soltar, correr, avanzar, EMPUJE, recorrido, base, PIEZAS, semilla: (s) => (semilla = s) };
else requestAnimationFrame(function cuadro(t) { correr(antes ? (t - antes) / 1000 : 0); antes = t; requestAnimationFrame(cuadro); });
