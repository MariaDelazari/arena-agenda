import z from "zod";
import { validarRegrasSenha } from "@/modules/users/domain/utils/password";

export const senhaForteSchema = z.string().superRefine((senha, ctx) => {
  for (const message of validarRegrasSenha(senha)) {
    ctx.addIssue({ code: "custom", message });
  }
});
