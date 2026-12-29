'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  getSupabase, meuToken, meuNome, salvarNome, minhasReservas, esquecerReserva
} from '../lib/supabase';
import CardReserva from '../components/CardReserva';

export default function Home() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [alvo, setAlvo] = useState(null); // item com card aberto
  const [erroDesfazer, setErroDesfazer] = useState(null);
  const [meus, setMeus] = useState([]); // ids reservados neste aparelho

  const carregar = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from('itens')
      .select('id, ordem, nome, descricao, preco, loja, url, foto, reservado_em')
      .order('ordem');
    if (error) setErro(error.message);
    else setItens(data ?? []);
    setMeus(minhasReservas());
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
    const sb = getSupabase();
    const canal = sb
      .channel('itens-ao-vivo')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'itens' }, carregar)
      .subscribe();
    return () => { sb.removeChannel(canal); };
  }, [carregar]);

  async function desfazer(item) {
    if (!window.confirm(`Desfazer a reserva de "${item.nome}"?`)) return;
    setErroDesfazer(null);
    const { error } = await getSupabase().rpc('desreservar', {
      p_id: item.id, p_token: meuToken()
    });
    if (error) { setErroDesfazer(error.message); return; }
    // false = a reserva ja nao era deste aparelho: esquece do mesmo jeito
    esquecerReserva(item.id);
    carregar();
  }

  return (
    <main className="wrap">
      <header className="top">
        <h1>Lista de presentes</h1>
        <p>Umas ideias, caso queiram. Sem obrigação nenhuma — é só pra ninguém ficar sem ideia.</p>
      </header>

      <div className="note glass">
        <b>Combinem entre vocês</b>
        <span>
          <strong>Conversem entre vocês pra não comprar o mesmo presente.</strong>{' '}
          Quem reservar some da lista dos outros na hora. E não me contem nada:
          eu preciso ensaiar a cara de surpresa.
        </span>
      </div>

      <p className="hdr">
        {carregando ? 'carregando' : `${itens.filter(i => !i.reservado_em).length} disponíveis de ${itens.length}`}
      </p>

      {erro && <p className="erro">Não consegui carregar a lista: {erro}</p>}

      {erroDesfazer && <p className="erro">Não consegui desfazer: {erroDesfazer}</p>}

      <div className="list glass">
        {itens.map(item => {
          const meu = item.reservado_em && meus.includes(item.id);
          const deOutro = item.reservado_em && !meu;
          return (
            <div key={item.id} className={'row' + (deOutro ? ' tomado' : '')}>
              {item.foto && <img className="thumb" src={item.foto} alt="" />}
              <div className="txt">
                <h3 className="ttl">{item.nome}</h3>
                <p className="sub">{item.descricao}</p>
                <span className="line">
                  {item.preco != null && (
                    <span className="price">
                      R$ {Number(item.preco).toFixed(2).replace('.', ',')}
                    </span>
                  )}
                  <span className="store">{item.loja}</span>
                  {!deOutro && item.url && (
                    <a className="ver-loja" href={item.url} target="_blank" rel="noreferrer">
                      Só quero ver na loja
                    </a>
                  )}
                </span>
              </div>
              {!item.reservado_em && (
                <button className="btn-pegar" onClick={() => setAlvo(item)}>
                  Vou dar esse
                </button>
              )}
              {meu && (
                <div className="meu">
                  <span className="tag-tomado">É teu</span>
                  <button className="btn-pegar" onClick={() => desfazer(item)}>Desfazer</button>
                </div>
              )}
              {deOutro && <span className="tag-tomado">Reservado</span>}
            </div>
          );
        })}
      </div>

      <footer className="end glass">
        <p>Obrigado, de verdade.</p>
        <small>Aceito abraço também, mas os presentes duram mais.</small>
      </footer>

      {alvo && (
        <CardReserva
          item={alvo}
          onFechar={() => setAlvo(null)}
          onMudou={carregar}
          token={meuToken()}
          nomeSalvo={meuNome()}
          salvarNome={salvarNome}
        />
      )}
    </main>
  );
}
