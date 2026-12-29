// Tudo que fala com o banco sobre os itens passa por aqui.
import { getSupabase } from '../lib/supabase.js';

// reservado_token fica de fora de proposito: o anon nao pode le-lo.
const COLUNAS = 'id, ordem, nome, descricao, preco, loja, url, foto, reservado_em';

async function rpc(sb, funcao, args) {
  const { data, error } = await sb.rpc(funcao, args);
  if (error) throw error;
  return data;
}

export async function listarItens(sb = getSupabase()) {
  const { data, error } = await sb.from('itens').select(COLUNAS).order('ordem');
  if (error) throw error;
  return data ?? [];
}

/** false = alguem chegou antes. */
export function reservarItem(id, nome, token, sb = getSupabase()) {
  return rpc(sb, 'reservar', { p_id: id, p_nome: nome, p_token: token });
}

/** false = a reserva nao era deste token. */
export function desreservarItem(id, token, sb = getSupabase()) {
  return rpc(sb, 'desreservar', { p_id: id, p_token: token });
}

/** Chama aoMudar quando a tabela muda. Devolve a funcao que cancela. */
export function assinarItens(aoMudar, sb = getSupabase()) {
  const canal = sb
    .channel('itens-ao-vivo')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'itens' }, aoMudar)
    .subscribe();
  return () => { sb.removeChannel(canal); };
}
