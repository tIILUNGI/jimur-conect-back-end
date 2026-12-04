# Adenda v1.2 — Gestão de utilizadores

## Administradores Gerais
Apenas dois perfis podem administrar utilizadores:
- Director
- Secretário Executivo

Ambos podem:
- criar contas individuais;
- editar dados de acesso e associar perfil/cargo/comissão;
- activar e suspender contas;
- iniciar reposição de palavra-passe.

## Segurança das palavras-passe
- Nunca mostrar nem recuperar a palavra-passe actual.
- Guardar apenas hash forte.
- Reposição por fluxo seguro de definição de nova palavra-passe ou credencial temporária de uso único.
- Exigir alteração no primeiro acesso quando for usada credencial temporária.
- Auditar criação, alterações, suspensão, reactivação e reposição.

## Limites
Secretários de comissão, vice-secretários e membros não podem criar utilizadores nem administrar contas. A gestão de contas não concede acesso automático a todos os dados; permissões dos módulos são independentes.
