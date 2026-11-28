const bcrypt = require('bcryptjs');
const db = require('./db');

function criarUsuario(nome, email, senha, role, aprovado) {
  const existente = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email);
  if (existente) return existente.id;
  const info = db
    .prepare('INSERT INTO usuarios (nome, email, senha_hash, role, aprovado) VALUES (?,?,?,?,?)')
    .run(nome, email, bcrypt.hashSync(senha, 10), role, aprovado);
  return info.lastInsertRowid;
}

function seed() {
  criarUsuario('Administrador', 'admin@teste.com', '123456', 'admin', 1);
  const userId = criarUsuario('Usuário Teste', 'usuario@teste.com', '123456', 'user', 1);
  criarUsuario('Usuário Pendente', 'pendente@teste.com', '123456', 'user', 0);

  const qtd = db.prepare('SELECT COUNT(*) AS n FROM livros WHERE usuario_id = ?').get(userId).n;
  if (qtd === 0) {
    const ins = db.prepare(
      'INSERT INTO livros (usuario_id, titulo, autor, genero, status, nota, resenha) VALUES (?,?,?,?,?,?,?)'
    );
    ins.run(userId, 'Dom Casmurro', 'Machado de Assis', 'Romance', 'lido', 5, 'Clássico absoluto da literatura brasileira.');
    ins.run(userId, 'O Hobbit', 'J. R. R. Tolkien', 'Fantasia', 'lendo', null, null);
    ins.run(userId, 'Duna', 'Frank Herbert', 'Ficção científica', 'quero_ler', null, null);
  }
}

module.exports = seed;

if (require.main === module) {
  seed();
  console.log('Seed concluído. Logins de teste:');
  console.log('  admin@teste.com    / 123456 (admin)');
  console.log('  usuario@teste.com  / 123456 (usuário aprovado)');
  console.log('  pendente@teste.com / 123456 (aguardando aprovação)');
}