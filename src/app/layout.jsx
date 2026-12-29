import './globals.css';

export const metadata = {
  title: 'Lista de presentes',
  description: 'Umas ideias, caso queiram.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
