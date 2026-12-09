import { Button } from "@stack2027/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@stack2027/ui/components/ui/card";
import { FieldGroup } from "@stack2027/ui/components/ui/field";
import type { ReactNode, SubmitEventHandler } from "react";
import { useId } from "react";

interface AuthForm01Props {
  children: ReactNode;
  description: string;
  error: string | null;
  footer: ReactNode;
  isSubmitting: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  submitLabel: string;
  submittingLabel: string;
  title: string;
}

function AuthForm01({
  children,
  description,
  error,
  footer,
  isSubmitting,
  onSubmit,
  submitLabel,
  submittingLabel,
  title,
}: AuthForm01Props) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12"
    >
      <Card className="w-full">
        <CardHeader>
          <h1 className="text-xl font-semibold" id={titleId}>
            {title}
          </h1>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form method="post" onSubmit={onSubmit}>
            <FieldGroup>
              {children}
              {error ? (
                <p className="text-destructive text-sm" role="alert">
                  {error}
                </p>
              ) : null}
              <Button className="w-full" disabled={isSubmitting} type="submit">
                {isSubmitting ? (
                  <span>{submittingLabel}</span>
                ) : (
                  <span>{submitLabel}</span>
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="text-muted-foreground text-sm">
          {footer}
        </CardFooter>
      </Card>
    </section>
  );
}

export { AuthForm01 };
