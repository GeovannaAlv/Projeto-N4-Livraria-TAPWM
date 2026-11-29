import { Routes, Route, Navigate } from 'react-router-dom';
import { pegarUsuario } from './config.js';
import Menu from './components/Menu.jsx';
import Login from './pages/Login.jsx';
import Cadastro from './pages/Cadastro.jsx';
import Livros from './pages/Livros.jsx';
import LivroForm from './pages/LivroForm.jsx';
import LivroDetalhe from './pages/LivroDetalhe.jsx';
import Admin from './pages/Admin.jsx';

// so deixa entrar se estiver logado
function Protegida({ children, soAdmin }) {
  const usuario = pegarUsuario();
  if (!usuario) return <Navigate to="/login" />;
  if (soAdmin && usuario.role !== 'admin') return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <div>
      <Menu />
      <div className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/" element={<Protegida><Livros /></Protegida>} />
          <Route path="/livros/novo" element={<Protegida><LivroForm /></Protegida>} />
          <Route path="/livros/:id" element={<Protegida><LivroDetalhe /></Protegida>} />
          <Route path="/livros/:id/editar" element={<Protegida><LivroForm /></Protegida>} />
          <Route path="/admin" element={<Protegida soAdmin><Admin /></Protegida>} />
        </Routes>
      </div>
    </div>
  );
}