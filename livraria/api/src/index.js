require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./db');
const seed = require('./seed');
const { gerarToken, autenticar, apenasAdmin } = require('./auth');

seed(); 

const app = express();
app.use(cors());
app.use(express.json());

const STATUS_VALIDOS = ['quero_ler', 'lendo', 'lido'];
const publico = (u) => ({
  id: u.id, nome: u.nome, email: u.email, role: u.role, aprovado: !!u.aprovado,
});

function semAcento(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

app.get('/', (_req, res) => res.json({ api: 'Livraria API', status: 'ok' }));

/* AUTH */
app.post('/auth/register', (req, res) => {
  const { nome, email, senha } = req.body || {};
  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Informe nome, email e senha' });
  }
  if (senha.length < 6) {
    return res.status(400).json({ erro: 'A senha deve ter ao menos 6 caracteres' });
  }
  const emailNorm = String(email).trim().toLowerCase();
  if (db.prepare('SELECT 1 FROM usuarios WHERE email = ?').get(emailNorm)) {
    return res.status(409).json({ erro: 'Email já cadastrado' });
  }
  db.prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?,?,?)')
    .run(nome.trim(), emailNorm, bcrypt.hashSync(senha, 10));
  res.status(201).json({ mensagem: 'Cadastro realizado. Aguarde a aprovação de um administrador.' });
});

app.post('/auth/login', (req, res) => {
  const { email, senha } = req.body || {};
  const u = db.prepare('SELECT * FROM usuarios WHERE email = ?')
    .get(String(email || '').trim().toLowerCase());
  if (!u || !bcrypt.compareSync(String(senha || ''), u.senha_hash)) {
    return res.status(401).json({ erro: 'Email ou senha inválidos' });
  }
  if (!u.aprovado) {
    return res.status(403).json({ erro: 'Cadastro aguardando aprovação do administrador' });
  }
  res.json({ token: gerarToken(u), usuario: publico(u) });
});

app.get('/auth/me', autenticar, (req, res) => {
  const u = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(req.usuario.id);
  if (!u) return res.status(404).json({ erro: 'Usuário não encontrado' });
  res.json(publico(u));
});

/* LIVRO */
function validarLivro(b, parcial = false) {
  if (!parcial || b.titulo !== undefined) if (!b.titulo?.trim()) return 'Título é obrigatório';
  if (!parcial || b.autor !== undefined) if (!b.autor?.trim()) return 'Autor é obrigatório';
  if (b.status !== undefined && !STATUS_VALIDOS.includes(b.status)) {
    return `Status deve ser: ${STATUS_VALIDOS.join(', ')}`;
  }
  if (b.nota !== undefined && b.nota !== null) {
    const n = Number(b.nota);
    if (!Number.isInteger(n) || n < 0 || n > 5) return 'Nota deve ser um inteiro de 0 a 5';
  }
  return null;
}

app.get('/livros', autenticar, (req, res) => {
  const { status, genero, busca } = req.query;
  let sql = 'SELECT * FROM livros WHERE usuario_id = ?';
  const params = [req.usuario.id];
  if (status) { sql += ' AND status = ?'; params.push(status); }
  sql += ' ORDER BY id DESC';

  let lista = db.prepare(sql).all(...params);

  if (genero) {
    const g = semAcento(genero);
    lista = lista.filter((l) => semAcento(l.genero).includes(g));
  }
  if (busca) {
    const b = semAcento(busca);
    lista = lista.filter(
      (l) => semAcento(l.titulo).includes(b) || semAcento(l.autor).includes(b)
    );
  }

  res.json(lista);
});

app.get('/livros/:id', autenticar, (req, res) => {
  const livro = db.prepare('SELECT * FROM livros WHERE id = ? AND usuario_id = ?')
    .get(req.params.id, req.usuario.id);
  if (!livro) return res.status(404).json({ erro: 'Livro não encontrado' });
  res.json(livro);
});

app.post('/livros', autenticar, (req, res) => {
  const erro = validarLivro(req.body || {});
  if (erro) return res.status(400).json({ erro });
  const { titulo, autor, genero = null, status = 'quero_ler', nota = null, resenha = null } = req.body;
  const info = db.prepare(
    'INSERT INTO livros (usuario_id, titulo, autor, genero, status, nota, resenha) VALUES (?,?,?,?,?,?,?)'
  ).run(req.usuario.id, titulo.trim(), autor.trim(), genero, status, nota, resenha);
  res.status(201).json(db.prepare('SELECT * FROM livros WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/livros/:id', autenticar, (req, res) => {
  try {
    const atual = db.prepare('SELECT * FROM livros WHERE id = ? AND usuario_id = ?')
      .get(req.params.id, req.usuario.id);
    if (!atual) return res.status(404).json({ erro: 'Livro não encontrado' });

    const erro = validarLivro(req.body || {}, true);
    if (erro) return res.status(400).json({ erro });

    const novo = { ...atual, ...req.body };
    db.prepare(
      'UPDATE livros SET titulo=?, autor=?, genero=?, status=?, nota=?, resenha=? WHERE id=?'
    ).run(
      novo.titulo,
      novo.autor,
      novo.genero ?? null,
      novo.status,
      novo.nota ?? null,
      novo.resenha ?? null,
      atual.id
    );

    res.json(db.prepare('SELECT * FROM livros WHERE id = ?').get(atual.id));
  } catch (err) {
    console.error('Erro ao editar livro:', err);
    res.status(500).json({ erro: 'Erro ao editar livro' });
  }
});

app.delete('/livros/:id', autenticar, (req, res) => {
  const info = db.prepare('DELETE FROM livros WHERE id = ? AND usuario_id = ?')
    .run(req.params.id, req.usuario.id);
  if (!info.changes) return res.status(404).json({ erro: 'Livro não encontrado' });
  res.status(204).end();
});

/* ADMIN */
app.get('/admin/usuarios', autenticar, apenasAdmin, (_req, res) => {
  const lista = db.prepare('SELECT * FROM usuarios ORDER BY aprovado ASC, id DESC').all();
  res.json(lista.map(publico));
});

app.patch('/admin/usuarios/:id/aprovar', autenticar, apenasAdmin, (req, res) => {
  const info = db.prepare('UPDATE usuarios SET aprovado = 1 WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ erro: 'Usuário não encontrado' });
  res.json({ mensagem: 'Usuário aprovado' });
});

app.delete('/admin/usuarios/:id', autenticar, apenasAdmin, (req, res) => {
  if (Number(req.params.id) === req.usuario.id) {
    return res.status(400).json({ erro: 'Você não pode remover a si mesmo' });
  }
  const info = db.prepare('DELETE FROM usuarios WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ erro: 'Usuário não encontrado' });
  res.status(204).end();
});

app.get('/admin/livros', autenticar, apenasAdmin, (_req, res) => {
  res.json(db.prepare(
    `SELECT l.*, u.nome AS usuario_nome FROM livros l
     JOIN usuarios u ON u.id = l.usuario_id ORDER BY l.id DESC`
  ).all());
});

/* 404 e erros  */
app.use((_req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Livraria API rodando na porta ${PORT}`));