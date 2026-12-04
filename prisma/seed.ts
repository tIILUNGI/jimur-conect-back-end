import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const PERMISSIONS = {
  USERS_MANAGE: 'users.manage',
  USERS_VIEW: 'users.view',
  AUDIT_VIEW: 'audit.view',
  MEMBERS_VIEW: 'members.view',
  MEMBERS_MANAGE: 'members.manage',
  ORGANIZATION_VIEW: 'organization.view',
  ORGANIZATION_MANAGE: 'organization.manage',
  ACTIVITIES_VIEW: 'activities.view',
  ACTIVITIES_MANAGE: 'activities.manage',
  ACTIVITIES_REVIEW: 'activities.review',
  SECRETARIAT_VIEW: 'secretariat.view',
  SECRETARIAT_MANAGE: 'secretariat.manage',
  FINANCE_VIEW: 'finance.view',
  FINANCE_MANAGE: 'finance.manage',
  ASSETS_VIEW: 'assets.view',
  ASSETS_MANAGE: 'assets.manage',
  REPORTS_VIEW: 'reports.view',
  REPORTS_MANAGE: 'reports.manage',
  STATISTICS_VIEW: 'statistics.view',
  STATISTICS_MANAGE: 'statistics.manage',
  NOTIFICATIONS_VIEW: 'notifications.view',
} as const;

const ROLE_CODES = {
  DIRECTOR: 'DIRECTOR',
  SECRETARIO_EXECUTIVO: 'SECRETARIO_EXECUTIVO',
  VICE_DIRECTOR: 'VICE_DIRECTOR',
  TESOUREIRO: 'TESOUREIRO',
  SECRETARIO_COMISSAO: 'SECRETARIO_COMISSAO',
  VICE_SECRETARIO: 'VICE_SECRETARIO',
  COLABORADOR: 'COLABORADOR',
  CONSELHEIRO: 'CONSELHEIRO',
} as const;

const ALL_PERMS = Object.values(PERMISSIONS);

const ROLE_DEFS: Array<{ code: string; name: string; description: string; perms: string[] }> = [
  {
    code: ROLE_CODES.DIRECTOR,
    name: 'Director',
    description: 'Administrador Geral de contas (Adenda v1.2). Governação, organização, supervisão de actividades e relatórios. Sem acesso operacional ao Secretariado Executivo e Tesouraria.',
    perms: [
      PERMISSIONS.USERS_MANAGE, PERMISSIONS.USERS_VIEW, PERMISSIONS.AUDIT_VIEW,
      PERMISSIONS.MEMBERS_VIEW,
      PERMISSIONS.ORGANIZATION_VIEW, PERMISSIONS.ORGANIZATION_MANAGE,
      PERMISSIONS.ACTIVITIES_VIEW, PERMISSIONS.ACTIVITIES_REVIEW,
      PERMISSIONS.SECRETARIAT_VIEW,
      PERMISSIONS.FINANCE_VIEW,
      PERMISSIONS.ASSETS_VIEW,
      PERMISSIONS.REPORTS_VIEW, PERMISSIONS.STATISTICS_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  {
    code: ROLE_CODES.SECRETARIO_EXECUTIVO,
    name: 'Secretário Executivo',
    description: 'Administrador Geral de contas (Adenda v1.2). Secretariado, membros, organização, programas/actividades e relatórios. Sem acesso operacional à Tesouraria/Património.',
    perms: [
      PERMISSIONS.USERS_MANAGE, PERMISSIONS.USERS_VIEW, PERMISSIONS.AUDIT_VIEW,
      PERMISSIONS.MEMBERS_VIEW, PERMISSIONS.MEMBERS_MANAGE,
      PERMISSIONS.ORGANIZATION_VIEW, PERMISSIONS.ORGANIZATION_MANAGE,
      PERMISSIONS.ACTIVITIES_VIEW, PERMISSIONS.ACTIVITIES_MANAGE, PERMISSIONS.ACTIVITIES_REVIEW,
      PERMISSIONS.SECRETARIAT_VIEW, PERMISSIONS.SECRETARIAT_MANAGE,
      PERMISSIONS.REPORTS_VIEW, PERMISSIONS.REPORTS_MANAGE,
      PERMISSIONS.STATISTICS_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  {
    code: ROLE_CODES.VICE_DIRECTOR,
    name: 'Vice-Director',
    description: 'Acompanhamento institucional e supervis?o das secretarias e classes. Substitui o Director em caso de impedimento ou vaga. Sem gest?o de contas ou edi??o directa de registos operacionais.',
    perms: [
      PERMISSIONS.MEMBERS_VIEW,
      PERMISSIONS.ORGANIZATION_VIEW,
      PERMISSIONS.ACTIVITIES_VIEW,
      PERMISSIONS.SECRETARIAT_VIEW,
      PERMISSIONS.REPORTS_VIEW,
      PERMISSIONS.STATISTICS_VIEW,
      PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  {
    code: ROLE_CODES.TESOUREIRO,
    name: 'Tesoureiro(a)',
    description: 'Gest?o financeira e patrimonial: receitas, despesas, quotas, or?amento, campanhas, fundos e presta??o de contas. Sem gest?o de contas ou secretariado executivo.',
    perms: [
      PERMISSIONS.ACTIVITIES_VIEW,
      PERMISSIONS.FINANCE_VIEW, PERMISSIONS.FINANCE_MANAGE,
      PERMISSIONS.ASSETS_VIEW, PERMISSIONS.ASSETS_MANAGE,
      PERMISSIONS.REPORTS_VIEW, PERMISSIONS.STATISTICS_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  {
    code: ROLE_CODES.SECRETARIO_COMISSAO,
    name: 'Secretário de Comissão',
    description: 'Gestão das actividades e relatórios da sua comissão (acesso limitado à comissão atribuída).',
    perms: [
      PERMISSIONS.ACTIVITIES_VIEW, PERMISSIONS.ACTIVITIES_MANAGE,
      PERMISSIONS.REPORTS_VIEW, PERMISSIONS.MEMBERS_VIEW, PERMISSIONS.ORGANIZATION_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  {
    code: ROLE_CODES.VICE_SECRETARIO,
    name: 'Vice-Secretário',
    description: 'Apoio à comissão atribuída, com acesso limitado à sua comissão.',
    perms: [
      PERMISSIONS.ACTIVITIES_VIEW, PERMISSIONS.ACTIVITIES_MANAGE,
      PERMISSIONS.REPORTS_VIEW, PERMISSIONS.ORGANIZATION_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW,
    ],
  },
  {
    code: ROLE_CODES.COLABORADOR,
    name: 'Colaborador',
    description: 'Acesso limitado às actividades atribuídas.',
    perms: [PERMISSIONS.ACTIVITIES_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW],
  },
  {
    code: ROLE_CODES.CONSELHEIRO,
    name: 'Conselheiro',
    description: 'Consulta de informações autorizadas.',
    perms: [PERMISSIONS.MEMBERS_VIEW, PERMISSIONS.ACTIVITIES_VIEW, PERMISSIONS.REPORTS_VIEW, PERMISSIONS.STATISTICS_VIEW, PERMISSIONS.NOTIFICATIONS_VIEW],
  },
];

async function main() {
  // permissions
  for (const code of ALL_PERMS) {
    const [module] = code.split('.');
    await prisma.permission.upsert({
      where: { code },
      create: { code, module, description: code },
      update: { module },
    });
  }
  const permRows = await prisma.permission.findMany({ where: { code: { in: ALL_PERMS } } });
  const permByCode = new Map(permRows.map((p) => [p.code, p]));

  for (const def of ROLE_DEFS) {
    await prisma.role.upsert({
      where: { code: def.code },
      create: { code: def.code, name: def.name, description: def.description, isSystem: true },
      update: { name: def.name, description: def.description, isSystem: true },
    });
    const role = await prisma.role.findUniqueOrThrow({ where: { code: def.code } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: def.perms.map((c) => ({ roleId: role.id, permissionId: permByCode.get(c)!.id })),
      skipDuplicates: true,
    });
  }

  // Estrutura institucional de referência (secretarias e comissões).
  const INSTITUTIONAL_COMMITTEES = [
    'Evangelismo',
    'Comunicação',
    'Fraternidade e Ecumenismo',
    'Cultura',
    'Recreação e Desporto',
    'Assuntos Sociais e Comunitários',
    'Coordenação de Adolescentes',
    'Coordenação de Estudos e Projectos',
  ];
  for (const name of INSTITUTIONAL_COMMITTEES) {
    await prisma.committee.upsert({ where: { name }, create: { name }, update: { isActive: true } });
  }

  async function bootstrapUser(envPrefix: string, roleCode: string, defaultName: string) {
    const email = process.env[`${envPrefix}_EMAIL`];
    const pass = process.env[`${envPrefix}_PASSWORD`];
    const name = process.env[`${envPrefix}_NAME`] || defaultName;
    if (!email || !pass) return;
    const normalized = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    if (existing) return console.log(`[SEED] Utilizador já existe: ${normalized}`);
    const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
    const hash = await argon2.hash(pass, { type: argon2.argon2id });
    await prisma.user.create({
      data: {
        fullName: name, email: normalized, passwordHash: hash,
        status: 'PENDING_PASSWORD_CHANGE', mustChangePassword: true,
        roles: { create: [{ roleId: role.id }] },
      },
    });
    console.log(`[SEED] Criado ${roleCode}: ${normalized}`);
  }

  await bootstrapUser('ADMIN_BOOTSTRAP_DIRECTOR', ROLE_CODES.DIRECTOR, 'Director JIMUR');
  await bootstrapUser('ADMIN_BOOTSTRAP_SECRETARIO', ROLE_CODES.SECRETARIO_EXECUTIVO, 'Ebenezer Cangondo');
  console.log('[SEED] Concluído.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
