# Ako spustiť VPWA Chat

Potrebné: Node.js 24 alebo novší a PostgreSQL (používali sme verziu 18) alebo Docker.

## 1. Databáza

S Dockerom, v koreni repozitára:

```bash
docker compose up -d
```

Bez Dockeru vytvorte v PostgreSQL používateľa a databázu (rovnaké údaje sú v `backend/.env.example`):

```sql
CREATE USER vpwa WITH PASSWORD 'vpwa';
CREATE DATABASE vpwa OWNER vpwa;
```

## 2. Server (AdonisJS, port 3333)

```bash
cd backend
npm install
cp .env.example .env        # vo Windows cmd: copy .env.example .env
node ace generate:key
node ace migration:run
node ace db:seed
npm run dev
```

## 3. Klient (Quasar PWA, port 9200), v druhom termináli

```bash
cd quasar
npm install
npx quasar dev -m pwa
```

Prehliadač sa otvorí na http://localhost:9200. Klient volá server na http://localhost:3333, preto musí server bežať na tomto porte.

## Prihlásenie

Ukážkové účty zo seedera: `<prezývka>@vpwa.test` s heslom `password123`, napríklad `bondra2002@vpwa.test` a `zigo@vpwa.test`. Druhého používateľa otvorte v anonymnom okne alebo v inom prehliadači.

Čisté ukážkové dáta: v priečinku `backend` spustite `node ace migration:fresh --seed`.
