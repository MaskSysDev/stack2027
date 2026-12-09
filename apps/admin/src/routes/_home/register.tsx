import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  signUpInputSchema,
  signUpPayloadSchema,
} from "@stack2027/contracts/auth";
import { AuthForm01 } from "@stack2027/ui/components/forms/auth-form-01";
import { FormField01 } from "@stack2027/ui/components/forms/form-field-01";
import { PasswordField01 } from "@stack2027/ui/components/forms/password-field-01";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import type { SubmitEvent } from "react";
import { useCallback, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { redirectSearchSchema } from "@/lib/redirect";

export const Route = createFileRoute("/_home/register")({
  validateSearch: redirectSearchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.session && !context.session.user.banned) {
      throw redirect({ href: search.redirect });
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const search = Route.useSearch();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm({
    defaultValues: {
      confirmPassword: "",
      email: "",
      name: "",
      password: "",
    },
    validationLogic: revalidateLogic({ mode: "change" }),
    validators: {
      onDynamic: signUpInputSchema,
    },
    onSubmit: async ({ value }) => {
      setSubmitError(null);

      try {
        const { confirmPassword: _confirmPassword, ...payload } =
          signUpInputSchema.parse(value);
        const { error } = await authClient.signUp.email({
          ...signUpPayloadSchema.parse(payload),
          callbackURL: new URL(
            search.redirect,
            window.location.origin
          ).toString(),
        });

        if (error) {
          setSubmitError(
            "Não foi possível criar a conta. Verifique os dados ou tente entrar."
          );
          return;
        }

        window.location.assign(search.redirect);
      } catch {
        setSubmitError("Não foi possível criar a conta. Tente novamente.");
      }
    },
  });
  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      event.stopPropagation();
      await form.handleSubmit();
    },
    [form]
  );

  return (
    <AuthForm01
      description="Preencha seus dados para acessar o AdminSys."
      error={submitError}
      footer={
        <>
          Já tem uma conta?{" "}
          <Link
            className="text-primary underline underline-offset-4"
            search={{ redirect: search.redirect }}
            to="/login"
          >
            Entrar
          </Link>
        </>
      }
      isSubmitting={form.state.isSubmitting}
      onSubmit={handleSubmit}
      submitLabel="Criar conta"
      submittingLabel="Criando conta..."
      title="Criar conta"
    >
      <form.Field name="name">
        {(field) => (
          <FormField01
            autoComplete="name"
            errors={field.state.meta.errors.map((error) => ({
              message: error?.message,
            }))}
            id={field.name}
            isInvalid={field.state.meta.isTouched && !field.state.meta.isValid}
            label="Nome"
            maxLength={120}
            name={field.name}
            onBlur={field.handleBlur}
            onValueChange={field.handleChange}
            required
            value={field.state.value}
          />
        )}
      </form.Field>

      <form.Field name="email">
        {(field) => (
          <FormField01
            autoCapitalize="none"
            autoComplete="email"
            errors={field.state.meta.errors.map((error) => ({
              message: error?.message,
            }))}
            id={field.name}
            isInvalid={field.state.meta.isTouched && !field.state.meta.isValid}
            label="E-mail"
            name={field.name}
            onBlur={field.handleBlur}
            onValueChange={field.handleChange}
            required
            type="email"
            value={field.state.value}
          />
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <PasswordField01
            autoComplete="new-password"
            errors={field.state.meta.errors.map((error) => ({
              message: error?.message,
            }))}
            id={field.name}
            isInvalid={field.state.meta.isTouched && !field.state.meta.isValid}
            label="Senha"
            maxLength={MAX_PASSWORD_LENGTH}
            minLength={MIN_PASSWORD_LENGTH}
            name={field.name}
            onBlur={field.handleBlur}
            onValueChange={field.handleChange}
            required
            value={field.state.value}
          />
        )}
      </form.Field>

      <form.Field name="confirmPassword">
        {(field) => (
          <PasswordField01
            autoComplete="new-password"
            errors={field.state.meta.errors.map((error) => ({
              message: error?.message,
            }))}
            id={field.name}
            isInvalid={field.state.meta.isTouched && !field.state.meta.isValid}
            label="Confirmar senha"
            maxLength={MAX_PASSWORD_LENGTH}
            name={field.name}
            onBlur={field.handleBlur}
            onValueChange={field.handleChange}
            required
            value={field.state.value}
          />
        )}
      </form.Field>
    </AuthForm01>
  );
}
