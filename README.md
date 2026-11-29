# Arena Fácil — gestão e agendamento de ginásios

Aplicação web para gerenciamento e agendamento de ginásios esportivos públicos, desenvolvida conforme o artigo *Arena Fácil* (IFPR — Campus Umuarama). Clientes criam conta pelo site (o acesso é liberado depois da aprovação da equipe), consultam horários livres e gerenciam as próprias reservas. A equipe da prefeitura (funcionários) acessa o que o seu grupo de permissão libera: dashboard, agendamentos de todos, ginásios, funcionamento, pessoas (funcionários, clientes e patrocinadores) e grupos de permissão.

## Tecnologias

| Camada    | Tecnologias                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------- |
| Front-end | React, TypeScript, Vite, React Router, React Hook Form, Tailwind CSS, Lucide, axios              |
| Back-end  | Node.js, TypeScript (executado com tsx), Express, Zod, bcrypt, JWT, cookie-parser, CORS, dotenv |
| Dados     | PostgreSQL com TypeORM (entidades, repositórios e migrações)                                    |
| Ambiente  | Docker e Docker Compose (contêineres separados para banco, API e interface; volume para o banco) |

A organização do código segue o projeto de referência [LookOS](https://github.com/MariaDelazari/lookos-salon).

## Instalação passo a passo

O jeito recomendado de rodar o projeto é com Docker: banco, API e interface sobem juntos com um único comando, sem instalar Node.js nem PostgreSQL na máquina.

### 1. Instale os programas necessários

| Programa | Para quê | Como instalar |
| -------- | -------- | ------------- |
| Git | Baixar o código | Linux (Ubuntu/Debian): `sudo apt install git` · Windows e macOS: <https://git-scm.com/downloads> |
| Docker com Docker Compose | Rodar banco, API e interface | Linux: <https://docs.docker.com/engine/install/> · Windows e macOS: Docker Desktop em <https://www.docker.com/products/docker-desktop/> |

Confira se ficou tudo instalado (os dois comandos devem mostrar uma versão):

```sh
git --version
docker compose version
```

No Linux, para usar o Docker sem `sudo`, rode `sudo usermod -aG docker $USER` e entre de novo na sessão. No Windows e no macOS, deixe o Docker Desktop aberto enquanto usa o sistema.

### 2. Pegue o link do repositório

1. Abra a página do projeto no GitHub: <https://github.com/MariaDelazari/arena-agenda>.
2. Clique no botão verde **Code**.
3. Na aba **HTTPS**, copie o link: `https://github.com/MariaDelazari/arena-agenda.git`.

### 3. Clone o projeto

Abra um terminal (no Windows, o PowerShell ou o Git Bash), vá até a pasta onde quer guardar o projeto e rode:

```sh
git clone https://github.com/MariaDelazari/arena-agenda.git
cd arena-agenda
```

Todos os comandos seguintes são executados dentro da pasta `arena-agenda`.

### 4. Crie o arquivo de configuração

O arquivo `.env` guarda senhas e configurações locais e não vai para o GitHub. Crie-o a partir do modelo:

```sh
cp .env.example .env          # Linux, macOS e Git Bash
copy .env.example .env        # PowerShell ou Prompt do Windows
```

Abra o `.env` em um editor e preencha `JWT_SECRET` com um texto longo e aleatório (32 caracteres ou mais). Para gerar um:

```sh
openssl rand -hex 32
```

Sem o `JWT_SECRET`, o sistema funciona, mas todos precisam entrar de novo sempre que a API reiniciar. As outras variáveis já vêm com valores que funcionam; a tabela [Variáveis de ambiente](#variáveis-de-ambiente) explica cada uma.

### 5. Suba o sistema

```sh
docker compose up -d --build
```

Na primeira vez, o Docker baixa as imagens e instala as dependências, o que leva alguns minutos. Na inicialização, a API cria as tabelas e os dados iniciais. Para acompanhar até ficar pronto:

```sh
docker compose ps
```

O sistema está pronto quando `arena-backend` aparecer como `healthy`.

### 6. Acesse

| Serviço   | Endereço                      |
| --------- | ----------------------------- |
| Interface | <http://localhost:8081>       |
| API       | <http://localhost:3333/api>   |
| Banco     | `localhost:5435` (PostgreSQL) |

Entre com o administrador criado pelo seed:

- **Email:** `admin@gmail.com`
- **Senha:** `123456`

Troque a senha em **Meu perfil** antes de usar dados reais. O administrador pertence ao grupo **Administrador**, que tem todas as permissões. Pelo menu **Pessoas** você cadastra funcionários (com o grupo de permissão de cada um), clientes e patrocinadores.

O seed de demonstração (`SEED_DEMO=true`) também cria três ginásios em Perobal/PR, com funcionamento, reservas, um bloqueio e um feriado. Ele roda uma única vez por banco.

## Uso no dia a dia

| Tarefa | Comando |
| ------ | ------- |
| Ligar o sistema | `docker compose up -d` |
| Desligar o sistema (os dados são mantidos) | `docker compose down` |
| Ver se está tudo rodando | `docker compose ps` |
| Ver os logs da API (inclui o link de redefinição de senha, se não houver SMTP) | `docker compose logs -f backend` |
| Reiniciar só a API | `docker compose restart backend` |

Depois de ligar o computador, basta abrir o Docker (no Windows e no macOS) e rodar `docker compose up -d` dentro da pasta do projeto.

### Atualizar para a versão mais recente

```sh
git pull
docker compose up -d --build
```

As migrações novas são aplicadas automaticamente quando a API sobe, sem perder os dados.

### Backup e restauração do banco

```sh
docker compose exec -T postgres pg_dump -U arena arena > backup.sql      # gera o backup
docker compose exec -T postgres psql -U arena arena < backup.sql         # restaura em um banco vazio
```

Troque `arena` pelos valores de `POSTGRES_USER` e `POSTGRES_DB` se você os alterou no `.env`.

### Recomeçar do zero

```sh
docker compose down -v
docker compose up -d --build
```

O `-v` apaga o volume `postgres_data` com **todos os dados**. Na subida seguinte, o banco é recriado com o administrador e os dados de demonstração.

### Problemas comuns

| Sintoma | Solução |
| ------- | ------- |
| `port is already allocated` ao subir | Outra aplicação usa a porta. Troque `FRONTEND_PORT`, `BACKEND_PORT` ou `POSTGRES_PORT_HOST` no `.env` e suba de novo. |
| `permission denied` ao rodar `docker` no Linux | Rode `sudo usermod -aG docker $USER` e entre de novo na sessão. |
| O login não funciona ao acessar pelo IP da máquina (ex.: `http://192.168.0.10:8081`) | Os cookies exigem HTTPS fora do `localhost`. Defina `COOKIE_SECURE=false` no `.env` e rode `docker compose up -d`. |
| Todos são desconectados a cada reinício | Preencha `JWT_SECRET` no `.env`. |
| A tela abre, mas mostra erro ao entrar logo depois de subir | A API ainda está iniciando. Espere `arena-backend` ficar `healthy` em `docker compose ps`. |

O banco e a API ficam acessíveis apenas na própria máquina (`127.0.0.1`); a interface acessa a API pela rede interna do Docker.

## Variáveis de ambiente

| Variável                                          | Padrão                  | Uso                                                        |
| ------------------------------------------------- | ----------------------- | ---------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `arena`                 | Credenciais do banco                                       |
| `POSTGRES_PORT_HOST`, `BACKEND_PORT`, `FRONTEND_PORT` | `5435`, `3333`, `8081` | Portas publicadas na máquina                               |
| `JWT_SECRET`                                      | vazio                   | Assinatura dos tokens (mínimo de 32 caracteres). Vazio: a API gera um segredo temporário e as sessões caem a cada reinício |
| `CORS`                                            | `http://localhost:8081` | Origens autorizadas a chamar a API diretamente             |
| `COOKIE_SECURE`                                   | `true`                  | Cookies só por HTTPS (ou `localhost`)                      |
| `APP_URL`                                         | `http://localhost:8081` | Endereço do site, usado no link de redefinição de senha    |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | vazio | Envio de email. Sem `SMTP_HOST`, o link de redefinição é escrito no log da API |
| `SEED_DEMO`                                       | `true`                  | Cria os dados de demonstração                              |

Os navegadores aceitam cookies `Secure` em `http://localhost`. Para acessar pelo IP da máquina sem HTTPS (ex.: `http://192.168.0.10:8081`), defina `COOKIE_SECURE=false`.

## Desenvolvimento sem Docker

Requisitos: Node.js 22+ e um PostgreSQL acessível (pode ser só o contêiner: `docker compose up -d postgres`).

```sh
cd backend
cp .env.example .env
npm install
npm run seed      # aplica as migrações e cria os dados iniciais
npm run dev       # http://localhost:3333/api

cd ../frontend
npm install
npm run dev       # http://localhost:5173 (encaminha /api para a porta 3333)
```

| Pasta      | Script                         | Descrição                                       |
| ---------- | ------------------------------ | ----------------------------------------------- |
| `backend`  | `npm run dev` / `npm start`    | API com recarga automática / execução           |
| `backend`  | `npm run typecheck`            | Verificação de tipos                            |
| `backend`  | `npm test`                     | Testes das regras de agendamento (node:test)    |
| `backend`  | `npm run seed`                 | Migrações e seeds                               |
| `backend`  | `npm run migration:generate -- src/shared/infra/typeorm/migrations/Nome` | Gera migração a partir das entidades |
| `backend`  | `npm run migration:run` / `migration:revert` | Aplica / desfaz migrações          |
| `frontend` | `npm run dev` / `npm run build` | Servidor de desenvolvimento / build de produção |
| `frontend` | `npm run typecheck`            | Verificação de tipos                            |

## Arquitetura

O front-end apresenta as telas e consome a API HTTP; o back-end aplica as regras de negócio e persiste os dados no PostgreSQL.

### Back-end (`backend/src`)

```text
config/                  envConfig (dotenv + Zod) e jwtConfig
shared/
  errors/                AppError
  utils/                 datas e horários
  infra/database/        conexão TypeORM (migrações na inicialização)
  infra/http/            rotas, middlewares (autenticação, permissões, erros)
  infra/typeorm/         EntityDefault, migrações e seeds
modules/<módulo>/
  application/dto        dados de entrada dos casos de uso
  application/services   um serviço por caso de uso
  domain/enums|models    modelos e enumerações
  domain/repositories    interfaces dos repositórios
  domain/utils           regras puras
  infra/factories        montagem dos serviços e repositórios
  infra/http             controllers, rotas e viewModels
  infra/schemas          validação Zod das requisições
  infra/typeorm          entidades e repositórios TypeORM
```

Módulos: `auth` (login, refresh, logout e sessões), `users` (login, perfil e senha), `people` (cadastro base de pessoas), `employees`, `clients` e `sponsors` (papéis da pessoa), `permission_groups` (grupos e permissões), `gyms` (ginásios, funcionamento e exceções), `reservations` (reservas, bloqueios e disponibilidade), `dashboard` (visão geral) e `audit` (registro das operações).

### Front-end (`frontend/src`)

```text
routes/            rotas pública, privada e por permissão (RequirePermission)
contexts/          AuthProvider (sessão) e MessageProvider (mensagens)
services/          cliente axios e um service por recurso da API
layout/            menu lateral, conteúdo e rodapé
components/        buttons, inputs e componentes de interface
pages/<Página>/
  index/           listagem e hook da página (useX)
  create/, edit/   rotas de cadastro e edição
  @components/     componentes da página; forms/ (XFormPage + useXForm)
  shared/          interfaces e constantes da página
types/, utils/     tipos compartilhados e formatação
```

### Banco de dados

Tabelas: `people`, `employees`, `clients`, `sponsors`, `permission_groups`, `users`, `sessions`, `gyms`, `weekly_hours`, `date_exceptions`, `reservations`, `occupied_slots` e `audit_events` (além de `migrations`, do TypeORM). Reservas e bloqueios ficam em `reservations`, identificados pelo campo `kind` (`BOOKING` ou `BLOCK`). Cada bloco de 30 minutos ocupado é gravado em `occupied_slots`, cuja chave primária (ginásio, data, minuto) impede duas ocupações do mesmo horário, inclusive em requisições simultâneas.

## Regras de agendamento

- Horários em intervalos de 30 minutos. Intervalos são `[início, término)`: 18:00–19:00 não conflita com 19:00–20:00.
- A reserva precisa caber em um período de funcionamento do dia. Uma exceção de data substitui a semana padrão (fechamento ou horário especial).
- Antecedência mínima padrão de **um dia** (configurável por ginásio), além de antecedência máxima e prazo de cancelamento.
- Clientes cancelam e remarcam as próprias reservas, respeitando o prazo de cancelamento do ginásio; funcionários com permissão gerenciam todas, configuram o funcionamento e criam bloqueios.
- Com a permissão própria, é possível reservar fora do horário de funcionamento (a reserva fica marcada como exceção).
- Alterações no ginásio que invalidariam reservas futuras são recusadas. Ginásios com histórico são inativados, não excluídos.
- Datas e horários seguem o fuso `America/Sao_Paulo` (variável `TZ`).

## Segurança

- Senhas com hash bcrypt e regras de senha forte para novas senhas (mínimo de 8 caracteres, maiúscula, minúscula e caractere especial). A senha inicial do administrador do seed (`123456`) não segue essa regra e deve ser trocada.
- Após 20 senhas incorretas para o mesmo email, o login fica bloqueado por 5 minutos.
- Cadastros feitos pelo site ficam pendentes até um funcionário com a permissão `clientes.aprovar` aprovar. O login só informa a pendência quando a senha está correta.
- Esqueci minha senha: link de uso único, válido por 30 minutos e guardado no banco apenas como hash; a resposta é a mesma para emails cadastrados ou não. Trocar ou redefinir a senha encerra as sessões e invalida os tokens de acesso já emitidos.
- Token de acesso JWT e refresh token JWT, ambos válidos por 7 dias,, em cookies `HttpOnly`, `Secure` e `SameSite=Strict`. O refresh token é rotacionado a cada uso e armazenado no banco somente como hash; logout e troca de senha encerram as sessões.
- Autorização verificada no servidor: cada rota exige a permissão correspondente do grupo do funcionário, e clientes acessam só as próprias reservas. O sistema não permite ficar sem um funcionário ativo que gerencie grupos de permissão.
- CPF e CNPJ validados pelo dígito verificador.
- Validação das requisições com Zod; consultas pelo TypeORM, sem SQL concatenado.
- Respostas da API com `Cache-Control: no-store`, para que dados pessoais não fiquem no cache do navegador.
- O nginx envia Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy e Permissions-Policy.
- No Docker, o banco e a API ficam acessíveis apenas na própria máquina; o acesso externo é feito pelo frontend.
- Registro das operações em `audit_events`, sem senhas ou tokens.

## API

As listagens de reservas, bloqueios, funcionários, clientes e patrocinadores são paginadas: aceitam `page` e `limit` (até 100) e respondem `{ data, meta: { page, limit, total } }`. A rota `/bookings/week?gymId=&start=` devolve o funcionamento e as ocupações de 7 dias, usada na agenda semanal.

Prefixo `/api`. Exceto `health` e as rotas públicas de `auth`, todas exigem autenticação.

| Rota                                           | Métodos                       | Acesso        |
| ---------------------------------------------- | ----------------------------- | ------------- |
| `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` | POST | Público |
| `/auth/me`                                     | GET                           | Autenticado   |
| `/users/me`, `/users/me/password`              | PATCH                         | Autenticado   |
| `/employees`, `/employees/:id`                 | GET, POST, PUT                | `funcionarios.*` |
| `/clients`, `/clients/:id`, `/clients/:id/approve`, `/clients/:id/reject` | GET, POST, PUT, PATCH | `clientes.*` |
| `/people`                                      | GET                           | `pessoas.visualizar` |
| `/sponsors`, `/sponsors/:id`                   | GET, POST, PUT, DELETE        | `patrocinadores.*` |
| `/permission-groups`, `/permission-groups/permissions`, `/permission-groups/:id` | GET, POST, PUT, DELETE | `grupos_permissao.*` |
| `/gyms`, `/gyms/:id`, `/gyms/:id/schedule`     | GET                           | Autenticado   |
| `/gyms`, `/gyms/:id`                           | POST, PATCH, DELETE           | `ginasios.criar`, `ginasios.editar`, `ginasios.excluir` |
| `/gyms/:id/hours`, `/gyms/:id/exceptions[/:exceptionId]` | PUT, DELETE         | `funcionamento.configurar` |
| `/bookings/availability`, `/bookings/availability/days`, `/bookings/week`, `/bookings/day`, `/bookings/calendar` | GET | Autenticado |
| `/bookings`, `/bookings/:id`                   | GET, POST, PUT                | Autenticado (próprias; `agendamentos.gerenciar` vê todas) |
| `/bookings/:id/cancel`, `/bookings/:id/history` | PATCH, GET                   | Autenticado   |
| `/blocks` (mesmas rotas de `/bookings`)        | GET, POST, PUT, PATCH         | `funcionamento.configurar` |
| `/dashboard`                                   | GET                           | `dashboard.visualizar` |

## Limitações

- Recorrência de reservas, pagamentos e listas de espera não fazem parte desta versão.
