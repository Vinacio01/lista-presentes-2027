// Popula a tabela com os 6 itens: npm run seed
// Pode rodar de novo: atualiza os itens sem duplicar nem mexer nas reservas.
// Usa a service_role, que SO existe na tua maquina.
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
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

const ITENS = [
  { ordem: 1, nome: 'Suporte de headset',
    descricao: 'Prende na borda da mesa e tira o fone de cima do teclado.',
    preco: 19.00, loja: 'Shopee',
    url: 'https://shopee.com.br/Suporte-Headset-Mesa-Ajust%C3%A1vel-Gamer-Fone-Ouvido-Universal-Pr%C3%A1tico-Resistente-i.664761873.26444609478' },
  { ordem: 2, nome: 'Bomba de chimarrão',
    descricao: 'Curvada e torcida, bico dourado. Peneira fina, não passa erva.',
    preco: 39.90, loja: 'Shopee',
    url: 'https://shopee.com.br/Bomba-Chimarr%C3%A3o-Curvada-Torcida-Bico-Dourado-i.338633039.22697599753' },
  { ordem: 3, nome: 'Erva-mate Barão de Cotegipe',
    descricao: 'Tipo argentina: folha mais grossa, amarga menos e rende mais.',
    preco: 36.50, loja: 'Amazon',
    url: 'https://www.amazon.com.br/dp/B0BJMTQDBC' },
  { ordem: 4, nome: 'Caneca de cerâmica, 500 ml',
    descricao: 'Pintada à mão, salpicado rústico. Funda, cabe café de verdade.',
    preco: 39.05, loja: 'Shopee',
    url: 'https://shopee.com.br/product/1669623949/57311307995' },
  { ordem: 5, nome: 'Hub USB 4 em 1',
    descricao: 'Formato de controle retrô. Duas USB 2.0 e duas Type-C.',
    preco: 39.90, loja: 'Shopee',
    url: 'https://shopee.com.br/Adaptador-De-Interface-USB-Tipo-C-4-Em-1-HUB-De-Modelagem-De-Gamepad-Para-Controlador-De-Jogo-Computador-Laptop-PC-i.1470557002.42468067846' },
  // sem link nem preco por enquanto: o site mostra so nome, descricao e foto
  { ordem: 6, nome: 'Chinelo Havaianas Brasil',
    descricao: 'Azul-marinho, com a bandeirinha. Tamanho 39.',
    preco: null, loja: null, url: null }
];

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
