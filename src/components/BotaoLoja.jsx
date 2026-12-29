'use client';

import { useEffect, useRef } from 'react';
import { animar, desenharCarrinho, semMovimento } from '../lib/desenho.js';

const CHEGOU = { __html: desenharCarrinho() };

// O homem empurra o carrinho lotado ate a loja: abre o anuncio, nao reserva nada.
export default function BotaoLoja({ item }) {
  const svg = useRef(null);
  const andando = useRef(false);

  async function andar() {
    if (andando.current || semMovimento()) return;
    andando.current = true;
    await animar(2600, (f, t) => { if (svg.current) svg.current.innerHTML = desenharCarrinho(f, t); });
    andando.current = false;
  }

  useEffect(() => { andar(); }, []);

  return (
    <a
      className="btn-loja" href={item.url} target="_blank" rel="noreferrer"
      aria-label={`Ir à loja: ${item.nome}`} onPointerEnter={andar}
    >
      <svg ref={svg} viewBox="0 -4 128 48" aria-hidden="true" dangerouslySetInnerHTML={CHEGOU} />
      Ir à loja
    </a>
  );
}
