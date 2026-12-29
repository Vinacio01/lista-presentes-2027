// Gera as imagens do README a partir dos .html de docs/assets: npm run docs
import { chromium } from '@playwright/test';

const pasta = new URL('../docs/assets/', import.meta.url);
const imagens = { banner: [1200, 360], diagrama: [1120, 500], 'diagrama-completo': [1400, 1010] };

const navegador = await chromium.launch();
for (const [nome, [width, height]] of Object.entries(imagens)) {
  const pagina = await navegador.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await pagina.goto(new URL(`${nome}.html`, pasta).href);
  await pagina.screenshot({ path: new URL(`${nome}.png`, pasta).pathname });
}
await navegador.close();
