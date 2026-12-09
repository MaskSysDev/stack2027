import { signInInputSchema } from "@stack2027/contracts/auth";
import { AuthForm01 } from "@stack2027/ui/components/forms/auth-form-01";
import { FormField01 } from "@stack2027/ui/components/forms/form-field-01";
import { PasswordField01 } from "@stack2027/ui/components/forms/password-field-01";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import type { SubmitEvent } from "react";
import { useCallback, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { redirectSearchSchema } from "@/lib/redirect";

export const Route = createFileRoute("/_home/login")({
  validateSearch: redirectSearchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.session && !context.session.user.banned) {
      throw redirect({ href: search.redirect });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validationLogic: revalidateLogic({ mode: "change" }),
    validators: {
      onDynamic: signInInputSchema,
    },
    onSubmit: async ({ value }) => {
      setSubmitError(null);

      try {
        const payload = signInInputSchema.parse(value);
        const { error } = await authClient.signIn.email({
          ...payload,
          callbackURL: new URL(
            search.redirect,
            window.location.origin
          ).toString(),
        });

        if (error) {
          setSubmitError("E-mail ou senha inválidos. Tente novamente.");
          return;
        }

        window.location.assign(search.redirect);
      } catch {
        setSubmitError("Não foi possível entrar. Tente novamente.");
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
      description="Use seu e-mail e sua senha para acessar o AdminSys."
      error={submitError}
      footer={
        <>
          Ainda não tem uma conta?{" "}
          <Link
            className="text-primary underline underline-offset-4"
            search={{ redirect: search.redirect }}
            to="/register"
          >
            Criar conta
          </Link>
        </>
      }
      isSubmitting={form.state.isSubmitting}
      onSubmit={handleSubmit}
      submitLabel="Entrar"
      submittingLabel="Entrando..."
      title="Entrar"
    >
      <form.Field name="email">
        {(field) => (
          <FormField01
            autoCapitalize="none"
            autoComplete="username"
            errors={field.state.meta.errors.map((error) => ({
              message: error?.message,
            }))}
            id={field.name}
            isInvalid={field.state.meta.errors.length > 0}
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
            autoComplete="current-password"
            errors={field.state.meta.errors.map((error) => ({
              message: error?.message,
            }))}
            id={field.name}
            isInvalid={field.state.meta.errors.length > 0}
            label="Senha"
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
