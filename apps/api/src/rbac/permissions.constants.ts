export const PERMISSIONS = {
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

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_CODES = {
  DIRECTOR: 'DIRECTOR',
  SECRETARIO_EXECUTIVO: 'SECRETARIO_EXECUTIVO',
  VICE_DIRECTOR: 'VICE_DIRECTOR',
  TESOUREIRO: 'TESOUREIRO',
  SECRETARIO_COMISSAO: 'SECRETARIO_COMISSAO',
  VICE_SECRETARIO: 'VICE_SECRETARIO',
  COLABORADOR: 'COLABORADOR',
  CONSELHEIRO: 'CONSELHEIRO',
} as const;
