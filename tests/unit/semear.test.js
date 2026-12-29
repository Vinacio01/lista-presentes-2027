import { test } from 'node:test';
import assert from 'node:assert/strict';
import { semear } from '../../scripts/semear.mjs';

// tabela em memoria com so o que o semear usa
function bancoFalso(linhas) {
  return {
    from: () => ({
      update: dados => ({
        eq: (coluna, valor) => ({
          select: async () => {
            const achadas = linhas.filter(l => l[coluna] === valor);
            achadas.forEach(l => Object.assign(l, dados));
            return { data: achadas, error: null };
          }
        })
      }),
      insert: async dados => { linhas.push({ ...dados, reservado_em: null }); return { error: null }; }
    })
  };
}

test('rodar o seed de novo não duplica nem mexe nas reservas', async () => {
  const linhas = [];
  const db = bancoFalso(linhas);
  await semear(db, [{ ordem: 1, nome: 'A' }, { ordem: 2, nome: 'B' }]);
  linhas[0].reservado_em = 'agora';
  await semear(db, [{ ordem: 1, nome: 'A', foto: '/fotos/1.jpg' }, { ordem: 2, nome: 'B' }]);
  assert.equal(linhas.length, 2);
  assert.equal(linhas[0].reservado_em, 'agora');
  assert.equal(linhas[0].foto, '/fotos/1.jpg');
});
