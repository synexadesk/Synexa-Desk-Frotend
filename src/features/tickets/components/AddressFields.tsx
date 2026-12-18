"use client";

import { Input } from "@/components/ui/input";
import { FormField } from "@/components/common/FormField";

export interface AddressForm {
  first_name: string;
  last_name: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  zip: string;
  country_code: string;
  phone: string;
}

export const EMPTY_ADDRESS: AddressForm = { first_name: "", last_name: "", address1: "", address2: "", city: "", province: "", zip: "", country_code: "", phone: "" };

/** Enough to save: an address line, a city and a 2 letter country */
export const isAddressComplete = (form: AddressForm) => !!form.address1.trim() && !!form.city.trim() && form.country_code.trim().length === 2;

// The shipping address fields (used by "change address" on an order and by the macro that does it)
export function AddressFields({ form, onChange }: { form: AddressForm; onChange: (form: AddressForm) => void }) {
  const set = (key: keyof AddressForm) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...form, [key]: e.target.value });
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <FormField label="First name">
        <Input value={form.first_name} onChange={set("first_name")} className="w-full" />
      </FormField>
      <FormField label="Last name">
        <Input value={form.last_name} onChange={set("last_name")} className="w-full" />
      </FormField>
      <div className="col-span-2">
        <FormField label="Address">
          <Input value={form.address1} onChange={set("address1")} className="w-full" />
        </FormField>
      </div>
      <div className="col-span-2">
        <FormField label="Apartment, suite (optional)">
          <Input value={form.address2} onChange={set("address2")} className="w-full" />
        </FormField>
      </div>
      <FormField label="City">
        <Input value={form.city} onChange={set("city")} className="w-full" />
      </FormField>
      <FormField label="State / province code (e.g. PB)">
        <Input value={form.province} onChange={set("province")} maxLength={6} className="w-full uppercase" />
      </FormField>
      <FormField label="Postal code">
        <Input value={form.zip} onChange={set("zip")} className="w-full" />
      </FormField>
      <FormField label="Country (2 letters, e.g. PK)">
        <Input value={form.country_code} onChange={set("country_code")} maxLength={2} className="w-full uppercase" />
      </FormField>
      <div className="col-span-2">
        <FormField label="Phone">
          <Input value={form.phone} onChange={set("phone")} className="w-full" />
        </FormField>
      </div>
    </div>
  );
}
