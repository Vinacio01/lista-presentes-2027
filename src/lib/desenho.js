// Desenhos em SVG da chavinha de tema (o morro) e do card "Ir a loja".
// Cada funcao recebe o momento da animacao e devolve o SVG em texto.

const n = v => v.toFixed(2);
const mistura = (a, b, t) => a + (b - a) * t;

// Valor numa sequencia de pontos [tempo, valor], com o tempo de 0 a 1.
export function trilha(pontos, t) {
  for (let i = 1; i < pontos.length; i++) {
    if (t <= pontos[i][0]) {
      const [a, x] = pontos[i - 1];
      const [b, y] = pontos[i];
      const f = (t - a) / (b - a);
      return mistura(x, y, f * f * (3 - 2 * f));
    }
  }
  return pontos.at(-1)[1];
}

// Quanto da subida ja foi. Tem resistencia: avanca, volta um pouco, avanca.
export const SOBE = [[0, 0], [.2, .14], [.3, .1], [.48, .3], [.58, .24], [.78, .5], [.84, .53], [1, 1]];
export const ESCORREGA = [[0, 0], [.3, .2], [.45, .15], [.78, .44], [1, 0]];

// O primeiro toque sempre vai, e nunca escorrega duas vezes seguidas.
export function vaiEscorregar(toques, escorregou, sorte = Math.random()) {
  return toques > 1 && !escorregou && sorte < .3;
}

// Pes em (x, y); lado 1 olha pra direita, -1 pra esquerda.
function pessoa({ x, y, lado = 1, inclina, passo, maos, suor = 0, t = 0, escala: e = 1 }) {
  const quadril = [x - lado * 2 * e, y - 9.5 * e];
  const ponto = d => [quadril[0] + lado * Math.sin(inclina) * d * e, quadril[1] - Math.cos(inclina) * d * e];
  const ombro = ponto(9);
  const cabeca = ponto(14);
  const abre = Math.sin(passo) * 4.5 * e;
  const sobe = Math.abs(Math.cos(passo)) * 1.6 * e;
  const perna = (d, s) => `<path d="M${n(quadril[0])} ${n(quadril[1])}Q${n(quadril[0] + d * .5 + lado * 2.4 * e)} ${n(y - 5 * e)} ${n(quadril[0] + d)} ${n(y - s)}"/>`;
  const bracos = maos ?? [[ombro[0] + lado * 5 * e, ombro[1] + 7 * e], [ombro[0] - lado * 3 * e, ombro[1] + 8 * e]];
  let svg = perna(abre + 1.5, sobe) + perna(-abre - 3 * lado, 0)
    + `<path d="M${n(quadril[0])} ${n(quadril[1])}L${n(ombro[0])} ${n(ombro[1])}" stroke-width="${n(3.2 * e)}"/>`
    + bracos.map(([a, b]) => `<path d="M${n(ombro[0])} ${n(ombro[1])}L${n(a)} ${n(b)}"/>`).join('')
    + `<circle cx="${n(cabeca[0])}" cy="${n(cabeca[1])}" r="${n(3.1 * e)}" fill="currentColor"/>`;
  for (let i = 0; suor > .05 && i < 3; i++) {
    const f = (t * 2.3 + i / 3) % 1;
    svg += `<circle cx="${n(cabeca[0] - lado * (4 + f * 7))}" cy="${n(cabeca[1] - 4 - i * 2 + f * f * 9)}" r="1.1" fill="#3f9fe0" stroke="none" opacity="${n(suor * (1 - f))}"/>`;
  }
  return svg;
}

const SOL = '<circle r="3" stroke="#c98a12" fill="#ffd873"/><path stroke="#c98a12" d="M0-6.8V-5.6M0 5.6V6.8M-6.8 0H-5.6M5.6 0H6.8M-4.8-4.8-4-4M4 4 4.8 4.8M-4.8 4.8-4 4M4-4 4.8-4.8"/>';
const LUA = '<path d="M5.4 1.9A6 6 0 0 1-1.9-5.4 6 6 0 1 0 5.4 1.9Z" stroke="#4a55a8" fill="#dfe3ff"/>';

const chao = x => 48 - 17 * Math.exp(-(((x - 72) / 20) ** 2));
const MORRO = 'M0 60V48' + Array.from({ length: 37 }, (_, i) => `L${i * 4} ${n(chao(i * 4) + 1)}`).join('') + 'V60Z';

// p: onde esta a bola (0 claro, 1 escuro). d: pra que lado vai (1 ou -1).
// salto: 0 parado no topo, 1 atras da bola. forca e queda: de 0 a 1.
export function desenharMorro({ p, d, escuro, salto = 0, forca = 0, queda = 0, t = 0 }) {
  const feito = d > 0 ? p : 1 - p;
  const passou = salto >= 1 && feito > .52;
  const x = 40 + 64 * p + forca * Math.sin(t * 60) * .7;
  const y = chao(x) - 9;
  let px = mistura(72, 40 + 64 * p - d * 15, salto) - d * queda * 7;
  if (passou) px = mistura(72 - d * 11, 72, Math.min(1, (feito - .52) / .3));
  const py = chao(px) - Math.sin(salto * Math.PI) * 20;
  const empurra = salto >= 1 && !passou && queda < .1;
  let maos = null;
  if (empurra) maos = [[x - d * 8, y - 2], [x - d * 8.5, y + 2]];
  else if (passou || salto === 0) maos = [[px - 6, py - 26], [px + 6, py - 26]]; // comemora
  let inclina = .02;
  if (queda) inclina = -1.2 * queda;
  else if (empurra) inclina = .5 + forca * .3;

  return `<defs><clipPath id="trilho"><rect x="8" y="6" width="128" height="46" rx="23"/></clipPath></defs>
    <g clip-path="url(#trilho)" stroke="none"><rect class="trilho" x="8" y="6" width="128" height="46"/><path class="morro" d="${MORRO}"/></g>
    <circle cx="${n(x + 1)}" cy="${n(y + 2)}" r="9" fill="#000" opacity=".18" stroke="none"/>
    <circle cx="${n(x)}" cy="${n(y)}" r="9" fill="#fff" stroke="none"/>
    <g transform="translate(${n(x)} ${n(y)}) rotate(${n((x - 40) * 6.4)}) scale(.85)" stroke-width="1.7">${escuro ? LUA : SOL}</g>
    ${pessoa({ x: px, y: py, lado: salto > .5 && !passou ? d : -d, inclina, passo: forca ? t * 14 : .5, maos, suor: empurra ? forca : 0, t, escala: .82 })}`;
}

const PREDIO = '<path d="M4 41.5H124" opacity=".35"/><path d="M97 21V41M121 21V41"/><path d="M97 10H121L124.5 19H93.5Z" fill="currentColor"/><path d="M93.5 19a3.9 3.9 0 0 0 7.75 0 3.9 3.9 0 0 0 7.75 0 3.9 3.9 0 0 0 7.75 0 3.9 3.9 0 0 0 7.75 0"/><path d="M101 41V28.5H108V41M111.5 28.5H117V34H111.5Z"/>';
const CARRINHO = '<path d="M0 19H4L8 34H23M5 22.5H27L24 31H7"/><circle cx="10.5" cy="38" r="2"/><circle cx="21" cy="38" r="2"/>';
const PRESENTE = '<rect x="0" y="11" width="17" height="11" rx="1" fill="currentColor"/><path class="fita" d="M8.5 11V22"/>';
const PRESENTINHO = '<rect class="papel" x="2" y="2" width="12" height="9" rx="1"/><path d="M8 2V11M8 2c-5-5-6 0 0 0c6 0 5-5 0 0"/>';

// f: caminho ate a loja, de 0 a 1.
export function desenharCarrinho(f = 1, t = 0) {
  const x = trilha([[0, 0], [.3, 14], [.4, 12], [.7, 30], [.78, 28], [1, 38]], f);
  const anda = f < 1;
  const balanco = anda ? Math.sin(t * 9) * 3.2 : 0;
  return PREDIO
    + `<g transform="translate(${n(x + 28)} 0)">${PRESENTE}<g transform="rotate(${n(balanco)} 8 11)">${PRESENTINHO}</g></g>`
    + `<g transform="translate(${n(x + 21)} 0)">${CARRINHO}</g>`
    + pessoa({ x: x + 10, y: 41, inclina: .6, passo: anda ? t * 11 : 1.2, maos: [[x + 21, 19], [x + 21.5, 21]], suor: anda ? .9 : 0, t, escala: 1.15 });
}

// Chama quadro(f, segundos) ate f chegar em 1.
export function animar(ms, quadro) {
  return new Promise(fim => {
    const inicio = performance.now();
    requestAnimationFrame(function roda(agora) {
      const f = Math.min(1, Math.max(0, (agora - inicio) / ms));
      quadro(f, agora / 1000);
      if (f < 1) requestAnimationFrame(roda);
      else fim();
    });
  });
}

export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
