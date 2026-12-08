# Deploy do backend no Vercel (adaptação serverless)

Este backend foi adaptado para correr como função serverless no Vercel, mas tem
limitações importantes.

## Variáveis de ambiente

```env
NODE_ENV=production
DATABASE_URL=postgresql://...
WEB_ORIGIN=https://seu-frontend.vercel.app
COOKIE_SAME_SITE=none
JWT_ACCESS_SECRET=segredo_longo_aleatorio_1
JWT_REFRESH_SECRET=segredo_longo_aleatorio_2
STORAGE_DIR=/tmp
```

## Base de dados

Usa PostgreSQL externo (Neon/Supabase/Vercel Postgres). Antes do primeiro uso,
garante que o schema existe:

```bash
pnpm exec prisma db push --schema prisma/schema.prisma
```

## Limitações

- Uploads em `/tmp` são temporários e podem desaparecer.
- Cold starts podem tornar a primeira resposta mais lenta.
- Não uses esta opção para armazenamento local persistente.
- Para produção estável, Railway/Render/Fly é mais adequado para este backend.
