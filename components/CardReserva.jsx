'use client';

import { useEffect, useRef, useState } from 'react';
import { getSupabase, lembrarReserva } from '../lib/supabase';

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
    document.body.style.overflow = 'hidden';
    caixa.current?.focus();
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = '';
    };
  }, [onFechar]);

  async function reservar() {
    const limpo = nome.trim();
    if (limpo.length < 2) { setErro('Põe teu nome aí, mesmo que só o primeiro.'); return; }
    setEnviando(true); setErro(null);
    salvarNome(limpo);

    const { data, error } = await getSupabase().rpc('reservar', {
      p_id: item.id, p_nome: limpo, p_token: token
    });

    setEnviando(false);

    if (error) { setErro('Deu ruim no servidor: ' + error.message); return; }
    if (data === false) { setEtapa('tarde'); onMudou(); return; }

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
              Ao reservar, esse item some da lista dos outros. Só tu consegue desfazer.
            </p>
            {erro && <p className="gerro">{erro}</p>}
            <button className="ggo" onClick={reservar} disabled={enviando}>
              {enviando ? 'Reservando...' : 'Reservar pra mim'}
            </button>
            <a className="gver" href={item.url} target="_blank" rel="noreferrer">
              Só quero ver na loja
            </a>
            <button className="gback" onClick={onFechar}>Deixa eu pensar mais</button>
          </>
        )}

        {etapa === 'feito' && (
          <>
            <Confete />
            <p className="gmsg">Reservado. É teu.</p>
            <p className="gitem">{item.nome}</p>
            <p className="gwarn">Agora é só comprar. Ninguém mais consegue pegar esse.</p>
            <a className="ggo" href={item.url} target="_blank" rel="noreferrer">Ir pra loja</a>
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

function Confete() {
  const cores = ['#C9A227', '#4D6A26', '#A9C97B', '#E8CE6B', '#7E9B4E'];
  return (
    <div className="conf" aria-hidden="true">
      {Array.from({ length: 28 }, (_, k) => (
        <i key={k} style={{
          left: `${Math.random() * 100}%`,
          background: cores[k % cores.length],
          animationDuration: `${1.8 + Math.random() * 1.4}s`,
          animationDelay: `${Math.random() * 0.6}s`
        }} />
      ))}
    </div>
  );
}
