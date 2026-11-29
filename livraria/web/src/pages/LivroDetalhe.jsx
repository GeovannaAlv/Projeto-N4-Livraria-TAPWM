import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API_URL, cabecalho, nomesStatus, mostrarNota } from '../config.js';

export default function LivroDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [livro, setLivro] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    fetch(API_URL + '/livros/' + id, { headers: cabecalho() })
      .then((r) => r.json())
      .then((dados) => {
        if (dados.erro) setErro(dados.erro);
        else setLivro(dados);
      });
  }, [id]);

  async function remover() {
    if (!window.confirm('Remover este livro?')) return;
    await fetch(API_URL + '/livros/' + id, { method: 'DELETE', headers: cabecalho() });
    navigate('/');
  }

  if (erro) return <p className="erro">{erro}</p>;
  if (!livro) return <p>Carregando...</p>;

  return (
    <div className="caixa">
      <small>{nomesStatus[livro.status]}</small>
      <h2>{livro.titulo}</h2>
      <p>{livro.autor}</p>
      {livro.genero && <p className="cinza">{livro.genero}</p>}
      <p className="estrelas">{mostrarNota(livro.nota)}</p>
      <h3>Resenha</h3>
      <p>{livro.resenha || 'Nenhuma resenha escrita ainda.'}</p>
      <Link to={'/livros/' + livro.id + '/editar'} className="botao">Editar</Link>
      {' '}
      <button className="botao vermelho" onClick={remover}>Remover</button>
      {' '}
      <Link to="/" className="botao cinzaBotao">Voltar</Link>
    </div>
  );
}