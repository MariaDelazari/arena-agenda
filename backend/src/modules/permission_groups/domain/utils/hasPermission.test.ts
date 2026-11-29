import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Permissions } from "../enums/Permissions";
import { canAssignGroup, hasPermission } from "./hasPermission";

const rh = { permissions: [Permissions.FUNCIONARIOS_VISUALIZAR, Permissions.FUNCIONARIOS_CRIAR, Permissions.FUNCIONARIOS_EDITAR] };

describe("hasPermission", () => {
  it("exige todas as permissões pedidas", () => {
    assert.equal(hasPermission(rh, Permissions.FUNCIONARIOS_CRIAR), true);
    assert.equal(hasPermission(rh, Permissions.FUNCIONARIOS_CRIAR, Permissions.DASHBOARD_VISUALIZAR), false);
  });
});

describe("canAssignGroup", () => {
  it("permite atribuir um grupo contido nas próprias permissões", () => {
    assert.equal(canAssignGroup(rh, { permissions: [Permissions.FUNCIONARIOS_VISUALIZAR] }), true);
  });

  it("impede atribuir um grupo com permissões que a pessoa não tem", () => {
    assert.equal(canAssignGroup(rh, { permissions: [Permissions.FUNCIONARIOS_VISUALIZAR, Permissions.GRUPOS_PERMISSAO_GERENCIAR] }), false);
  });

  it("libera qualquer grupo para quem gerencia grupos de permissão", () => {
    const gestor = { permissions: [Permissions.GRUPOS_PERMISSAO_GERENCIAR] };
    assert.equal(canAssignGroup(gestor, { permissions: [Permissions.DASHBOARD_VISUALIZAR, Permissions.CLIENTES_EDITAR] }), true);
  });
});
