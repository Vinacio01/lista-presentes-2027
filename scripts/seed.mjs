// Popula a tabela com os 6 itens: npm run seed
// Pode rodar de novo: atualiza os itens sem duplicar nem mexer nas reservas.
// Usa a service_role, que SO existe na tua maquina.
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import { ITENS } from './itens.mjs';
import { semear } from './semear.mjs';

for (const linha of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = linha.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] ??= m[2].trim();
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Faltou NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY no .env.local');
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

// foto do item 1 = public/fotos/1.jpg (ou .png, .webp)
function fotoDe(ordem) {
  const ext = ['jpg', 'png', 'webp'].find(e => existsSync(`public/fotos/${ordem}.${e}`));
  return ext ? { foto: `/fotos/${ordem}.${ext}` } : {}; // sem arquivo, nao mexe na coluna
}

const itens = ITENS.map(item => ({ ...item, ...fotoDe(item.ordem) }));
try {
  await semear(db, itens);
} catch (e) {
  console.error('Erro:', e.message);
  process.exit(1);
}
console.log(`${itens.length} itens na lista, ${itens.filter(i => i.foto).length} com foto.`);
