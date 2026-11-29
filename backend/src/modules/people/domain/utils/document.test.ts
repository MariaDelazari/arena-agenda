import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PersonKind } from "../enums/PersonKind";
import { isValidDocument, onlyDigits } from "./document";

describe("document", () => {
  it("valida CPF pelo dígito verificador", () => {
    assert.equal(isValidDocument(PersonKind.FISICA, "52998224725"), true);
    assert.equal(isValidDocument(PersonKind.FISICA, "52998224724"), false);
    assert.equal(isValidDocument(PersonKind.FISICA, "11111111111"), false);
  });

  it("valida CNPJ pelo dígito verificador", () => {
    assert.equal(isValidDocument(PersonKind.JURIDICA, "11222333000181"), true);
    assert.equal(isValidDocument(PersonKind.JURIDICA, "11222333000180"), false);
  });

  it("remove a máscara do documento", () => {
    assert.equal(onlyDigits("529.982.247-25"), "52998224725");
  });
});
