import { Link, useNavigate, useLocation } from 'react-router-dom';
import { pegarUsuario } from '../config.js';

export default function Menu() {
  const navigate = useNavigate();
  useLocation(); 
  const usuario = pegarUsuario();

  function sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  }

  return (
    <div className="menu">
      <Link to="/" className="logo">Livraria</Link>
      <div className="links">
        {usuario ? (
          <>
            <Link to="/">Meus livros</Link>
            <Link to="/livros/novo">Novo livro</Link>
            {usuario.role === 'admin' && <Link to="/admin">Admin</Link>}
            <span>Olá, {usuario.nome}</span>
            <button onClick={sair}>Sair</button>
          </>
        ) : (
          <>
            <Link to="/login">Entrar</Link>
            <Link to="/cadastro">Cadastrar</Link>
          </>
        )}
      </div>
    </div>
  );
}