import { useCallback, useEffect, useState } from 'react';
import { minhasReservas } from '../lib/aparelho.js';
import { listaPronta } from '../lib/lista.js';
import { assinarItens, listarItens } from '../services/itens.js';

export function useItens() {
  const [itens, setItens] = useState(listaPronta);
  const [meus, setMeus] = useState([]); // ids reservados neste aparelho
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setItens(await listarItens());
    } catch (e) {
      setErro(e.message);
    }
    setMeus(minhasReservas());
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
    return assinarItens(carregar);
  }, [carregar]);

  return { itens, meus, carregando, erro, carregar };
}
