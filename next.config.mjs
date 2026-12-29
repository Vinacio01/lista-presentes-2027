// A demonstracao (npm run build:demo) vira arquivos estaticos, pro GitHub Pages.
const demo = process.env.NEXT_PUBLIC_DEMO === '1'
  ? { output: 'export', basePath: process.env.NEXT_PUBLIC_BASE }
  : {};

/** @type {import('next').NextConfig} */
export default { reactStrictMode: true, ...demo };
