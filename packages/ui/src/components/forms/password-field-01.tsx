import { FormField01 } from "@stack2027/ui/components/forms/form-field-01";
import type { ComponentProps } from "react";

type PasswordField01Props = Omit<ComponentProps<typeof FormField01>, "type">;

function PasswordField01(props: PasswordField01Props) {
  return <FormField01 {...props} type="password" />;
}

export { PasswordField01 };
