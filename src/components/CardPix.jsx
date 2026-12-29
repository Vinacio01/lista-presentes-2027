'use client';

import { useState } from 'react';
import Janela from './Janela';

// Vem do ambiente porque o repositorio e publico. Sem ela, o card nao aparece.
const CHAVE = process.env.NEXT_PUBLIC_PIX_CHAVE;

export default function CardPix() {
  const [aberto, setAberto] = useState(false);
  const [aviso, setAviso] = useState(null);

  if (!CHAVE) return null;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(CHAVE);
      setAviso('Chave copiada. Agora é só colar no app do banco.');
    } catch {
      setAviso('Não consegui copiar. Seleciona a chave e copia à mão.');
    }
  }

  function fechar() {
    setAberto(false);
    setAviso(null);
  }

  return (
    <>
      <button className="pix" onClick={() => setAberto(true)}>
        <span className="pix-tapado" aria-hidden="true"><i /><i /><i /></span>
        <span className="pix-frente">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          Fazer Pix
        </span>
      </button>

      {aberto && (
        <Janela titulo="Fazer Pix" onFechar={fechar}>
          <p className="gmsg">Prefere mandar um Pix?</p>
          <p className="gitem">Confere se aparece o nome do Vinicius antes de enviar.</p>
          <p className="pix-chave">{CHAVE}</p>
          <p className="gitem" role="status">{aviso}</p>
          <button className="ggo" onClick={copiar}>Copiar chave</button>
          <button className="gback" onClick={fechar}>Fechar</button>
        </Janela>
      )}
    </>
  );
}
