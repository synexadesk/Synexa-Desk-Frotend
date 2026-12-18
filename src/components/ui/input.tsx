import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`h-7 px-2.5 rounded-lg bg-theme-card text-[12px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors disabled:opacity-60 ${className}`}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
