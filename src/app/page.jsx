'use client';

import { useState } from 'react';
import AvisoPreco from '../components/AvisoPreco';
import BotaoTema from '../components/BotaoTema';
import CardPix from '../components/CardPix';
import CardReserva from '../components/CardReserva';
import ItemLinha from '../components/ItemLinha';
import { useItens } from '../hooks/useItens.js';
import { DEMO } from '../lib/demo.js';
import { esquecerReserva, meuNome, meuToken, salvarNome } from '../lib/aparelho.js';
import { desreservarItem } from '../services/itens.js';

export default function Home() {
  const { itens, meus, carregando, erro, carregar } = useItens();
  const [alvo, setAlvo] = useState(null); // item com card aberto
  const [erroDesfazer, setErroDesfazer] = useState(null);

  async function desfazer(item) {
    if (!window.confirm(`Desfazer a reserva de "${item.nome}"?`)) return;
    setErroDesfazer(null);
    try {
      await desreservarItem(item.id, meuToken());
    } catch (e) {
      setErroDesfazer(e.message);
      return;
    }
    // false = a reserva ja nao era deste aparelho: esquece do mesmo jeito
    esquecerReserva(item.id);
    carregar();
  }

  return (
    <main className="wrap">
      {DEMO && <p className="demo">Demonstração: nada aqui é reservado de verdade, e o Pix é de exemplo.</p>}
      <header className="top">
        <BotaoTema />
        <CardPix />
        <h1>Lista de presentes</h1>
        <p>Umas ideias, caso queiram. Sem obrigação nenhuma, é só pra ninguém ficar sem ideia.</p>
      </header>

      <div className="note glass">
        <b>Combinem entre vocês</b>
        <span>
          <strong>Conversem entre vocês pra não comprar o mesmo presente.</strong>{' '}
          O que for reservado aparece marcado pra todo mundo na hora. E não me contem nada:
          eu preciso ensaiar a cara de surpresa.
        </span>
      </div>

      <p className="hdr">
        {carregando ? 'conferindo o que está livre' : `${itens.filter(i => !i.reservado_em).length} disponíveis de ${itens.length}`}
      </p>

      {erro && <p className="erro">Não consegui carregar a lista: {erro}</p>}

      {erroDesfazer && <p className="erro">Não consegui desfazer: {erroDesfazer}</p>}

      <div className="list glass">
        {itens.map(item => (
          <ItemLinha
            key={item.ordem}
            item={item}
            meu={Boolean(item.reservado_em) && meus.includes(item.id)}
            onPegar={setAlvo}
            onDesfazer={desfazer}
          />
        ))}
      </div>

      <footer className="end glass">
        <p>Obrigado, de verdade.</p>
        <small>Aceito abraço também, mas os presentes duram mais.</small>
      </footer>

      <AvisoPreco />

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
