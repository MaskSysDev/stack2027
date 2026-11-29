import { useTheme } from "@stack2027/ui/components/providers/theme-provider";
import {
  Button,
  type buttonVariants,
} from "@stack2027/ui/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { Moon, Sun } from "lucide-react";
import { useCallback } from "react";

interface ThemeToggleProps extends VariantProps<typeof buttonVariants> {
  ariaLabel?: string;
  className?: string;
  label?: string;
  showLabel?: boolean;
}

/** Alterna o tema entre claro e escuro usando o ThemeProvider do design system. */
export function ThemeToggle({
  ariaLabel = "Toggle theme",
  className,
  label = "Toggle theme",
  showLabel = false,
  size,
  variant = "outline",
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  const handleToggle = useCallback(() => {
    const isDark =
      theme === "dark" ||
      (theme === "system" &&
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    setTheme(isDark ? "light" : "dark");
  }, [setTheme, theme]);

  const resolvedSize = size ?? (showLabel ? "default" : "icon");

  return (
    <Button
      aria-label={ariaLabel}
      className={className}
      onClick={handleToggle}
      size={resolvedSize}
      type="button"
      variant={variant}
    >
      <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
        <Sun
          aria-hidden="true"
          className="size-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0"
        />
        <Moon
          aria-hidden="true"
          className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100"
        />
      </span>
      {showLabel ? <span>{label}</span> : null}
    </Button>
  );
}
