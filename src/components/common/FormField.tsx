// Label + input + (optional) help text or red error, used in every Captain form
interface FormFieldProps {
  label: string;
  help?: string;
  error?: string;
  children: React.ReactNode;
}

export function FormField({ label, help, error, children }: FormFieldProps) {
  return (
    <label className="block space-y-1">
      <span className="text-[12px] font-medium text-theme-text-primary">{label}</span>
      {children}
      {error ? <span className="block text-[11px] text-rose-500">{error}</span> : help && <span className="block text-[11px] text-theme-text-muted">{help}</span>}
    </label>
  );
}
