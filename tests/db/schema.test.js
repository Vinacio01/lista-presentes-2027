// Roda o supabase/schema.sql num Postgres VAZIO e descartavel.
// Uso: DATABASE_URL=postgres://... npm run test:db
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const banco = process.env.DATABASE_URL;
if (!banco) throw new Error('Defina DATABASE_URL com um Postgres vazio e descartavel');

const executar = promisify(execFile);
const arquivo = caminho => fileURLToPath(new URL(caminho, import.meta.url));
const psql = async (...args) =>
  (await executar('psql', [banco, '-X', '-q', '-tA', '-v', 'ON_ERROR_STOP=1', ...args])).stdout.trim();
const anon = sql => psql('-c', 'set role anon', '-c', sql);

const T1 = '11111111-1111-1111-1111-111111111111';
const T2 = '22222222-2222-2222-2222-222222222222';
let id;

before(async () => {
  await psql('-f', arquivo('./supabase-falso.sql'));
  await psql('-f', arquivo('../../supabase/schema.sql'));
  await psql('-c', "insert into itens (nome) values ('A')");
  id = await psql('-c', 'select id from itens');
});

test('duas reservas ao mesmo tempo: só uma passa', async () => {
  // a primeira segura a transacao aberta enquanto a segunda tenta
  const primeira = psql(
    '-c', 'set role anon',
    '-c', `begin; select reservar('${id}','Ana','${T1}'); select pg_sleep(2); commit;`
  );
  await new Promise(r => setTimeout(r, 700));
  const segunda = await anon(`select reservar('${id}','Bia','${T2}')`);
  assert.equal((await primeira).split('\n')[0], 't');
  assert.equal(segunda, 'f');
  assert.equal(await psql('-c', 'select nome from reservas'), 'Ana');
});

test('o mesmo aparelho pode repetir a reserva sem duplicar', async () => {
  const repetir = () => anon(`select reservar('${id}','Ana','${T1}')`);
  assert.deepEqual(await Promise.all([repetir(), repetir()]), ['t', 't']);
  assert.equal(await anon(`select reservar('${id}','Bia','${T2}')`), 'f');
  assert.equal(await psql('-c', 'select count(*) from reservas'), '1');
});

test('o seed consegue ler e gravar itens com a service_role', async () => {
  const servico = sql => psql('-c', 'set role service_role', '-c', sql);
  await servico("insert into itens (ordem, nome) values (99, 'Teste')");
  assert.equal(await servico("update itens set nome = 'Outro' where ordem = 99 returning nome"), 'Outro');
  await psql('-c', 'delete from itens where ordem = 99');
});

test('quem tem login não ganha nada além do anon', async () => {
  for (const tabela of ['itens', 'reservas']) {
    await assert.rejects(
      psql('-c', 'set role authenticated', '-c', `truncate ${tabela} cascade`), /permission denied/);
  }
});

test('anon não lê nomes nem token, e não escreve direto', async () => {
  for (const sql of [
    'select nome from reservas',
    'select reservado_token from itens',
    'update itens set reservado_em = null',
    `insert into reservas (item_id, nome) values ('${id}', 'x')`
  ]) {
    await assert.rejects(anon(sql), /permission denied/, sql);
  }
});

test('só quem reservou desfaz', async () => {
  assert.equal(await anon(`select desreservar('${id}','${T2}')`), 'f');
  assert.equal(await anon(`select desreservar('${id}','${T1}')`), 't');
  assert.equal(await psql('-c', 'select count(*) from reservas'), '0');
});

test('20 pessoas no mesmo item ao mesmo tempo: só uma passa', async () => {
  const respostas = await Promise.all(Array.from({ length: 20 }, (_, i) =>
    anon(`select reservar('${id}', 'Pessoa ${i}', gen_random_uuid())`)));
  assert.equal(respostas.filter(r => r === 't').length, 1);
  assert.equal(await psql('-c', 'select count(*) from reservas'), '1');
});
