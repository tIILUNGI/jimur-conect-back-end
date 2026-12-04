# JIMUR CONECT — Estado de Implementação

## Estado actual
- **Fases 1-6 (núcleo MVP)**: implementadas em base funcional (API + Web + DB).
- **Fase 7**: parcialmente pendente (testes e2e completos, hardening final, backups/restauro, CI/CD, deploy).

## Implementado
- **Fase 1**: Monorepo, Docker/Postgres, Prisma, Auth (Argon2id, cookies, refresh, recuperação token uso único), RBAC backend, gestão de utilizadores (Director/Secretário Executivo), auditoria, Swagger.
- **Fase 2**: Organização (comissões, classes, cargos/mandatos), Membros (CRUD, pesquisa, histórico base), perfis/roles seed. **Espaço de trabalho por comissão**: `/comissoes/:id` com resumo, membros da comissão, actividades e relatórios; gestão de membros da comissão (add/remove) com auditoria.
- **Fase 3**: Secretariado (reuniões, presenças, actas, correspondência, arquivo documental).
- **Fase 4**: Actividades - PENDENTE por defeito; REALIZADA exige data efectiva, resumo, cumprimento 0-100; NÃO REALIZADA exige justificação; histórico de estados; revisão separada; relatório por comissão.
- **Fase 5**: Tesouraria (transacções, resumo Kz/AOA, orçamentos/rubricas base) e Património (bens, movimentações).
- **Fase 6**: Estatística/Relatórios - estrutura e indicadores reais básicos; **M.E.O. oficial marcado PENDENTE_VALIDATION** (Manual DDJL 2022 não implementado por regra).
- **UI**: Layout institucional responsivo, sidebar/drawer mobile, login redesenhado, páginas reais para todos os módulos.

## Gaps / próximo endurecimento
- Upload real de ficheiros (comprovativos/evidências) com armazenamento privado e validação.
- Exportações PDF/Excel/CSV completas dos relatórios.
- Fluxo UI obrigatório de alteração de palavra-passe no primeiro acesso.
- Rate limiting login, CSRF/hardening produção, políticas de sessão/cookies por ambiente.
- Scoping fino por comissão/perfil em todos endpoints (alguns já por permissão, falta regra de propriedade por comissão).
- Testes integração/e2e (Playwright) e cobertura maior.
- Notificações automáticas por eventos.
- Backups/restauro documentado e testado, CI/CD, deploy.
- M.E.O. oficial: aguarda Manual DDJL 2022 (não inventar).

## Decisões institucionais pendentes (secção 17)
M.E.O., categorias/estados oficiais de membro, validação institucional de actividades, autorização de despesas, modelos/fluxo final de relatórios, privacidade/conservação, infraestrutura cloud/região/backups/custos, regras para novos Admins Gerais/mandatos.

## Execução
```bash
pnpm install
cp .env.example .env  # ajustar
pnpm db:up
pnpm prisma:push
pnpm prisma:seed
pnpm dev
```
Web: http://localhost:5173 | API: http://localhost:3000/api/v1 | Swagger: http://localhost:3000/api/docs
