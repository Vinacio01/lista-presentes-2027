'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Janela por cima da página: fecha com Esc ou clicando fora. */
export default function Janela({ titulo, onFechar, children }) {
  const caixa = useRef(null);

  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onFechar(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onFechar]);

  // So ao abrir: refazer isso a cada atualizacao da lista tiraria o foco do campo.
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    if (!caixa.current?.contains(document.activeElement)) caixa.current?.focus();
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Direto no body, para nao herdar o estilo de onde foi aberta.
  return createPortal(
    <div className="gate" onClick={e => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="gcard" ref={caixa} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo}>
        {children}
      </div>
    </div>,
    document.body
  );
}
