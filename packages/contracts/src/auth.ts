import { z } from "zod";

/** Limites espelhados em `emailAndPassword` do Better Auth (`packages/auth`). */
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Informe um e-mail válido."));

export const signInInputSchema = z.object({
  email: emailSchema,
  // Não reaplica a política de tamanho no login: a mensagem deve continuar
  // genérica para não revelar se o e-mail existe.
  password: z.string().min(1, "Informe a senha."),
});

/** Payload aceito pelo `authClient.signUp.email` (sem o campo de confirmação). */
export const signUpPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  email: emailSchema,
  password: z
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `A senha deve ter ao menos ${MIN_PASSWORD_LENGTH} caracteres.`
    )
    .max(
      MAX_PASSWORD_LENGTH,
      `A senha deve ter no máximo ${MAX_PASSWORD_LENGTH} caracteres.`
    ),
});

/**
 * Contrato do formulário de cadastro. `confirmPassword` existe apenas na UI:
 * remova-o antes de chamar o Better Auth com `signUpPayloadSchema`.
 */
export const signUpInputSchema = signUpPayloadSchema
  .extend({
    confirmPassword: z.string().min(1, "Confirme a senha."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "As senhas não conferem.",
    path: ["confirmPassword"],
  });

export type SignInInput = z.infer<typeof signInInputSchema>;
export type SignUpPayload = z.infer<typeof signUpPayloadSchema>;
export type SignUpInput = z.infer<typeof signUpInputSchema>;
