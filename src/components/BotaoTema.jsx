'use client';

import { useEffect, useRef } from 'react';
import { salvarTema } from '../lib/aparelho.js';
import { animar, desenharMorro, ESCORREGA, semMovimento, SOBE, trilha, vaiEscorregar } from '../lib/desenho.js';

const estaEscuro = () => document.documentElement.dataset.tema === 'escuro';

// Chavinha de claro e escuro: a pessoa empurra a bola morro acima, e as vezes ela escorrega.
export default function BotaoTema() {
  const botao = useRef(null);
  const estado = useRef({ ocupado: false, toques: 0, escorregou: false });

  const quadro = q => {
    if (botao.current) botao.current.firstChild.innerHTML = desenharMorro({ escuro: estaEscuro(), ...q });
  };

  function descansar() {
    const escuro = estaEscuro();
    botao.current?.setAttribute('aria-checked', escuro);
    quadro({ p: escuro ? 1 : 0, d: escuro ? -1 : 1 });
  }

  function mudarTema(tema) {
    document.documentElement.dataset.tema = tema;
    salvarTema(tema);
  }

  useEffect(descansar, []);

  async function trocar() {
    const e = estado.current;
    if (e.ocupado) return;
    const de = estaEscuro() ? 1 : 0;
    const novo = de ? 'claro' : 'escuro';
    if (semMovimento()) { mudarTema(novo); descansar(); return; }

    e.ocupado = true;
    e.toques++;
    e.escorregou = vaiEscorregar(e.toques, e.escorregou);
    const d = de ? -1 : 1;

    await animar(380, (f, t) => quadro({ p: de, d, salto: f, t }));
    if (e.escorregou) {
      await animar(1900, (f, t) => quadro({
        p: de + d * trilha(ESCORREGA, f), d, salto: 1,
        forca: f > .78 ? 0 : Math.min(1, f * 7), queda: Math.max(0, (f - .78) / .22), t
      }));
      await animar(600, (f, t) => quadro({ p: de, d, salto: 1, queda: 1 - Math.max(0, f - .6) * 2.5, t }));
      await animar(380, (f, t) => quadro({ p: de, d, salto: 1 - f, t }));
    } else {
      let mudou = false;
      await animar(2300, (f, t) => {
        const feito = trilha(SOBE, f);
        if (!mudou && feito > .52) { mudou = true; mudarTema(novo); } // passou do topo
        quadro({ p: de + d * feito, d, salto: 1, forca: f > .88 ? 0 : Math.min(1, f * 7), t });
      });
    }
    descansar();
    e.ocupado = false;
  }

  return (
    <button ref={botao} className="chave" role="switch" aria-checked={false} aria-label="Modo escuro" onClick={trocar}>
      <svg viewBox="0 0 144 58" aria-hidden="true" />
    </button>
  );
}
