import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

const STYLES: Record<Variant, string> = {
  primary: "bg-accent text-surface hover:bg-accent-hover",
  secondary: "border border-line bg-surface text-ink hover:bg-accent-soft",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`rounded-xl px-5 py-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${STYLES[variant]} ${className}`}
      {...props}
    />
  );
}
