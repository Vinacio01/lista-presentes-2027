'use client';

import { useEffect, useRef, useState } from 'react';
import { lembrarReserva } from '../lib/aparelho.js';
import { reservarItem } from '../services/itens.js';
import Confete from './Confete';

const FRASES = [
  'Vinicius vai amar esse presente. Uhuuu, tu é uma boa amizade.',
  'Escolha impecável. Subiu três posições no ranking de amigos.',
  'Esse aí ele vai usar todo dia. Pode se orgulhar.',
  'Opa. Chegou alguém que veio com presente bom.',
  'Tu é o tipo de amigo que a gente mantém no grupo.',
  'Decisão madura. Olha o crescimento.'
];

export default function CardReserva({ item, onFechar, onMudou, token, nomeSalvo, salvarNome }) {
  const [etapa, setEtapa] = useState(nomeSalvo ? 'confirmar' : 'nome');
  const [nome, setNome] = useState(nomeSalvo ?? '');
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const frase = useRef(FRASES[Math.floor(Math.random() * FRASES.length)]).current;
  const caixa = useRef(null);

  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onFechar(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onFechar]);

  // So ao abrir: refazer isso a cada atualizacao da lista tiraria o foco do campo.
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    if (!caixa.current?.contains(document.activeElement)) caixa.current?.focus();
    return () => { document.body.style.overflow = ''; };
  }, []);

  async function reservar() {
    const limpo = nome.trim();
    if (limpo.length < 2) { setErro('Põe teu nome aí, mesmo que só o primeiro.'); return; }
    setEnviando(true); setErro(null);
    salvarNome(limpo);

    let ok;
    try {
      ok = await reservarItem(item.id, limpo, token);
    } catch (e) {
      setErro('Deu ruim no servidor: ' + e.message);
      return;
    } finally {
      setEnviando(false);
    }

    if (ok === false) { setEtapa('tarde'); onMudou(); return; }

    lembrarReserva(item.id);
    setEtapa('feito');
    onMudou();
  }

  return (
    <div className="gate" onClick={e => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="gcard" ref={caixa} tabIndex={-1} role="dialog" aria-modal="true">

        {etapa === 'nome' && (
          <>
            <p className="gmsg">Como é teu nome?</p>
            <p className="gitem">Só pro Vinicius saber depois quem deu o quê.</p>
            <input
              className="ginput" value={nome} autoFocus
              placeholder="Teu primeiro nome"
              onChange={e => setNome(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') setEtapa('confirmar'); }}
            />
            {erro && <p className="gerro">{erro}</p>}
            <button className="ggo" onClick={() => {
              if (nome.trim().length < 2) setErro('Põe teu nome aí, mesmo que só o primeiro.');
              else { setErro(null); setEtapa('confirmar'); }
            }}>Continuar</button>
            <button className="gback" onClick={onFechar}>Deixa pra lá</button>
          </>
        )}

        {etapa === 'confirmar' && (
          <>
            <p className="gmsg">{frase}</p>
            <p className="gitem">{item.nome}</p>
            <p className="gwarn">
              Ao reservar, esse item aparece como reservado pra todo mundo. Só tu consegue desfazer, neste aparelho.
            </p>
            {erro && <p className="gerro">{erro}</p>}
            <button className="ggo" onClick={reservar} disabled={enviando}>
              {enviando ? 'Reservando...' : 'Reservar pra mim'}
            </button>
            {item.url && (
              <a className="gver" href={item.url} target="_blank" rel="noreferrer">
                Só quero ver na loja
              </a>
            )}
            <button className="gback" onClick={onFechar}>Deixa eu pensar mais</button>
          </>
        )}

        {etapa === 'feito' && (
          <>
            <Confete />
            <p className="gmsg">Reservado. É teu.</p>
            <p className="gitem">{item.nome}</p>
            <p className="gwarn">Agora é só comprar. Ninguém mais consegue pegar esse.</p>
            {item.url && (
              <a className="ggo" href={item.url} target="_blank" rel="noreferrer">Ir pra loja</a>
            )}
            <button className="gback" onClick={onFechar}>Fechar</button>
          </>
        )}

        {etapa === 'tarde' && (
          <>
            <p className="gmsg">Alguém chegou antes.</p>
            <p className="gitem">{item.nome}</p>
            <p className="gwarn">
              Esse foi reservado enquanto tu decidia. Dá uma olhada no que ainda sobrou.
            </p>
            <button className="ggo" onClick={onFechar}>Ver o resto da lista</button>
          </>
        )}

      </div>
    </div>
  );
}
