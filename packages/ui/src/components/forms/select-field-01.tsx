import {
  Field,
  FieldError,
  FieldLabel,
} from "@stack2027/ui/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@stack2027/ui/components/ui/native-select";
import type { ChangeEvent, ComponentProps } from "react";
import { useCallback, useId } from "react";

interface SelectField01Props<TValue extends string>
  extends Omit<
    ComponentProps<typeof NativeSelect>,
    "aria-describedby" | "aria-invalid" | "id" | "onChange" | "value"
  > {
  errors?: Array<{ message?: string } | undefined>;
  id: string;
  isInvalid: boolean;
  label: string;
  onValueChange: (value: TValue) => void;
  options: Array<{ label: string; value: TValue }>;
  value: TValue;
}

function SelectField01<TValue extends string>({
  errors,
  id,
  isInvalid,
  label,
  onValueChange,
  options,
  value,
  ...selectProps
}: SelectField01Props<TValue>) {
  const errorId = `${useId()}-error`;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const option = options.find(
        ({ value: optionValue }) => optionValue === event.currentTarget.value
      );
      if (option) {
        onValueChange(option.value);
      }
    },
    [onValueChange, options]
  );

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect
        {...selectProps}
        aria-describedby={isInvalid ? errorId : undefined}
        aria-invalid={isInvalid}
        id={id}
        onChange={handleChange}
        value={value}
      >
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {isInvalid ? <FieldError errors={errors} id={errorId} /> : null}
    </Field>
  );
}

export { SelectField01 };
