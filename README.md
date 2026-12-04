# JIMUR CONECT — Backend

Backend completo da plataforma JIMUR CONECT.

## Estrutura

- `apps/api` — API NestJS
- `prisma` — schema e seed da base de dados
- `infra` — documentação de infraestrutura
- `scripts` — backups e operações auxiliares
- `packages/shared` — tipos/utilitários partilhados

## Desenvolvimento

```bash
pnpm install
pnpm --filter @jimur/api prisma:generate
pnpm --filter @jimur/api dev
```

Configure o `.env` a partir de `.env.example`.
