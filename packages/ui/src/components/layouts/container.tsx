import { cn } from "@stack2027/ui/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type { HTMLAttributes } from "react";

const containerVariants = cva("p-4", {
  defaultVariants: { center: true, size: "xl" },
  variants: {
    center: { true: "mx-auto" },
    size: {
      "2xl": "container max-w-screen-2xl",
      full: "w-full p-0",
      lg: "container max-w-5xl",
      md: "container max-w-3xl",
      sm: "container max-w-screen-sm",
      xl: "container max-w-7xl",
    },
  },
});

interface ContainerProps extends VariantProps<typeof containerVariants> {
  center?: boolean | null;
  size?: "2xl" | "full" | "lg" | "md" | "sm" | "xl" | null;
}

/** Container compartilhado para padronizar largura das seções de layout. */
export function Container({
  center,
  className,
  size,
  ...props
}: ContainerProps & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(containerVariants({ center, size }), className)}
      {...props}
    />
  );
}
