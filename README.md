# Arena Fácil — gestão e agendamento de ginásios

Aplicação React/TypeScript com API no mesmo domínio, autenticação própria por email e senha, permissões por perfil e banco SQL persistente (Cloudflare D1/SQLite).

## Como rodar

Requisitos: Node.js 22.13 ou superior e pnpm 11 (`npm install -g pnpm@11.25.0`, ou use `npx pnpm@11.25.0` no lugar de `pnpm`).

```sh
pnpm install
pnpm dev
```

Abra <http://localhost:5173> e entre com uma das contas criadas pelos seeds (pasta `seeds/`):

| Perfil        | Email               | Senha    |
| ------------- | ------------------- | -------- |
| Administrador | `admin@example.com` | `123456` |
| Usuário       | `joao@example.com`  | `123456` |
| Usuário       | `maria@example.com` | `123456` |

O banco local fica em `.wrangler/state`. Na primeira requisição, o servidor cria as tabelas (migrações em `drizzle/`) e roda os seeds. Não é preciso rodar nenhum comando de banco. Para recomeçar do zero, apague `.wrangler/state`.

Os seeds criam:

- `seeds/admin.ts`: o administrador, sempre garantido.
- `seeds/demo.ts`: conteúdo de exemplo, criado **uma única vez** por banco: três ginásios com funcionamento, dois usuários, cinco reservas nos próximos dias, um bloqueio de manutenção e um feriado. Se você apagar esse conteúdo, ele não volta.

**Troque as senhas em "Meu perfil"** antes de usar o sistema com dados reais. Novas contas criadas na tela "Criar conta" são usuários comuns; um administrador pode promovê-las em **Usuários**.

### Produção local

```sh
pnpm build
pnpm start   # http://127.0.0.1:8787
```

### Primeiros passos

1. Em **Ginásios**, cadastre uma área esportiva e sua política de reserva.
2. Em **Funcionamento**, defina os dias e períodos disponíveis.
3. Cadastre exceções ou bloqueios quando necessário.
4. Em **Agenda**, escolha data, duração e início, informe a atividade e confirme.
5. Em **Agendamentos**, consulte, remarque, cancele e veja o histórico.

## Funcionalidades

- Cadastro, login, logout, perfil e alteração de senha. Hash bcrypt (custo 12), sessão em cookie HttpOnly e tokens armazenados somente como hash. Limite de tentativas de login.
- Perfis administrador/usuário, com validação de acesso e propriedade no backend.
- CRUD de ginásios, pesquisa, modalidades, recursos, capacidade opcional, ativação/inativação e exclusão somente sem histórico.
- Funcionamento semanal com múltiplos períodos; exceções de datas/feriados; bloqueios administrativos.
- Reserva com consulta real de disponibilidade, resumo e confirmação; listagem, filtros, edição, cancelamento e histórico.
- Painel administrativo com indicadores e gestão de usuários/permissões.

Cada ginásio representa uma área reservável de uso exclusivo. Para um complexo com duas quadras independentes, cadastre cada quadra como um ginásio.

## Organização

```text
app/                 página, layout, estilos e rota da API (app/api/[...path])
components/          telas e componentes da interface
domain/               regras puras de datas, intervalos e agendamento
lib/                  tipos, cliente HTTP e hooks do frontend
server/               API, autenticação e serviços
db/                   esquema Drizzle, inicialização do D1 e executor de migrações
seeds/                administrador e conteúdo de exemplo
drizzle/              migrações SQL versionadas
worker/               entrada do Cloudflare Worker
docs/                 arquitetura e decisões
```

Tecnologias: React 19, TypeScript estrito, Vinext/Vite, Cloudflare Workers, D1/SQLite, Drizzle, Zod e bcryptjs. Detalhes em [ARQUITETURA.md](docs/ARQUITETURA.md).

## Banco e migrações

As tabelas são `users`, `sessions`, `auth_attempts`, `gyms`, `weekly_hours`, `date_exceptions`, `entries`, `entry_timezones`, `occupied_slots`, `audit_events`, `operation_guards`, `app_migrations` (migrações aplicadas) e `app_seeds` (seeds aplicados). `workspace_settings` é legada e não é mais usada.

Após alterar `db/schema.ts`, gere uma nova migração e revise o SQL:

```sh
pnpm db:generate
```

Migrações aplicadas são imutáveis; acrescente novas para mudanças futuras. Cada arquivo em `drizzle/` é aplicado uma única vez, em ordem alfabética, na inicialização do servidor.

## Regras críticas

Início e término devem estar alinhados em meia hora: `08:00` e `08:30` são válidos; `08:15` e `08:45` são rejeitados também pela API. Durações são múltiplos de 30, de 30 a 480 minutos, e o intervalo precisa caber em um único período de funcionamento.

Intervalos são **[início, término)**: 18:00–19:00 permite outra reserva às 19:00. Datas e minutos são locais do ginásio (fuso IANA obrigatório); horários ambíguos ou inexistentes em mudanças de horário de verão são rejeitados. O término `24:00` representa a meia-noite seguinte.

Cada bloco de 30 minutos tem chave única por ginásio/data/minuto em `occupied_slots`, gravada no mesmo `D1.batch()` que cria, edita ou cancela a reserva. Se duas requisições disputarem o mesmo bloco, só uma conclui. Edições exigem a versão atual; chaves de idempotência evitam duplicação no reenvio.

## API

Escritas exigem o cabeçalho `X-Arena-Request: 1`, mesma origem e sessão autenticada (exceto cadastro e login). Entradas são validadas com Zod e as consultas usam SQL parametrizado.

| Recurso                                                       | Operações                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `/api/auth/me`, `/register`, `/login`, `/logout`, `/password` | Sessão, cadastro, entrada, saída, mudança de senha                           |
| `/api/profile`                                                | PATCH de dados pessoais                                                      |
| `/api/gyms` e `/api/gyms/:id`                                 | GET, POST, PATCH, DELETE seguro                                              |
| `/api/gyms/:id/hours`                                         | GET e PUT do funcionamento                                                   |
| `/api/gyms/:id/exceptions`                                    | PUT por data; DELETE com ID da exceção                                       |
| `/api/gyms/:id/availability`                                  | GET com `date`, `duration` e `excludeId` opcional                            |
| `/api/bookings` e `/api/bookings/:id`                         | GET, POST, PATCH; cancelamento em `/:id/cancel`; histórico em `/:id/history` |
| `/api/blocks`                                                 | Mesmas operações, exclusivas do administrador                                |
| `/api/users` e `/api/users/:id`                               | GET e PATCH de perfil/permissão/situação (administrador)                     |
| `/api/overview`                                               | Indicadores administrativos                                                  |

## Verificações

```sh
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
```

## Limitações

- Recuperação de senha por email exige um provedor de email; não está implementada.
- Recorrência, pagamentos, reservas coletivas e listas de espera não fazem parte desta versão.
- As listagens têm limite de 500 registros por consulta.
