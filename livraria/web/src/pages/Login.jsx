import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config.js';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    try {
      const resposta = await fetch(API_URL + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, senha: senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      localStorage.setItem('token', dados.token);
      localStorage.setItem('usuario', JSON.stringify(dados.usuario));
      navigate('/');
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  return (
    <form className="caixa pequena" onSubmit={entrar}>
      <h2>Entrar</h2>
      {erro && <p className="erro">{erro}</p>}
      <label>Email</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label>Senha</label>
      <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
      <button className="botao">Entrar</button>
      <p>Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </form>
  );
}