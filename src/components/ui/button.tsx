import * as React from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-outline";
type Size = "sm" | "md" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: string;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 border border-transparent",
  secondary: "bg-theme-card text-theme-text-primary border border-theme-border-rim hover:bg-theme-subtle",
  ghost: "text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle border border-transparent",
  danger: "bg-rose-600 hover:bg-rose-500 text-white border border-transparent",
  "danger-outline": "text-rose-600 dark:text-rose-400 border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10",
};

const SIZES: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[11.5px] gap-1",
  md: "h-8 px-3 text-[12px] gap-1.5",
  icon: "h-7 w-7 justify-center",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", icon, type = "button", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex items-center rounded-lg font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
        {...props}
      >
        {icon && <span className="material-symbols-outlined text-[15px] leading-none">{icon}</span>}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
