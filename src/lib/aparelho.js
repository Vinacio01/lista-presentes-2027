// Identidade sem senha, guardada no navegador de cada aparelho.
const CHAVE_TOKEN = 'presentes:token';
const CHAVE_NOME = 'presentes:nome';
// Ids que este aparelho reservou. O site nao consegue ler o token no banco,
// entao e por aqui que ele sabe onde mostrar o "Desfazer".
const CHAVE_MEUS = 'presentes:meus';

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
