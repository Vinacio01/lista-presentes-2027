import { createClient } from '@supabase/supabase-js';

// Criado sob demanda, nunca no import. Se criar no topo do modulo, o
// `next build` tenta instanciar durante o prerender, quando as variaveis
// ainda nao existem, e a build quebra.
let _cliente = null;

export function getSupabase() {
  if (!_cliente) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error('Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local');
    }
    _cliente = createClient(url, key);
  }
  return _cliente;
}

// Identidade sem senha: um token por aparelho, guardado no navegador.
const CHAVE_TOKEN = 'presentes:token';
const CHAVE_NOME = 'presentes:nome';

export function meuToken() {
  if (typeof window === 'undefined') return null;
  let t = localStorage.getItem(CHAVE_TOKEN);
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem(CHAVE_TOKEN, t);
  }
  return t;
}

export function meuNome() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CHAVE_NOME);
}

export function salvarNome(nome) {
  localStorage.setItem(CHAVE_NOME, nome.trim());
}

// Ids que este aparelho reservou. O site nao consegue ler o token no banco,
// entao e por aqui que ele sabe onde mostrar o "Desfazer".
const CHAVE_MEUS = 'presentes:meus';

export function minhasReservas() {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(CHAVE_MEUS)) ?? [];
  } catch {
    return [];
  }
}

export function lembrarReserva(id) {
  localStorage.setItem(CHAVE_MEUS, JSON.stringify([...new Set([...minhasReservas(), id])]));
}

export function esquecerReserva(id) {
  localStorage.setItem(CHAVE_MEUS, JSON.stringify(minhasReservas().filter(i => i !== id)));
}
