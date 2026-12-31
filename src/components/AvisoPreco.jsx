'use client';

import { useEffect, useRef, useState } from 'react';
import { formatarPreco } from '../lib/formato.js';
import { listaPronta } from '../lib/lista.js';
import Mao from './Mao';

const DURACAO = 5000; // igual ao tempo das animacoes em globals.css
const SAIDA = 1500; // a mao desce, agarra o barbante e puxa
const MOSTRA = [1, 4, 9, 6]; // itens que passam na etiqueta

/** Etiqueta que cai na frente da tela ao abrir e, no fim, e puxada pra cima. */
export default function AvisoPreco() {
  const [fase, setFase] = useState(null); // null | 'aberto' | 'saindo'
  const itens = listaPronta().filter(i => MOSTRA.includes(i.ordem))
    .sort((a, b) => MOSTRA.indexOf(a.ordem) - MOSTRA.indexOf(b.ordem));
  const pendura = useRef(null);

  function fechar() {
    // Guarda a inclinacao do momento, pra etiqueta endireitar sem dar um pulo.
    const el = pendura.current;
    if (el) el.style.setProperty('--giro', getComputedStyle(el).transform);
    setFase('saindo');
  }

  // So depois de a pagina ligar, para o relogio e a animacao andarem juntos.
  useEffect(() => { setFase('aberto'); }, []);

  useEffect(() => {
    if (!fase) return;
    const relogio = fase === 'aberto'
      ? setTimeout(fechar, DURACAO)
      : setTimeout(() => setFase(null), SAIDA);
    const esc = e => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', esc);
    return () => { clearTimeout(relogio); document.removeEventListener('keydown', esc); };
  }, [fase]);

  if (!fase) return null;
  return (
    <div className={'aviso' + (fase === 'saindo' ? ' sai' : '')} role="status" onClick={fechar}>
      <div className="fundo" />
      <div className="puxa">
        <div className="pendura" ref={pendura}>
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
