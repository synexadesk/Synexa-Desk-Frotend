import { OrderToggleRow } from "./OrderToggleRow";

interface Props {
  paid: boolean;
  onPaid: (paid: boolean) => void;
  invoice: boolean;
  onInvoice: (invoice: boolean) => void;
  message: string;
  onMessage: (message: string) => void;
  paidText: string; // what "Paid" means here, e.g. "a free replacement"
}

// The same three questions for a duplicate and a new order: paid or payment pending, email the invoice, a message
export function OrderPaymentFields({ paid, onPaid, invoice, onInvoice, message, onMessage, paidText }: Props) {
  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Payment" className="grid grid-cols-2 gap-2">
        {[
          { value: true, title: "Paid", text: paidText },
          { value: false, title: "Payment pending", text: "The customer pays later" },
        ].map((option) => (
          <button
            key={option.title}
            type="button"
            role="radio"
            aria-checked={paid === option.value}
            onClick={() => onPaid(option.value)}
            className={`text-left p-2 rounded-lg border cursor-pointer ${paid === option.value ? "border-zinc-900 dark:border-zinc-100 bg-theme-selected" : "border-theme-border-rim hover:bg-theme-subtle"}`}
          >
            <p className="text-[12px] font-medium text-theme-text-primary">{option.title}</p>
            <p className="text-[11px] text-theme-text-muted">{option.text}</p>
          </button>
        ))}
      </div>
      <OrderToggleRow label="Email the invoice to the customer" help="With a payment link when payment is pending" checked={invoice} onChange={onInvoice} />
      {invoice && (
        <textarea
          value={message}
          onChange={(e) => onMessage(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="A message for the customer (optional)"
          aria-label="Message for the customer"
          className="w-full p-2 rounded-lg bg-theme-card text-[12px] text-theme-text-primary border border-theme-border-rim focus:outline-none resize-none"
        />
      )}
    </div>
  );
}
