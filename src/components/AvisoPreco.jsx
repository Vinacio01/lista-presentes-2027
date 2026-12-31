'use client';

import { useEffect, useState } from 'react';
import { formatarPreco } from '../lib/formato.js';
import { listaPronta } from '../lib/lista.js';

const DURACAO = 5000; // igual ao tempo das animacoes em globals.css
const SAIDA = 1500; // a mao desce, agarra o barbante e puxa
const MOSTRA = [1, 4, 9, 6]; // itens que passam na etiqueta

// Punho fechado no barbante, com a manga subindo pra fora da tela.
function Mao() {
  return (
    <svg className="mao" viewBox="0 0 90 800" aria-hidden="true">
      <path className="manga" d="M27 -10V704H63V-10Z" />
      <rect className="punho" x="21" y="700" width="48" height="16" rx="6" />
      <path className="luva" d="M29 716H61Q74 724 73 742V772Q72 792 54 792H36Q20 792 20 774V738Q20 724 29 716Z" />
      {[728, 743, 758, 773].map(y => (
        <rect key={y} className="luva" x="14" y={y} width={y === 773 ? 40 : 46} height="16" rx="8" />
      ))}
      <path className="luva" d="M72 734Q62 722 50 728L36 738Q30 745 38 750Q45 752 53 746L62 752" />
    </svg>
  );
}

/** Etiqueta que cai na frente da tela ao abrir e, no fim, e puxada pra cima. */
export default function AvisoPreco() {
  const [fase, setFase] = useState(null); // null | 'aberto' | 'saindo'
  const itens = listaPronta().filter(i => MOSTRA.includes(i.ordem))
    .sort((a, b) => MOSTRA.indexOf(a.ordem) - MOSTRA.indexOf(b.ordem));
  const fechar = () => setFase('saindo');

  // So depois de a pagina ligar, para o relogio e a animacao andarem juntos.
  useEffect(() => { setFase('aberto'); }, []);

  useEffect(() => {
    if (!fase) return;
    const relogio = setTimeout(() => setFase(fase === 'aberto' ? 'saindo' : null),
      fase === 'aberto' ? DURACAO : SAIDA);
    const esc = e => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', esc);
    return () => { clearTimeout(relogio); document.removeEventListener('keydown', esc); };
  }, [fase]);

  if (!fase) return null;
  return (
    <div className={'aviso' + (fase === 'saindo' ? ' sai' : '')} role="status" onClick={fechar}>
      <div className="fundo" />
      <div className="puxa">
        <div className="pendura">
          {fase === 'saindo' && <Mao />}
          <div className="etiqueta">
            <div className="lado">
              <div className="roda-foto" aria-hidden="true">
                <span>{itens.map(i => <img key={i.ordem} src={i.foto} alt="" />)}</span>
              </div>
              <div>
                <span className="roda-preco" aria-hidden="true">
                  {itens.map(i => <i key={i.ordem}>{formatarPreco(i.preco)}</i>)}
                </span>
                <h2>Confere o preço na loja</h2>
                <p>Pode ter mudado.</p>
              </div>
            </div>
            <span className="tempo"><i /></span>
            <button type="button">Toca pra fechar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
