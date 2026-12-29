import { formatarPreco } from '../lib/formato.js';

export default function ItemLinha({ item, meu, onPegar, onDesfazer }) {
  const deOutro = item.reservado_em && !meu;
  return (
    <div className={'row' + (deOutro ? ' tomado' : '')}>
      {item.foto && <img className="thumb" src={item.foto} alt="" />}
      <div className="txt">
        <h3 className="ttl">{item.nome}</h3>
        <p className="sub">{item.descricao}</p>
        <span className="line">
          {item.preco != null && (
            <span className="price">
              {formatarPreco(item.preco)}
            </span>
          )}
          <span className="store">{item.loja}</span>
          {!deOutro && item.url && (
            <a className="ver-loja" href={item.url} target="_blank" rel="noreferrer">
              Só quero ver na loja
            </a>
          )}
        </span>
      </div>
      {!item.reservado_em && (
        <button className="btn-pegar" onClick={() => onPegar(item)}>
          Vou dar esse
        </button>
      )}
      {meu && (
        <div className="meu">
          <span className="tag-tomado">É teu</span>
          <button className="btn-pegar" onClick={() => onDesfazer(item)}>Desfazer</button>
        </div>
      )}
      {deOutro && <span className="tag-tomado">Reservado</span>}
    </div>
  );
}
