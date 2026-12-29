// Homem empurrando o carrinho ate a loja: abre o anuncio, nao reserva nada.
export default function BotaoLoja({ item }) {
  return (
    <a
      className="btn-loja" href={item.url} target="_blank" rel="noreferrer"
      aria-label={`Ver ${item.nome} na loja`} title="Ver na loja"
    >
      <svg viewBox="0 0 108 36" aria-hidden="true">
        <path className="chao" d="M3 33.5H105" />
        <g className="andando">
          <circle className="cheio" cx="18" cy="6" r="3.6" />
          <path className="corpo" d="M16.5 12 14 21.5" />
          <path d="M16.5 13.5 21.5 18 28 15.5" />
          <path className="perna" d="M14 21.5 18.5 26.5 17.5 32.5" />
          <path className="perna outra" d="M14 21.5 11.5 27 6.5 31" />
          <path d="M26 13.5H30L34 26.5H47" />
          <path d="M31 16.5H50.5L47.5 23.5H33" />
          <circle cx="36" cy="30.5" r="2" />
          <circle cx="45.5" cy="30.5" r="2" />
        </g>
        <path d="M78 15V33.5M102 15V33.5" />
        <path className="cheio" d="M78 5H102L105.5 13H74.5Z" />
        <path d="M74.5 13a3.9 3.9 0 0 0 7.75 0 3.9 3.9 0 0 0 7.75 0 3.9 3.9 0 0 0 7.75 0 3.9 3.9 0 0 0 7.75 0" />
        <path d="M82 33.5V21.5H89V33.5M92.5 21.5H98.5V27.5H92.5Z" />
      </svg>
    </a>
  );
}
