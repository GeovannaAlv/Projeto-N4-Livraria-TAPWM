import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL, cabecalho, nomesStatus, mostrarNota } from '../config.js';

export default function Livros() {
  const [livros, setLivros] = useState([]);
  const [busca, setBusca] = useState('');
  const [status, setStatus] = useState('');
  const [genero, setGenero] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregar();
  }, [busca, status, genero]);

  async function carregar() {
    const url = API_URL + '/livros?busca=' + encodeURIComponent(busca) +
      '&status=' + status + '&genero=' + encodeURIComponent(genero);
    try {
      const resposta = await fetch(url, { headers: cabecalho() });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      setErro('');
      setLivros(dados);
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  async function remover(id) {
    if (!window.confirm('Remover este livro?')) return;
    await fetch(API_URL + '/livros/' + id, { method: 'DELETE', headers: cabecalho() });
    carregar();
  }

  return (
    <div>
      <h2>Meus livros</h2>

      <div className="filtros">
        <input
          placeholder="Buscar por título ou autor"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos os status</option>
          <option value="quero_ler">Quero ler</option>
          <option value="lendo">Lendo</option>
          <option value="lido">Lido</option>
        </select>
        <input placeholder="Gênero" value={genero} onChange={(e) => setGenero(e.target.value)} />
      </div>

      {erro && <p className="erro">{erro}</p>}
      {livros.length === 0 && !erro && <p>Nenhum livro encontrado.</p>}

      <div className="lista">
        {livros.map((livro) => (
          <div className="caixa" key={livro.id}>
            <small>{nomesStatus[livro.status]}</small>
            <h3><Link to={'/livros/' + livro.id}>{livro.titulo}</Link></h3>
            <p>{livro.autor}</p>
            {livro.genero && <p className="cinza">{livro.genero}</p>}
            <p className="estrelas">{mostrarNota(livro.nota)}</p>
            <Link to={'/livros/' + livro.id + '/editar'} className="botao">Editar</Link>
            {' '}
            <button className="botao vermelho" onClick={() => remover(livro.id)}>Remover</button>
          </div>
        ))}
      </div>
    </div>
  );
}