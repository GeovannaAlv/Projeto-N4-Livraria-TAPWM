import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config.js';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function cadastrar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    try {
      const resposta = await fetch(API_URL + '/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      setSucesso(dados.mensagem);
      setNome('');
      setEmail('');
      setSenha('');
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  return (
    <form className="caixa pequena" onSubmit={cadastrar}>
      <h2>Criar conta</h2>
      {erro && <p className="erro">{erro}</p>}
      {sucesso && <p className="sucesso">{sucesso}</p>}
      <label>Nome completo</label>
      <input value={nome} onChange={(e) => setNome(e.target.value)} required />
      <label>Email</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label>Senha (mínimo 6 caracteres)</label>
      <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
      <button className="botao">Cadastrar</button>
      <p>Já tem conta? <Link to="/login">Entrar</Link></p>
    </form>
  );
}