import { Input } from "@/components/ui/input";
import { FormField } from "@/components/common/FormField";

interface ServerValues {
  address: string;
  port: string;
  login: string;
  password: string;
}

interface ServerFieldsProps {
  values: ServerValues;
  errors: Partial<Record<keyof ServerValues, string>>;
  onChange: (changes: Partial<ServerValues>) => void;
  addressPlaceholder: string;
}

// Address, port, login and password: the fields IMAP and SMTP both have
export function ServerFields({
  values,
  errors,
  onChange,
  addressPlaceholder,
}: ServerFieldsProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_140px] gap-3">
        <FormField label="Address" error={errors.address}>
          <Input
            value={values.address}
            onChange={(e) => onChange({ address: e.target.value })}
            placeholder={addressPlaceholder}
            className="h-8 w-full font-mono"
          />
        </FormField>
        <FormField label="Port" error={errors.port}>
          <Input
            value={values.port}
            onChange={(e) =>
              onChange({ port: e.target.value.replace(/\D/g, "") })
            }
            placeholder="993"
            inputMode="numeric"
            className="h-8 w-full font-mono"
          />
        </FormField>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <FormField label="Login" error={errors.login}>
          <Input
            value={values.login}
            onChange={(e) => onChange({ login: e.target.value })}
            placeholder="support@yourstore.com"
            autoComplete="off"
            className="h-8 w-full"
          />
        </FormField>
        <FormField label="Password" error={errors.password}>
          <Input
            type="password"
            value={values.password}
            onChange={(e) => onChange({ password: e.target.value })}
            placeholder="••••••••"
            autoComplete="new-password"
            className="h-8 w-full"
          />
        </FormField>
      </div>
    </div>
  );
}
