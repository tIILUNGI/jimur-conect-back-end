# JIMUR CONECT — Backend

Backend completo da plataforma JIMUR CONECT: API REST, autenticação, RBAC, auditoria, regras de negócio, Prisma, seed, base de dados e infraestrutura local.

Repositório: `https://github.com/tIILUNGI/jimur-conect-back-end.git`

## Responsabilidade deste repositório

O `back` é a fonte oficial de dados e regras da plataforma. Inclui:

- API NestJS versionada em `/api/v1`;
- autenticação com access/refresh tokens em cookies;
- gestão de utilizadores, papéis e permissões;
- membros e histórico cadastral;
- organização, liderança, classes e Comissões de Trabalho;
- actividades, programas, execução, revisão e tarefas;
- reuniões, actas, presenças e correspondência;
- pedidos de recursos sem autorização automática de pagamento;
- arquivo documental, uploads e relatórios;
- M.E.O., estatísticas, notificações e auditoria;
- módulos financeiros e patrimoniais com permissões próprias;
- schema Prisma, seed institucional e scripts de backup.

O frontend nunca substitui as verificações deste repositório. Todas as operações sensíveis devem ser autenticadas, autorizadas, validadas e auditadas na API.

## Tecnologias

- Node.js + TypeScript
- NestJS 10
- Prisma 6
- PostgreSQL 16
- Passport JWT
- Argon2id
- class-validator/class-transformer
- Swagger
- Helmet, CORS, throttling e verificação de origem
- pnpm workspaces

## Estrutura

```text
back/
├── apps/api/
│   ├── src/
│   │   ├── activities/           # Programas, actividades e execução
│   │   ├── assets/               # Património
│   │   ├── audit/                # Auditoria
│   │   ├── auth/                 # Sessão, JWT e recuperação
│   │   ├── common/               # Prisma, guards e decorators
│   │   ├── dashboard/            # Resumos
│   │   ├── finance/              # Tesouraria e orçamentos
│   │   ├── members/              # Membros e importação
│   │   ├── notifications/        # Notificações
│   │   ├── organization/         # Comissões, tarefas, operações e liderança
│   │   ├── quotas/               # Quotas de membros
│   │   ├── reports/              # Relatórios
│   │   ├── secretariat/           # Secretariado Executivo
│   │   ├── statistics/            # M.E.O. e indicadores
│   │   ├── uploads/               # Armazenamento privado
│   │   └── users/                 # Utilizadores
│   ├── nest-cli.json
│   └── package.json
├── prisma/
│   ├── schema.prisma              # Modelo e relações da base
│   └── seed.ts                    # Papéis, permissões e dados institucionais
├── packages/shared/               # Tipos partilhados
├── infra/                         # Notas de infraestrutura
├── scripts/                       # Backup e manutenção
├── docker-compose.yml             # PostgreSQL local
├── .env.example                   # Configuração de referência
├── package.json                   # Comandos do workspace
└── pnpm-workspace.yaml
```

## Requisitos

- Node.js 20 ou superior
- pnpm 10 ou superior
- Docker Desktop, para PostgreSQL local

## Configuração

```bash
copy .env.example .env
```

No Linux/macOS:

```bash
cp .env.example .env
```

Variáveis essenciais:

- `DATABASE_URL` — ligação PostgreSQL;
- `API_PORT` — porta da API, normalmente `3000`;
- `WEB_ORIGIN` — origem autorizada do frontend;
- `JWT_ACCESS_SECRET` e `JWT_REFRESH_SECRET` — segredos longos e aleatórios;
- `STORAGE_DIR` — armazenamento privado de uploads;
- `ADMIN_BOOTSTRAP_*` — credenciais iniciais, apenas em ambiente controlado.

Nunca publique `.env`, credenciais reais, tokens ou dados de membros.

## Desenvolvimento local

```bash
pnpm install
pnpm db:up
pnpm prisma:generate
pnpm prisma:push
pnpm prisma:seed
pnpm --filter @jimur/api dev
```

API: `http://localhost:3000/api/v1`  
Health check: `http://localhost:3000/api/v1/health`  
Swagger: disponível no endereço configurado pela API.

## Scripts

```bash
pnpm dev              # Executa os workspaces em desenvolvimento
pnpm build            # Compila os pacotes
pnpm typecheck        # Verifica TypeScript
pnpm lint             # Executa ESLint
pnpm test             # Testes
pnpm db:up            # Inicia PostgreSQL
pnpm db:down          # Para PostgreSQL
pnpm prisma:generate  # Regenera o Prisma Client
pnpm prisma:push     # Sincroniza o schema no ambiente local
pnpm prisma:migrate  # Cria/aplica migração Prisma
pnpm prisma:seed     # Executa dados iniciais
```

## Segurança e permissões

O backend aplica RBAC por permissões, não por elementos visuais do frontend. Director e Secretário Executivo são Administradores Gerais. A conta de uma Comissão de Trabalho fica limitada aos membros da comissão e às operações atribuídas.

Regras importantes:

- Comissão não cria utilizadores nem altera cargos institucionais.
- Comissão pode criar actividades adicionais, mas não autoriza pagamentos.
- Pedidos de recursos seguem supervisão financeira configurada.
- Treasury/Finance não deve ser exposto a perfis sem `finance.view` ou `finance.manage`.
- Alterações sensíveis geram registos de auditoria.
- Dados privados são servidos mediante autenticação e escopo de comissão.

## Base de dados e backups

O modelo completo está em `prisma/schema.prisma`. Antes de alterar o schema:

1. actualizar o modelo;
2. executar `pnpm prisma:generate`;
3. usar `pnpm prisma:migrate` em ambientes com migrações;
4. validar `pnpm typecheck`;
5. testar o fluxo afectado.

O script `scripts/backup-db.ps1` serve como ponto de partida para backups PostgreSQL. Em produção, configure retenção, encriptação, cópia externa e testes periódicos de restauro.

## Integração com o frontend

O frontend `jimur-conect` consome `/api/v1` através do proxy Vite em desenvolvimento. Em produção, publique a API e o frontend separadamente e configure:

- CORS/origem do frontend em `WEB_ORIGIN`;
- cookies `Secure` e `SameSite` adequados;
- HTTPS;
- base de dados PostgreSQL persistente;
- armazenamento de uploads fora do filesystem efémero.

## Contribuição

Organize cada alteração dentro do módulo de domínio correspondente. DTOs devem validar entradas, serviços devem verificar escopo/permissão e operações de escrita devem ser auditadas. Antes do push:

```bash
pnpm typecheck
pnpm build
pnpm test
```
