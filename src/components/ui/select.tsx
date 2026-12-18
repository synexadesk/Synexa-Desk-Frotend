import * as React from "react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={`h-7 pl-2 pr-6 rounded-lg bg-theme-card text-[12px] text-theme-text-primary border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";
