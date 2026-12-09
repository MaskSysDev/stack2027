import {
  Field,
  FieldError,
  FieldLabel,
} from "@stack2027/ui/components/ui/field";
import { Input } from "@stack2027/ui/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@stack2027/ui/components/ui/input-group";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import type { ChangeEvent, ComponentProps } from "react";
import { useCallback, useId, useState } from "react";

interface FormField01Props
  extends Omit<
    ComponentProps<typeof Input>,
    "aria-describedby" | "aria-invalid" | "id" | "onChange" | "value"
  > {
  errors?: Array<{ message?: string } | undefined>;
  id: string;
  isInvalid: boolean;
  label: string;
  onValueChange: (value: string) => void;
  value: string;
}

function FormField01({
  errors,
  id,
  isInvalid,
  label,
  onValueChange,
  type = "text",
  value,
  ...inputProps
}: FormField01Props) {
  const errorId = `${useId()}-error`;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onValueChange(event.currentTarget.value),
    [onValueChange]
  );

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {type === "password" ? (
        <PasswordInput01
          {...inputProps}
          aria-describedby={isInvalid ? errorId : undefined}
          aria-invalid={isInvalid}
          id={id}
          onValueChange={onValueChange}
          value={value}
        />
      ) : (
        <Input
          {...inputProps}
          aria-describedby={isInvalid ? errorId : undefined}
          aria-invalid={isInvalid}
          id={id}
          onChange={handleChange}
          type={type}
          value={value}
        />
      )}
      {isInvalid ? <FieldError errors={errors} id={errorId} /> : null}
    </Field>
  );
}

type PasswordInput01Props = Omit<
  ComponentProps<typeof InputGroupInput>,
  "onChange" | "type" | "value"
> & {
  onValueChange: (value: string) => void;
  value: string;
};

function PasswordInput01({
  onValueChange,
  value,
  ...inputProps
}: PasswordInput01Props) {
  const [isVisible, setIsVisible] = useState(false);
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      onValueChange(event.currentTarget.value),
    [onValueChange]
  );
  const handleToggle = useCallback(
    () => setIsVisible((current) => !current),
    []
  );

  return (
    <InputGroup>
      <InputGroupInput
        {...inputProps}
        onChange={handleChange}
        type={isVisible ? "text" : "password"}
        value={value}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          aria-label={isVisible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={isVisible}
          onClick={handleToggle}
          size="icon-sm"
          type="button"
        >
          {isVisible ? (
            <EyeOffIcon aria-hidden="true" />
          ) : (
            <EyeIcon aria-hidden="true" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

export { FormField01 };
