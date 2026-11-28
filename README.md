# Arena Fácil — gestão e agendamento de ginásios

Aplicação web para gerenciamento e agendamento de ginásios esportivos públicos, desenvolvida conforme o artigo *Arena Fácil* (IFPR — Campus Umuarama). Usuários criam conta, consultam horários livres e gerenciam as próprias reservas; administradores gerenciam ginásios, funcionamento, bloqueios, reservas e usuários, e podem cadastrar outros administradores.

## Tecnologias

| Camada    | Tecnologias                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------- |
| Front-end | React, TypeScript, Vite, React Router, React Hook Form, Tailwind CSS, Lucide, axios              |
| Back-end  | Node.js, TypeScript (executado com tsx), Express, Zod, bcrypt, JWT, cookie-parser, CORS, dotenv |
| Dados     | PostgreSQL com TypeORM (entidades, repositórios e migrações)                                    |
| Ambiente  | Docker e Docker Compose (contêineres separados para banco, API e interface; volume para o banco) |

A organização do código segue o projeto de referência [LookOS](https://github.com/MariaDelazari/lookos-salon).

## Como rodar com Docker

Requisitos: Docker com Docker Compose.

```sh
cp .env.example .env    # ajuste senhas e defina JWT_SECRET (ex.: openssl rand -hex 32)
docker compose up -d --build
```

| Serviço   | Endereço                        |
| --------- | ------------------------------- |
| Interface | <http://localhost:8081>         |
| API       | <http://localhost:3333/api>     |
| Banco     | `localhost:5435` (PostgreSQL)   |

O banco e a API ficam acessíveis apenas na própria máquina (`127.0.0.1`); a interface acessa a API pela rede interna do Docker.

Na inicialização, a API aplica as migrações pendentes e executa os seeds. Os dados ficam no volume `postgres_data` e são mantidos quando os contêineres são recriados. Para recomeçar do zero: `docker compose down -v`.

### Acesso inicial

O seed cria apenas a conta de administrador: email `admin@example.com` e senha `123456`. Troque a senha em **Meu perfil** antes de usar dados reais.

O seed de demonstração (`SEED_DEMO=true`) cria três ginásios em Perobal/PR com funcionamento, reservas, um bloqueio e um feriado. Ele roda uma única vez por banco.

### Variáveis de ambiente

| Variável                                          | Padrão                  | Uso                                                        |
| ------------------------------------------------- | ----------------------- | ---------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `arena`                 | Credenciais do banco                                       |
| `POSTGRES_PORT_HOST`, `BACKEND_PORT`, `FRONTEND_PORT` | `5435`, `3333`, `8081` | Portas publicadas na máquina                               |
| `JWT_SECRET`                                      | vazio                   | Assinatura dos tokens (mínimo de 32 caracteres). Vazio: a API gera um segredo temporário e as sessões caem a cada reinício |
| `CORS`                                            | `http://localhost:8081` | Origens autorizadas a chamar a API diretamente             |
| `COOKIE_SECURE`                                   | `true`                  | Cookies só por HTTPS (ou `localhost`)                      |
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
  infra/http/            rotas, middlewares (autenticação, administrador, erros)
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

Módulos: `auth` (login, refresh, logout e sessões), `users` (cadastro, perfil, senha e acesso), `gyms` (ginásios, funcionamento e exceções), `reservations` (reservas, bloqueios e disponibilidade), `dashboard` (visão geral) e `audit` (registro das operações).

### Front-end (`frontend/src`)

```text
routes/            rotas pública, privada e de administrador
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

Tabelas: `users`, `sessions`, `gyms`, `weekly_hours`, `date_exceptions`, `reservations`, `occupied_slots` e `audit_events` (além de `migrations`, do TypeORM). Reservas e bloqueios ficam em `reservations`, identificados pelo campo `kind` (`BOOKING` ou `BLOCK`). Cada bloco de 30 minutos ocupado é gravado em `occupied_slots`, cuja chave primária (ginásio, data, minuto) impede duas ocupações do mesmo horário, inclusive em requisições simultâneas.

## Regras de agendamento

- Horários em intervalos de 30 minutos. Intervalos são `[início, término)`: 18:00–19:00 não conflita com 19:00–20:00.
- A reserva precisa caber em um período de funcionamento do dia. Uma exceção de data substitui a semana padrão (fechamento ou horário especial).
- Antecedência mínima padrão de **um dia** (configurável por ginásio), além de antecedência máxima e prazo de cancelamento.
- Usuários cancelam e remarcam as próprias reservas, respeitando o prazo de cancelamento do ginásio; administradores gerenciam todas e criam bloqueios.
- Alterações no ginásio que invalidariam reservas futuras são recusadas. Ginásios com histórico são inativados, não excluídos.
- Datas e horários seguem o fuso `America/Sao_Paulo` (variável `TZ`).

## Segurança

- Senhas com hash bcrypt e regras de senha forte para novas senhas (mínimo de 8 caracteres, maiúscula, minúscula e caractere especial). A senha inicial do administrador (`123456`) não segue essa regra e deve ser trocada.
- Após 20 senhas incorretas para o mesmo email, o login fica bloqueado por 5 minutos.
- Token de acesso JWT (15 minutos) e refresh token JWT (7 dias), em cookies `HttpOnly`, `Secure` e `SameSite=Strict`. O refresh token é rotacionado a cada uso e armazenado no banco somente como hash; logout e troca de senha encerram as sessões.
- Autorização verificada no servidor: rotas autenticadas, rotas de administrador e acesso às próprias reservas.
- Validação das requisições com Zod; consultas pelo TypeORM, sem SQL concatenado.
- Respostas da API com `Cache-Control: no-store`, para que dados pessoais não fiquem no cache do navegador.
- O nginx envia Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy e Permissions-Policy.
- No Docker, o banco e a API ficam acessíveis apenas na própria máquina; o acesso externo é feito pelo frontend.
- Registro das operações em `audit_events`, sem senhas ou tokens.

## API

As listagens de reservas, bloqueios e usuários são paginadas: aceitam `page` e `limit` (até 100) e respondem `{ data, meta: { page, limit, total } }`. A rota `/bookings/week?gymId=&start=` devolve o funcionamento e as ocupações de 7 dias, usada na agenda semanal.

Prefixo `/api`. Exceto `health` e as rotas públicas de `auth`, todas exigem autenticação.

| Rota                                           | Métodos                       | Acesso        |
| ---------------------------------------------- | ----------------------------- | ------------- |
| `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` | POST         | Público       |
| `/auth/me`                                     | GET                           | Autenticado   |
| `/users/me`, `/users/me/password`              | PATCH                         | Autenticado   |
| `/users`, `/users/:id`, `/users/:id/access`    | GET e POST, GET, PATCH        | Administrador |
| `/gyms`, `/gyms/:id`, `/gyms/:id/schedule`     | GET                           | Autenticado   |
| `/gyms`, `/gyms/:id`                           | POST, PATCH, DELETE           | Administrador |
| `/gyms/:id/hours`, `/gyms/:id/exceptions[/:exceptionId]` | PUT, DELETE         | Administrador |
| `/bookings/availability`, `/bookings/week`     | GET                           | Autenticado   |
| `/bookings`, `/bookings/:id`                   | GET, POST, PUT                | Autenticado (próprias; administrador vê todas) |
| `/bookings/:id/cancel`, `/bookings/:id/history` | PATCH, GET                   | Autenticado   |
| `/blocks` (mesmas rotas de `/bookings`)        | GET, POST, PUT, PATCH         | Administrador |
| `/dashboard`                                   | GET                           | Administrador |

## Limitações

- Recuperação de senha por email não está implementada (exige um provedor de email).
- Recorrência de reservas, pagamentos e listas de espera não fazem parte desta versão.
