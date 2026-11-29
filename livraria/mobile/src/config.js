export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000';

export const COR = '#7b4b2a';

export const nomesStatus = {
  quero_ler: 'Quero ler',
  lendo: 'Lendo',
  lido: 'Lido',
};

export function mostrarNota(nota) {
  if (nota === null) return 'Sem nota';
  return '★'.repeat(nota) + '☆'.repeat(5 - nota);
}