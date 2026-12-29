import { test, expect } from '@playwright/test';

// Supabase de mentira, em memoria, compartilhado entre os "aparelhos".
function supabaseFalso() {
  const itens = [1, 2].map(n => ({
    id: 'id' + n, ordem: n, nome: 'Item ' + n, descricao: 'desc', preco: 19,
    loja: 'Loja', url: 'https://example.com/' + n, foto: null, reservado_em: null
  }));
  const tokens = {};

  async function abrir(browser) {
    const contexto = await browser.newContext();
    await contexto.routeWebSocket(/supabase\.co/, () => {});
    await contexto.route(/supabase\.co/, async rota => {
      const pedido = rota.request();
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (pedido.method() === 'OPTIONS') return rota.fulfill({ status: 204, headers });
      const corpo = pedido.postDataJSON() ?? {};
      const item = itens.find(i => i.id === corpo.p_id);
      let json = itens;
      if (pedido.url().includes('/rpc/reservar')) {
        json = !item.reservado_em;
        if (json) { item.reservado_em = new Date().toISOString(); tokens[item.id] = corpo.p_token; }
      } else if (pedido.url().includes('/rpc/desreservar')) {
        json = tokens[item.id] === corpo.p_token;
        if (json) { item.reservado_em = null; delete tokens[item.id]; }
      }
      return rota.fulfill({ headers, json });
    });
    const pagina = await contexto.newPage();
    await pagina.goto('/');
    await expect(pagina.getByText('Item 1')).toBeVisible();
    return pagina;
  }

  return { abrir };
}

async function reservarPrimeiro(pagina, nome) {
  await pagina.getByRole('button', { name: 'Vou dar esse' }).first().click();
  await pagina.getByPlaceholder('Teu primeiro nome').fill(nome);
  await pagina.getByRole('button', { name: 'Continuar' }).click();
  await pagina.getByRole('button', { name: 'Reservar pra mim' }).click();
}

test('o link da loja aparece sem pedir nome', async ({ browser }) => {
  const pagina = await supabaseFalso().abrir(browser);
  await expect(pagina.getByRole('link', { name: 'Só quero ver na loja' })).toHaveCount(2);
});

test('reservar, recarregar e desfazer', async ({ browser }) => {
  const falso = supabaseFalso();
  const ana = await falso.abrir(browser);
  await reservarPrimeiro(ana, 'Ana');
  await ana.getByRole('button', { name: 'Fechar' }).click();
  await ana.reload();

  const bia = await falso.abrir(browser);
  await expect(bia.getByText('Reservado', { exact: true })).toBeVisible();
  await expect(bia.getByRole('button', { name: 'Desfazer' })).toHaveCount(0);

  ana.once('dialog', d => d.accept());
  await ana.getByRole('button', { name: 'Desfazer' }).click();
  await expect(ana.getByText('2 disponíveis de 2')).toBeVisible();
});

test('quem chega depois recebe o aviso', async ({ browser }) => {
  const falso = supabaseFalso();
  const ana = await falso.abrir(browser);
  const bia = await falso.abrir(browser);
  await reservarPrimeiro(ana, 'Ana');
  await expect(ana.getByText('Reservado. É teu.')).toBeVisible();
  await reservarPrimeiro(bia, 'Bia');
  await expect(bia.getByText('Alguém chegou antes.')).toBeVisible();
});
