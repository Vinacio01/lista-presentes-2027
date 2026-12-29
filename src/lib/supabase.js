import { createClient } from '@supabase/supabase-js';
import { criarDemo, DEMO } from './demo.js';

// Criado sob demanda, nunca no import. Se criar no topo do modulo, o
// `next build` tenta instanciar durante o prerender, quando as variaveis
// ainda nao existem, e a build quebra.
let _cliente = null;

export function getSupabase() {
  if (!_cliente && DEMO) _cliente = criarDemo();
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
