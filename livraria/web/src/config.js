export const API_URL = import.meta.env.VITE_API_URL || 'https://livraria-api-kzx9.onrender.com';

export const nomesStatus = {
  quero_ler: 'Quero ler',
  lendo: 'Lendo',
  lido: 'Lido',
};

export function pegarToken() {
  return localStorage.getItem('token');
}

export function pegarUsuario() {
  const texto = localStorage.getItem('usuario');
  return texto ? JSON.parse(texto) : null;
}

export function cabecalho() {
  return {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + pegarToken(),
  };
}

export function mostrarNota(nota) {
  if (nota === null) return 'Sem nota';
  return '★'.repeat(nota) + '☆'.repeat(5 - nota);
}