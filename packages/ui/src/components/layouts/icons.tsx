import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Ícones de marca do stack, em SVG simples sem assets externos. */
function ReactIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
      {...props}
    >
      <circle cx="12" cy="12" fill="currentColor" r="2" stroke="none" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </svg>
  );
}

function TanstackIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="M3 6h18" />
      <path d="M12 6v14" />
    </svg>
  );
}

function TypeScriptIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" {...props}>
      <rect
        fill="currentColor"
        height="20"
        opacity="0.15"
        rx="4"
        width="20"
        x="2"
        y="2"
      />
      <text
        fill="currentColor"
        fontFamily="monospace"
        fontSize="11"
        fontWeight="700"
        textAnchor="middle"
        x="12"
        y="16"
      >
        TS
      </text>
    </svg>
  );
}

function TailwindIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="M2 10c1.5-3 3-3 4.5 0s3 3 4.5 0 3-3 4.5 0 3 3 4.5 0" />
      <path d="M2 16c1.5-3 3-3 4.5 0s3 3 4.5 0 3-3 4.5 0 3 3 4.5 0" />
    </svg>
  );
}

function ShadcnIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      {...props}
    >
      <rect height="12" rx="3" width="12" x="3" y="3" />
      <rect height="12" rx="3" width="12" x="9" y="9" />
    </svg>
  );
}

function ViteIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" {...props}>
      <path
        d="M2 4l10 16L22 4h-4L12 14 6 4z"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  );
}

/** Conjunto de ícones de marca usados nas seções de apresentação. */
export const Icons = {
  react: ReactIcon,
  shadcn: ShadcnIcon,
  tanstack: TanstackIcon,
  tailwind: TailwindIcon,
  typescript: TypeScriptIcon,
  vite: ViteIcon,
} as const;
