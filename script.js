const c = document.getElementById("c"), g = c.getContext("2d");
const R = Math.random, TAU = Math.PI * 2, ORO = "#ead7a6";
let W, H, e, ox, oy;

// Responsive: la escena mide 600x800 y se escala a cualquier pantalla
function ajustar() {
  const d = window.devicePixelRatio || 1;
  W = c.clientWidth; H = c.clientHeight;
  c.width = W * d; c.height = H * d;
  g.setTransform(d, 0, 0, d, 0, 0);
  e = Math.min(W / 600, H / 800);
  ox = (W - 600 * e) / 2; oy = (H - 800 * e) / 2;
}
addEventListener("resize", ajustar);
ajustar();

// Puntos del árbol y del tronco
const P = [];
for (let i = 0; i < 7000; i++) {
  const h = Math.sqrt(R());
  P.push({ h, r: 0.36 * h * (0.65 + 0.35 * ((h * 6) % 1)) * (0.8 + R() * 0.2),
           a: R() * TAU, k: R() < 0.06 ? 1 : 0, f: R() * TAU });
}
for (let i = 0; i < 300; i++) P.push({ h: 1 + R() * 0.09, r: 0.04, a: R() * TAU, k: 2, f: 0 });

const estrellas = Array.from({ length: 90 }, () => ({ x: R(), y: R() * 0.7, f: R() * TAU }));
const nieve = Array.from({ length: 80 }, () => ({ x: R(), y: R(), r: 0.6 + R() * 2, f: R() * TAU }));
let polvo = [];

function circulo(x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); }
function ovalo(x, y, a, b, r = 0) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); }
function linea(p, w) {
  g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
function texto(s, x, y, color, fuente) { g.fillStyle = color; g.font = fuente; g.fillText(s, x, y); }

function reno(x, y, f) {
  g.save(); g.translate(x, y); g.rotate(Math.sin(f) * 0.08);
  ovalo(0, 0, 17, 8);
  const n = Math.sin(f * 0.7) * 2;
  linea([11, -3, 20, -16 + n], 6); ovalo(23, -18 + n, 7, 4, 0.35);
  linea([20, -21 + n, 17, -30 + n, 11, -33 + n], 1.6);
  linea([18, -27 + n, 23, -33 + n], 1.6);
  linea([22, -21 + n, 27, -30 + n, 33, -32 + n], 1.6);
  const s = Math.sin(f) * 7;
  linea([11, 5, 19 + s, 12, 27 + s, 13], 2.5); linea([7, 6, 12 - s, 15, 19 - s, 19], 2.5);
  linea([-11, 5, -20 - s, 11, -28 - s, 11], 2.5); linea([-8, 6, -12 + s, 15, -20 + s, 19], 2.5);
  linea([-16, -3, -21, -8 + s / 3], 3);
  g.restore();
}

function trineo(t) {
  g.fillStyle = g.strokeStyle = ORO;
  g.lineCap = g.lineJoin = "round";
  g.beginPath(); g.moveTo(-30, -6);
  g.quadraticCurveTo(-27, 14, -8, 14); g.lineTo(20, 14);
  g.quadraticCurveTo(33, 12, 30, -2); g.quadraticCurveTo(22, 8, 10, 4);
  g.quadraticCurveTo(-10, 6, -30, -6); g.fill();
  linea([-28, 22, 24, 22], 2.5);
  g.beginPath(); g.moveTo(24, 22); g.quadraticCurveTo(40, 20, 35, 8); g.stroke();
  linea([-14, 14, -17, 22], 2); linea([12, 14, 15, 22], 2);
  const rebote = Math.sin(t * 0.008) * 1.5;
  ovalo(-19, -9 + rebote, 10, 11 - rebote / 2, -0.4);
  ovalo(3, -6, 9, 11);
  circulo(5, -21, 5.5); ovalo(8, -16, 5, 6, 0.3);
  const v = Math.sin(t * 0.012) * 4;
  g.beginPath(); g.moveTo(10, -24);
  g.quadraticCurveTo(2, -38, -12, -30 + v); g.lineTo(0, -24); g.fill();
  circulo(-12, -30 + v, 2.8);
  linea([6, -9, 15, -14 + Math.sin(t * 0.01) * 5], 4);
  linea([10, -5, 75, -4 + rebote * 2, 135, -8, 190, -4], 0.8);
  [72, 130, 188].forEach((d, i) => reno(d, Math.sin(t * 0.004 + i) * 5, t * 0.012 + i * 1.3));
}

// ---------- Fondo en capas: siluetas tenues para que destaque el árbol ----------
function poligono(color, p) {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
}

function pino(x, y, h, color) {
  for (let i = 0; i < 4; i++) {
    const b = y - i * h * 0.19, a = h * (0.24 - i * 0.043);
    poligono(color, [x - a, b, x, b - h * 0.43, x + a, b]);
  }
}

function casa(x, y, t) {
  g.fillStyle = "#060c1b"; g.fillRect(x - 24, y - 30, 48, 30);
  poligono("#060c1b", [x - 30, y - 29, x, y - 54, x + 30, y - 29]);
  g.strokeStyle = "#8fa3c8"; linea([x - 30, y - 29, x, y - 54, x + 30, y - 29], 1.5);
  g.fillStyle = "#f2c66d";
  g.globalAlpha = 0.8 + Math.sin(t * 0.002 + x) * 0.2;
  g.fillRect(x - 13, y - 20, 8, 10); g.fillRect(x + 5, y - 20, 8, 10);
  g.globalAlpha = 1;
}

function paisaje(t) {
  const izq = -ox / e, der = (W - ox) / e, abajo = (H - oy) / e;
  // Capa lejana: colinas y bosque muy suave
  g.fillStyle = "#0c1831";
  for (let x = izq - 60; x < der + 160; x += 240) ovalo(x, 690, 190, 80);
  for (let x = izq + 10, i = 0; x < der; x += 34, i++) {
    if (x < 130 || x > 470) pino(x, 640 + (i % 3) * 8, 45 + (i % 4) * 9, "#122342");
  }
  // Suelo liso con un borde de nieve fino
  g.fillStyle = "#0a142b"; g.fillRect(izq, 672, der - izq, abajo - 672);
  g.strokeStyle = "#6f86b0"; linea([izq, 672, der, 672], 1);
  // Primer plano: solo en los costados
  casa(72, 672, t); casa(528, 672, t);
  pino(25, 674, 105, "#060c1b"); pino(575, 674, 105, "#060c1b");
}

function dibujar(t) {
  g.fillStyle = "#071022"; g.fillRect(0, 0, W, H);
  g.textAlign = "center";

  // Estrellas y estrella fugaz
  g.fillStyle = "#fff";
  for (const s of estrellas) {
    g.globalAlpha = 0.2 + 0.8 * Math.abs(Math.sin(t * 0.0015 + s.f));
    circulo(s.x * W, s.y * H, 1.1);
  }
  const q = (t % 5000) / 900;
  if (q < 1) {
    g.globalAlpha = 1 - q; g.strokeStyle = "#fff";
    const x = W * (0.1 + q * 0.5), y = H * (0.05 + q * 0.2);
    linea([x, y, x - 60, y - 24], 1.5);
  }
  g.globalAlpha = 1;
  g.save(); g.translate(ox, oy); g.scale(e, e);

  // Luna
  g.fillStyle = "#f3ead2";
  for (let i = 3; i >= 1; i--) {
    g.globalAlpha = 0.05;
    circulo(470, 120, 55 + i * 12 + Math.sin(t * 0.002 + i) * 5);
  }
  g.globalAlpha = 1; circulo(470, 120, 55);

  paisaje(t);

  // Árbol
  const alto = 420, cel = 6.5, m = new Map();
  for (const p of P) {
    const a = p.a + t * 0.00045, z = Math.cos(a) * p.r;
    const x = Math.round((Math.sin(a) * p.r * alto + Math.sin(t * 0.0015) * 9 * (1 - p.h)) / cel);
    const y = Math.round((p.h * alto + z * alto * 0.14) / cel);
    const k = x + "," + y, o = m.get(k);
    if (!o || z > o.z) m.set(k, { x, y, z, a, p });
  }
  for (const { x, y, a, p } of m.values()) {
    const l = (Math.cos(a - 0.8) + 1) / 2;
    const onda = Math.sin(t * 0.003 - p.h * 12 + p.f * 0.3);
    let s = ".:-=+*x%#&"[Math.floor(l * 9)];
    let color = `hsl(155,45%,${18 + l * 36 + onda * 5}%)`;
    if (p.k === 1) {
      const b = (Math.sin(t * 0.004 + p.f) + 1) / 2;
      s = b > 0.6 ? "O" : "o";
      color = `hsl(${p.f > 3 ? 42 : 355},80%,${45 + b * 40}%)`;
    }
    if (p.k === 2) { s = "H"; color = `hsl(30,35%,${22 + l * 22}%)`; }
    texto(s, 300 + x * cel, 200 + y * cel, color, "bold 9px monospace");
  }

  // Estrella de la punta
  g.save();
  g.translate(300 + Math.sin(t * 0.0015) * 9, 194);
  g.rotate(t * 0.001);
  const k = 1 + Math.sin(t * 0.005) * 0.15;
  g.scale(k, k);
  g.fillStyle = ORO; g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 8 : 20, a = i * Math.PI / 5;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.fill(); g.restore();


  // Saludo en ola
  const fuente = "italic 52px Georgia";
  g.font = fuente;
  let x = 300 - g.measureText("Feliz Navidad").width / 2;
  g.textAlign = "left";
  [..."Feliz Navidad"].forEach((letra, i) => {
    texto(letra, x, 720 + Math.sin(t * 0.003 + i * 0.5) * 6,
          `hsl(43,60%,${70 + Math.sin(t * 0.004 - i * 0.5) * 20}%)`, fuente);
    x += g.measureText(letra).width;
  });
  g.textAlign = "center";
  const ancho = 80 + Math.sin(t * 0.002) * 40;
  g.strokeStyle = ORO; linea([300 - ancho, 744, 300 + ancho, 744], 1);

  // Dedicatoria de la familia
  texto("Les desea la familia Rosales Mogollón", 300, 788 + Math.sin(t * 0.003) * 2,
        `hsl(43,60%,${75 + Math.sin(t * 0.004) * 15}%)`, "italic 26px Georgia");

  // Trineo con estela
  const izq = -ox / e, total = W / e + 320;
  const tx = izq - 250 + (t * 0.11) % (total + 100);
  const ty = 110 + Math.sin(tx * 0.012) * 20;
  if (R() < 0.6) polvo.push({ x: tx - 30, y: ty + 18, vida: 1 });
  polvo = polvo.filter(p => p.vida > 0);
  g.fillStyle = ORO;
  for (const p of polvo) {
    p.x -= 0.4; p.y += 0.3; p.vida -= 0.015;
    g.globalAlpha = Math.max(0, p.vida);
    circulo(p.x, p.y, p.vida * 2.5);
  }
  g.globalAlpha = 1;
  g.save(); g.translate(tx, ty); g.rotate(Math.cos(tx * 0.012) * 0.1);
  trineo(t); g.restore();
  g.restore();

  // Nieve
  g.fillStyle = "#e6ecfa"; g.globalAlpha = 0.7;
  for (const n of nieve) {
    n.y = (n.y + n.r * 0.0006) % 1;
    circulo(n.x * W + Math.sin(t * 0.001 + n.f) * 18, n.y * H, n.r);
  }
  g.globalAlpha = 1;
}

// Bucle infinito
function ciclo(t) {
  requestAnimationFrame(ciclo);
  dibujar(t);
}
requestAnimationFrame(ciclo);
