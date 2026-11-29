# Projeto-N4-Livraria-TAPWM
# Livraria - Biblioteca de Livros

Projeto da disciplina: site em React + aplicativo em React Native + API própria, todos sobre o mesmo tema: uma lista de leitura pessoal, em que cada usuário cadastra seus livros, marca o status (quero ler, lendo, lido), dá nota e escreve resenhas.

## Integrantes do grupo

- Geovanna Alves Saccoccio/ RA: 1681432612013

## Estrutura do repositório

| Pasta     | O que é            | Tecnologias                   |
|-----------|--------------------|-------------------------------|
| api/      | API REST           | Node.js, Express, SQLite, JWT |
| web/      | Site               | React, Vite, React Router     |
| mobile/   | Aplicativo Android | React Native, Expo            |


O APK compilado está na página de Releases deste repositório.

## Links

- API em produção: https://livraria-api-kzx9.onrender.com
- Site em produção: https://livraria-web-zkyl.onrender.com
- APK: aba Releases do repositório

A API roda numa hospedagem gratuita. Se ficar um tempo sem uso, a primeira requisição pode levar cerca de 1 minuto para "acordar".

## Logins de teste

| Email              | Senha  | Perfil                                                        |
|--------------------|--------|---------------------------------------------------------------|
| admin@teste.com    | 123456 | Administrador: aprova usuários (painel disponível só no site) |
| usuario@teste.com  | 123456 | Usuário aprovado, já com 3 livros cadastrados                 |
| pendente@teste.com | 123456 | Usuário aguardando aprovação: o login é bloqueado             |

Esses usuários são criados automaticamente toda vez que a API inicia.

## Aprovação de login

1. Qualquer pessoa pode se cadastrar (no site ou no app), mas a conta nasce pendente.
2. Enquanto estiver pendente, o login é recusado com a mensagem "Cadastro aguardando aprovação do administrador".
3. O administrador entra no site, abre o painel Admin e clica em Aprovar.
4. Depois disso o usuário consegue entrar normalmente, no site e no app.

## Roteiro rápido de teste

1. Entre como usuario@teste.com: aparecem 3 livros. Teste busca, filtro por status, detalhes, criar, editar e remover.
2. Tente entrar como pendente@teste.com: o login deve ser recusado.
3. Cadastre uma conta nova: ela também fica pendente.
4. No site, entre como admin@teste.com, abra Admin e aprove a conta nova.
5. Entre com a conta aprovada, no site ou no app.

## Funcionalidades principais

Site (web)
- Cadastro e login com JWT
- Lista de livros com busca por título/autor e filtros por status e gênero
- Criar, ver detalhes, editar e remover livros (status, nota de 0 a 5 e resenha)
- Painel do administrador: aprovar ou remover usuários e ver todos os livros

Aplicativo (mobile)
- Cadastro e login, com sessão salva no aparelho
- Lista de livros com busca e filtro por status
- Tela de detalhes com resenha
- Criar, editar e remover livros
- Sair da conta

API
- Rotas de autenticação, livros (CRUD completo) e administração
- Cada usuário só acessa os próprios livros
- Rotas de admin protegidas por perfil

## Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org) instalado. Use três terminais.

1. API(porta 3000)
cd livraria/api
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start

2. Site (porta 5173)
cd livraria/web
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm run dev

Abra http://localhost:5173 no navegador.
Se não quiser rodar a API localmente, use a URL da API em produção (acima) no VITE_API_URL do arquivo .env.

3. Aplicativo
cd livraria/mobile
npm install
cp .env.example .env      # EXPO_PUBLIC_API_URL com a URL pública da API
npx expo start

Abra com o app Expo Go no celular (lendo o QR Code) ou em um emulador Android. No emulador, sem .env, o app usa a API em produção.

## Instalar o APK

1. Abra a página de Releases e baixe o arquivo livraria.apk.
2. Copie para o celular Android e abra o arquivo (pode ser necessário permitir a instalação de fontes desconhecidas).
3. Entre com um dos logins de teste acima.

O app usa a API em produção, então o celular precisa estar com internet.

## Endpoints da API

Rotas protegidas exigem o header Authorization: Bearer <token>.

| Método | Rota                        | Descrição                                              |
|--------|-----------------------------|--------------------------------------------------------|
| POST   | /auth/register              | Cadastro (nome, email, senha)                          |
| POST   | /auth/login                 | Retorna token e usuario                                |
| GET    | /auth/me                    | Dados do usuário logado                                |
| GET    | /livros                     | Lista os livros do usuário (?status=&genero=&busca=)   |
| GET    | /livros/:id                 | Detalhes de um livro                                   |
| POST   | /livros                     | Cria livro                                             |
| PUT    | /livros/:id                 | Edita livro                                            |
| DELETE | /livros/:id                 | Remove livro                                           |
| GET    | /admin/usuarios             | Lista usuários (admin)                                 |
| PATCH  | /admin/usuarios/:id/aprovar | Aprova usuário (admin)                                 |
| DELETE | /admin/usuarios/:id         | Remove usuário (admin)                                 |
| GET    | /admin/livros               | Lista todos os livros (admin)                          |