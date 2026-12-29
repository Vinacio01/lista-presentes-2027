import { SCRIPT_TEMA } from '../lib/aparelho.js';
import './globals.css';

export const metadata = {
  title: 'Lista de presentes',
  description: 'Umas ideias, caso queiram.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
