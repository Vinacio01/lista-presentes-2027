// Demonstracao publica: imita o cliente do Supabase com uma lista guardada
// so no navegador de quem visita. Nao fala com banco nenhum.
import { ITENS } from '../../scripts/itens.mjs';

export const DEMO = process.env.NEXT_PUBLIC_DEMO === '1';

const CHAVE = 'presentes-demo:reservas'; // { [id]: { em, token } }
const OUTRA_PESSOA = { em: '2027-01-01T00:00:00Z', token: 'outra-pessoa' };

export function criarDemo(guarda = localStorage, base = process.env.NEXT_PUBLIC_BASE ?? '') {
  const ouvintes = new Set();

  function reservas() {
    // comeca com um item ja reservado por outra pessoa, pra mostrar como fica
    return JSON.parse(guarda.getItem(CHAVE)) ?? { 3: OUTRA_PESSOA };
  }
  function salvar(r) {
    guarda.setItem(CHAVE, JSON.stringify(r));
    ouvintes.forEach(avisar => avisar());
  }
  // outra aba do mesmo navegador mexeu
  globalThis.addEventListener?.('storage', e => { if (e.key === CHAVE) ouvintes.forEach(avisar => avisar()); });

  const funcoes = {
    reservar({ p_id: id, p_token: token }) {
      const r = reservas();
      if (r[id]) return r[id].token === token;
      salvar({ ...r, [id]: { em: new Date().toISOString(), token } });
      return true;
    },
    desreservar({ p_id: id, p_token: token }) {
      const { [id]: atual, ...resto } = reservas();
      if (atual?.token !== token) return false;
      salvar(resto);
      return true;
    }
  };

  function listar() {
    const r = reservas();
    return ITENS.map(item => ({
      ...item, id: String(item.ordem), foto: `${base}/fotos/${item.ordem}.webp`,
      reservado_em: r[item.ordem]?.em ?? null
    }));
  }

  return {
    from: () => ({ select: () => ({ order: async () => ({ data: listar(), error: null }) }) }),
    rpc: async (funcao, args) => ({ data: funcoes[funcao](args), error: null }),
    channel() {
      const canal = {
        on(_tipo, _filtro, avisar) { canal.avisar = avisar; return canal; },
        subscribe() { ouvintes.add(canal.avisar); return canal; }
      };
      return canal;
    },
    removeChannel(canal) { ouvintes.delete(canal.avisar); }
  };
}
