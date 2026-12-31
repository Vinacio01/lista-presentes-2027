// A lista vai pronta dentro da pagina, pra aparecer antes de o banco responder.
// Vem sem id: enquanto nao tem, ninguem sabe se o item esta livre.
import { ITENS } from '../../scripts/itens.mjs';

export const listaPronta = (base = process.env.NEXT_PUBLIC_BASE ?? '') =>
  ITENS.map(item => ({ ...item, foto: `${base}/fotos/${item.ordem}.webp`, reservado_em: null }));
