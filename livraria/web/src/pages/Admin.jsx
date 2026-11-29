import { useEffect, useState } from 'react';
import { API_URL, cabecalho, nomesStatus } from '../config.js';

export default function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  const [livros, setLivros] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    try {
      const resUsuarios = await fetch(API_URL + '/admin/usuarios', { headers: cabecalho() });
      const resLivros = await fetch(API_URL + '/admin/livros', { headers: cabecalho() });
      setUsuarios(await resUsuarios.json());
      setLivros(await resLivros.json());
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  async function aprovar(id) {
    await fetch(API_URL + '/admin/usuarios/' + id + '/aprovar', {
      method: 'PATCH',
      headers: cabecalho(),
    });
    carregar();
  }

  async function removerUsuario(id) {
    if (!window.confirm('Remover este usuário e os livros dele?')) return;
    await fetch(API_URL + '/admin/usuarios/' + id, { method: 'DELETE', headers: cabecalho() });
    carregar();
  }

  return (
    <div>
      <h2>Painel do administrador</h2>
      {erro && <p className="erro">{erro}</p>}

      <h3>Usuários</h3>
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Perfil</th>
            <th>Situação</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id}>
              <td>{u.nome}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.aprovado ? 'Aprovado' : 'Pendente'}</td>
              <td>
                {!u.aprovado && <button className="botao" onClick={() => aprovar(u.id)}>Aprovar</button>}
                {' '}
                {u.role !== 'admin' && (
                  <button className="botao vermelho" onClick={() => removerUsuario(u.id)}>Remover</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Todos os livros</h3>
      <table>
        <thead>
          <tr>
            <th>Título</th>
            <th>Autor</th>
            <th>Status</th>
            <th>Usuário</th>
          </tr>
        </thead>
        <tbody>
          {livros.map((l) => (
            <tr key={l.id}>
              <td>{l.titulo}</td>
              <td>{l.autor}</td>
              <td>{nomesStatus[l.status]}</td>
              <td>{l.usuario_nome}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}