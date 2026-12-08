# Deploy do backend no Railway

Crie um serviço Railway apontando para este repositório (`back/`) ou defina
`back` como Root Directory. O `Dockerfile` e o `railway.json` já estão
preparados.

## PostgreSQL

Adicione um PostgreSQL ao mesmo projecto Railway e configure:

```text
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

## Variáveis obrigatórias da API

```text
NODE_ENV=production
WEB_ORIGIN=https://<dominio-publico-do-frontend>
JWT_ACCESS_SECRET=<segredo-aleatorio-longo>
JWT_REFRESH_SECRET=<segredo-aleatorio-longo-diferente>
STORAGE_DIR=/app/storage
```

Se o frontend estiver noutro domínio (ex.: Vercel), adiciona:

```text
COOKIE_SAME_SITE=none
```

O Railway fornece `PORT` automaticamente. O container executa `prisma db push`
antes de iniciar a API porque este projecto ainda não possui migrations Prisma
versionadas.

O healthcheck é `/api/v1/health`.

Se a API guardar uploads, crie um Volume Railway montado em `/app/storage`.
Sem Volume, os ficheiros podem desaparecer depois de um restart ou redeploy.
