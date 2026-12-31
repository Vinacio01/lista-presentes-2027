import { test, expect } from '@playwright/test';
import { ITENS } from '../../scripts/itens.mjs';

async function fecharAviso(pagina) {
  await expect(pagina.locator('.aviso')).toBeVisible();
  await pagina.keyboard.press('Escape'); // o clique esperaria a etiqueta parar de balancar
  await expect(pagina.locator('.aviso')).toHaveCount(0);
}

// Supabase de mentira, em memoria, compartilhado entre os "aparelhos".
function supabaseFalso(mudancas = {}) {
  const itens = [1, 2].map(n => ({
    id: 'id' + n, ordem: n, nome: 'Item ' + n, descricao: 'desc', preco: 19,
    loja: 'Loja', url: 'https://example.com/' + n, foto: null, reservado_em: null, ...mudancas
  }));
  const tokens = {};
  const falhas = { perderResposta: false }; // reserva, mas a resposta nao chega
  const inscritos = []; // conexoes de tempo real abertas

  // Protocolo do Supabase Realtime: [join_ref, ref, topico, evento, dados]
  function tempoReal(ws) {
    ws.onMessage(texto => {
      const [joinRef, ref, topico, evento] = JSON.parse(texto);
      const inscricao = { id: 1, event: '*', schema: 'public', table: 'itens' };
      const response = evento === 'phx_join' ? { postgres_changes: [inscricao] } : {};
      ws.send(JSON.stringify([joinRef, ref, topico, 'phx_reply', { status: 'ok', response }]));
      if (evento === 'phx_join') inscritos.push({ ws, topico });
    });
  }

  function avisarMudanca() {
    const data = {
      type: 'UPDATE', schema: 'public', table: 'itens', commit_timestamp: '',
      columns: [], record: {}, old_record: {}, errors: null
    };
    for (const { ws, topico } of inscritos) {
      ws.send(JSON.stringify([null, null, topico, 'postgres_changes', { ids: [1], data }]));
    }
  }

  async function abrir(browser) {
    const contexto = await browser.newContext();
    await contexto.routeWebSocket(/supabase\.co/, tempoReal);
    await contexto.route(/supabase\.co/, async rota => {
      const pedido = rota.request();
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (pedido.method() === 'OPTIONS') return rota.fulfill({ status: 204, headers });
      const corpo = pedido.postDataJSON() ?? {};
      const item = itens.find(i => i.id === corpo.p_id);
      let json = itens;
      if (pedido.url().includes('/rpc/reservar')) {
        json = !item.reservado_em || tokens[item.id] === corpo.p_token;
        if (json) { item.reservado_em = new Date().toISOString(); tokens[item.id] = corpo.p_token; avisarMudanca(); }
        if (falhas.perderResposta) { falhas.perderResposta = false; return rota.abort(); }
      } else if (pedido.url().includes('/rpc/desreservar')) {
        json = tokens[item.id] === corpo.p_token;
        if (json) { item.reservado_em = null; delete tokens[item.id]; avisarMudanca(); }
      }
      return rota.fulfill({ headers, json });
    });
    const pagina = await contexto.newPage();
    await pagina.goto('/');
    await expect(pagina.getByText('Item 1')).toBeVisible();
    await fecharAviso(pagina);
    return pagina;
  }

  return { abrir, falhas };
}

async function reservarPrimeiro(pagina, nome) {
  await pagina.getByRole('button', { name: 'Vou dar esse' }).first().click();
  await pagina.getByPlaceholder('Teu primeiro nome').fill(nome);
  await pagina.getByRole('button', { name: 'Continuar' }).click();
  await pagina.getByRole('button', { name: 'Reservar pra mim' }).click();
}

test('o carrinho abre a loja direto, e o card de reserva não tem link', async ({ browser }) => {
  const pagina = await supabaseFalso().abrir(browser);
  const carrinho = pagina.getByRole('link', { name: 'Ir à loja: Item 1' });
  await expect(carrinho).toHaveAttribute('href', 'https://example.com/1');
  await expect(carrinho).toHaveAttribute('target', '_blank');
  await pagina.getByRole('button', { name: 'Vou dar esse' }).first().click();
  await pagina.getByPlaceholder('Teu primeiro nome').fill('Ana');
  await pagina.getByRole('button', { name: 'Continuar' }).click();
  await expect(pagina.getByRole('button', { name: 'Reservar pra mim' })).toBeVisible();
  await expect(pagina.getByRole('dialog').getByRole('link')).toHaveCount(0);
});

test('reservar, recarregar e desfazer', async ({ browser }) => {
  const falso = supabaseFalso();
  const ana = await falso.abrir(browser);
  await reservarPrimeiro(ana, 'Ana');
  await ana.getByRole('button', { name: 'Fechar' }).click();
  await ana.reload();
  await fecharAviso(ana);

  const bia = await falso.abrir(browser);
  await expect(bia.getByText('Reservado', { exact: true })).toBeVisible();
  await expect(bia.getByRole('button', { name: 'Desfazer' })).toHaveCount(0);
  // a linha fica cinza pra todo mundo, inclusive pra quem reservou
  await expect(ana.locator('.row.tomado')).toHaveCount(1);
  await expect(bia.locator('.row.tomado')).toHaveCount(1);

  ana.once('dialog', d => d.accept());
  await ana.getByRole('button', { name: 'Desfazer' }).click();
  await expect(ana.getByText('2 disponíveis de 2')).toBeVisible();
  await expect(ana.locator('.row.tomado')).toHaveCount(0);
});

test('quem chega depois recebe o aviso', async ({ browser }) => {
  const falso = supabaseFalso();
  const ana = await falso.abrir(browser);
  const bia = await falso.abrir(browser);
  // bia ja esta com o card aberto quando ana reserva
  await bia.getByRole('button', { name: 'Vou dar esse' }).first().click();
  await bia.getByPlaceholder('Teu primeiro nome').fill('Bia');
  await bia.getByRole('button', { name: 'Continuar' }).click();
  await reservarPrimeiro(ana, 'Ana');
  await expect(ana.getByText('Reservado. É teu.')).toBeVisible();
  await bia.getByRole('button', { name: 'Reservar pra mim' }).click();
  await expect(bia.getByText('Alguém chegou antes.')).toBeVisible();
});

test('a lista atualiza ao vivo sem tirar o foco do nome', async ({ browser }) => {
  const falso = supabaseFalso();
  const ana = await falso.abrir(browser);
  const bia = await falso.abrir(browser);
  await bia.getByRole('button', { name: 'Vou dar esse' }).last().click();
  const campo = bia.getByPlaceholder('Teu primeiro nome');
  await expect(campo).toBeFocused();
  await reservarPrimeiro(ana, 'Ana');
  await expect(bia.getByText('1 disponíveis de 2')).toBeVisible();
  await expect(campo).toBeFocused();
});

test('item sem link nem preço pode ser reservado', async ({ browser }) => {
  const pagina = await supabaseFalso({ url: null, preco: null, loja: null }).abrir(browser);
  await reservarPrimeiro(pagina, 'Ana');
  await expect(pagina.getByText('Reservado. É teu.')).toBeVisible();
  await expect(pagina.getByText(/loja/i)).toHaveCount(0);
  await expect(pagina.getByRole('link', { name: /Item 1/ })).toHaveCount(0);
});

test('o card do Pix só mostra a chave depois do toque, e copia', async ({ browser }) => {
  const pagina = await supabaseFalso().abrir(browser);
  await pagina.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await expect(pagina.getByText('pix@exemplo.com')).toHaveCount(0);
  await pagina.getByRole('button', { name: 'Fazer Pix' }).click();
  await expect(pagina.getByText('pix@exemplo.com')).toBeVisible();
  await pagina.getByRole('button', { name: 'Copiar chave' }).click();
  await expect(pagina.getByText('Chave copiada.')).toBeVisible();
  expect(await pagina.evaluate(() => navigator.clipboard.readText())).toBe('pix@exemplo.com');
  await pagina.keyboard.press('Escape');
  await expect(pagina.getByText('pix@exemplo.com')).toHaveCount(0);
});

test('internet caiu na hora de reservar: tentar de novo confirma', async ({ browser }) => {
  const falso = supabaseFalso();
  const ana = await falso.abrir(browser);
  falso.falhas.perderResposta = true;
  await reservarPrimeiro(ana, 'Ana');
  await expect(ana.getByText('Deu ruim no servidor')).toBeVisible();
  await ana.getByRole('button', { name: 'Reservar pra mim' }).click();
  await expect(ana.getByText('Reservado. É teu.')).toBeVisible();
  await ana.getByRole('button', { name: 'Fechar' }).click();
  await expect(ana.getByRole('button', { name: 'Desfazer' })).toBeVisible();
});

test('o tema segue o aparelho, troca no botão e fica salvo', async ({ browser }) => {
  const pagina = await supabaseFalso().abrir(browser);
  const html = pagina.locator('html');
  await expect(html).toHaveAttribute('data-tema', 'claro');
  await pagina.emulateMedia({ colorScheme: 'dark' });
  await pagina.reload();
  await fecharAviso(pagina);
  await expect(html).toHaveAttribute('data-tema', 'escuro');
  await pagina.getByRole('switch', { name: 'Modo escuro' }).click();
  await expect(html).toHaveAttribute('data-tema', 'claro');
  await pagina.reload();
  await fecharAviso(pagina);
  await expect(html).toHaveAttribute('data-tema', 'claro');
});

test('a lista já vem pronta na página, e só libera a reserva depois de conferir', async ({ browser }) => {
  const contexto = await browser.newContext();
  await contexto.route(/supabase\.co/, () => {}); // o banco nunca responde
  const pagina = await contexto.newPage();
  await pagina.goto('/');
  await expect(pagina.locator('.row')).toHaveCount(ITENS.length);
  await expect(pagina.getByRole('button', { name: 'Vou dar esse' })).toHaveCount(0);
  await expect(pagina.getByRole('button', { name: 'Conferindo…' }).first()).toBeDisabled();
  await contexto.close();
});

test('o aviso de preço aparece ao abrir e sai sozinho depois de 5 segundos', async ({ browser }) => {
  const contexto = await browser.newContext();
  await contexto.route(/supabase\.co/, () => {});
  const pagina = await contexto.newPage();
  await pagina.goto('/');
  const aviso = pagina.locator('.aviso');
  await expect(aviso).toContainText('Confere o preço na loja');
  await expect(aviso.locator('.roda-preco')).toHaveText('R$ 19,00R$ 39,05R$ 80,39R$ 39,90');
  await pagina.waitForTimeout(3500);
  await expect(aviso).toBeVisible();
  await expect(aviso).toHaveCount(0, { timeout: 5000 });
  await contexto.close();
});
