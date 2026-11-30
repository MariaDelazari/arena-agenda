# Arena Fácil

Sistema para agendar horários nos ginásios públicos.

Você só precisa ter o [Docker](https://docs.docker.com/get-docker/) instalado.

## Como instalar

Abra o terminal e rode:

```sh
git clone https://github.com/MariaDelazari/arena-agenda.git
cd arena-agenda
docker compose up -d
```

Espere alguns minutos na primeira vez.

## Como entrar

Abra <http://localhost:8081> no navegador e entre com:

- Email: `admin@gmail.com`
- Senha: `leo2026`

## Dados de exemplo

Na primeira vez, o sistema já vem com ginásios, reservas e estes usuários de exemplo (senha `Arena@2026`):

- `carla@exemplo.com`: funcionária da recepção
- `joao@exemplo.com`: funcionário da manutenção
- `ana@exemplo.com`: cliente
- `pedro@exemplo.com`: cliente aguardando aprovação

## Como ligar e desligar

Sempre dentro da pasta `arena-agenda`:

- Ligar: `docker compose up -d`
- Desligar: `docker compose down`
