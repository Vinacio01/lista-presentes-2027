'use client';

import { useState } from 'react';
import { salvarTema } from '../lib/aparelho.js';

// Chavinha de claro e escuro: a pessoa empurra a bolinha pro outro lado.
// O tema fica no <html data-tema>, e o CSS cuida das posicoes e da animacao.
export default function BotaoTema() {
  const [mexeu, setMexeu] = useState(false); // so anima depois do primeiro toque

  function trocar() {
    const html = document.documentElement;
    html.dataset.tema = html.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    salvarTema(html.dataset.tema);
    setMexeu(true);
  }

  return (
    <button
      className={'chave' + (mexeu ? ' mexeu' : '')} onClick={trocar}
      aria-label="Trocar entre modo claro e escuro" title="Claro ou escuro"
    >
      <span className="bolinha">
        <svg className="lua" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
        </svg>
        <svg className="sol" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </svg>
      </span>
      <svg className="empurra" viewBox="0 0 20 28" aria-hidden="true">
        <circle cx="11.5" cy="4.5" r="3.2" />
        <path className="corpo" d="M10.5 10 7 17.5" />
        <path d="M10.5 11 18.5 10.5M10 13 18.5 14.5" />
        <path className="pe" d="M7 17.5 11 21.5 9.5 26.5" />
        <path className="pe outro" d="M7 17.5 5 22.5 1.5 26" />
      </svg>
    </button>
  );
}
