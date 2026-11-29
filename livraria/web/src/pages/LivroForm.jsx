import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_URL, cabecalho } from '../config.js';

export default function LivroForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [genero, setGenero] = useState('');
  const [status, setStatus] = useState('quero_ler');
  const [nota, setNota] = useState('');
  const [resenha, setResenha] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (id) {
      fetch(API_URL + '/livros/' + id, { headers: cabecalho() })
        .then((r) => r.json())
        .then((livro) => {
          setTitulo(livro.titulo);
          setAutor(livro.autor);
          setGenero(livro.genero || '');
          setStatus(livro.status);
          setNota(livro.nota === null ? '' : livro.nota);
          setResenha(livro.resenha || '');
        });
    }
  }, [id]);

  async function salvar(e) {
    e.preventDefault();
    if (salvando) return;
    setErro('');
    setSalvando(true);

    const livro = {
      titulo: titulo,
      autor: autor,
      genero: genero || null,
      status: status,
      nota: nota === '' ? null : Number(nota),
      resenha: resenha || null,
    };

    const url = id ? API_URL + '/livros/' + id : API_URL + '/livros';
    const metodo = id ? 'PUT' : 'POST';

    try {
      const resposta = await fetch(url, {
        method: metodo,
        headers: cabecalho(),
        body: JSON.stringify(livro),
      });
      if (!resposta.ok) {
        const dados = await resposta.json();
        setErro(dados.erro);
        setSalvando(false);
        return;
      }
      navigate('/');
    } catch (err) {
      setErro('Não foi possível conectar na API');
      setSalvando(false);
    }
  }

  return (
    <form className="caixa pequena" onSubmit={salvar}>
      <h2>{id ? 'Editar livro' : 'Novo livro'}</h2>
      {erro && <p className="erro">{erro}</p>}

      <label>Título</label>
      <input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />

      <label>Autor</label>
      <input value={autor} onChange={(e) => setAutor(e.target.value)} required />

      <label>Gênero</label>
      <input value={genero} onChange={(e) => setGenero(e.target.value)} />

      <label>Status</label>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="quero_ler">Quero ler</option>
        <option value="lendo">Lendo</option>
        <option value="lido">Lido</option>
      </select>

      <label>Nota</label>
      <select value={nota} onChange={(e) => setNota(e.target.value)}>
        <option value="">Sem nota</option>
        <option value="0">0</option>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
        <option value="5">5</option>
      </select>

      <label>Resenha</label>
      <textarea rows="5" value={resenha} onChange={(e) => setResenha(e.target.value)} />

      <button className="botao" disabled={salvando}>
        {salvando ? 'Salvando...' : 'Salvar'}
      </button>
    </form>
  );
}