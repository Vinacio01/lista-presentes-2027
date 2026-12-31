import { DEMO } from '../lib/demo.js';
import { SCRIPT_TEMA } from '../lib/aparelho.js';
import './globals.css';

export const metadata = {
  title: 'Lista de presentes',
  description: 'Umas ideias, caso queiram.'
};

const BANCO = DEMO ? null : process.env.NEXT_PUBLIC_SUPABASE_URL;

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
        {/* ja abre a conexao com o banco enquanto o codigo baixa */}
        {BANCO && <link rel="preconnect" href={BANCO} crossOrigin="anonymous" />}
      </head>
      <body>{children}</body>
    </html>
  );
}
