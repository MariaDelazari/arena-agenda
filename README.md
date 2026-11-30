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

1. Rode este comando para ver a senha:

   ```sh
   docker compose logs backend | grep Senha
   ```

2. Abra <http://localhost:8081> no navegador.
3. Entre com o email `admin@gmail.com` e a senha que apareceu.

## Como ligar e desligar

Sempre dentro da pasta `arena-agenda`:

- Ligar: `docker compose up -d`
- Desligar: `docker compose down`
