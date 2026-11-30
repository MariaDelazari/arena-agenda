import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { actionOf, isKnownRoute, moduleOf, sanitize } from "./describeRequest";

describe("describeRequest", () => {
  it("oculta senhas e tokens em qualquer nível", () => {
    const result = sanitize({ email: "a@b.com", password: "x", nested: { newPassword: "y", token: "z", name: "Ana" } });
    assert.deepEqual(result, { email: "a@b.com", password: "[OCULTO]", nested: { newPassword: "[OCULTO]", token: "[OCULTO]", name: "Ana" } });
  });

  it("reconhece só as rotas que existem na API", () => {
    assert.equal(isKnownRoute("/bookings/1"), true);
    assert.equal(isKnownRoute("/graphql"), false);
    assert.equal(isKnownRoute("/"), false);
  });

  it("traduz o módulo pela rota", () => {
    assert.equal(moduleOf("/bookings/123/cancel"), "agendamentos");
    assert.equal(moduleOf("/graphql"), "graphql");
  });

  it("identifica a ação pela rota e pelo método", () => {
    assert.equal(actionOf("POST", "/auth/login"), "entrar");
    assert.equal(actionOf("PATCH", "/bookings/1/cancel"), "cancelar");
    assert.equal(actionOf("PUT", "/gyms/1"), "editar");
    assert.equal(actionOf("DELETE", "/sponsors/1"), "excluir");
  });
});
