# Arena Fácil

Gestão e agendamento de ginásios esportivos públicos.

## Instalar

```sh
git clone https://github.com/MariaDelazari/arena-agenda.git
cd arena-agenda
docker compose -f docker-compose.local.yml up -d --build
```

A primeira vez leva alguns minutos.

## Entrar

Veja a senha do administrador:

```sh
docker compose -f docker-compose.local.yml logs backend | grep Senha
```

Abra <http://localhost:8081> e entre com o email `admin@gmail.com` e essa senha.

## Executar no dia a dia

```sh
docker compose -f docker-compose.local.yml up -d     # ligar
docker compose -f docker-compose.local.yml down      # desligar
```
