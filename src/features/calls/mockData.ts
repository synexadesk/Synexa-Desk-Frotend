// Demo call log (WhatsApp calling). Contacts match Contacts demo data.
export interface Call {
  id: string;
  contactId: string;
  contactName: string;
  direction: "incoming" | "outgoing";
  status: "answered" | "missed";
  durationSec: number;
  agent: string;
  transcript?: string;
  createdAt: string;
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

export const MOCK_CALLS: Call[] = [
  { id: "call-1", contactId: "cust-ahmed", contactName: "Ahmed Khan", direction: "incoming", status: "answered", durationSec: 184, agent: "Alex Mercer", createdAt: ago(25),
    transcript: "Ahmed: Hi, I'm calling about order 4821.\nAlex: It shipped with TCS yesterday, tracking TCS-8829104.\nAhmed: Great, thanks!" },
  { id: "call-2", contactId: "cust-ali", contactName: "Ali Raza", direction: "incoming", status: "missed", durationSec: 0, agent: "", createdAt: ago(48) },
  { id: "call-3", contactId: "cust-sara", contactName: "Sara Ahmed", direction: "outgoing", status: "answered", durationSec: 96, agent: "Ali Hassan", createdAt: ago(3 * 60),
    transcript: "Ali: Hi Sara, the reverse pickup is booked for tomorrow.\nSara: Okay, I'll keep the jacket ready." },
  { id: "call-4", contactId: "cust-fatima", contactName: "Fatima Noor", direction: "incoming", status: "answered", durationSec: 412, agent: "Sara Iqbal", createdAt: ago(26 * 60) },
  { id: "call-5", contactId: "cust-zoya", contactName: "Zoya Malik", direction: "outgoing", status: "missed", durationSec: 0, agent: "Sara Iqbal", createdAt: ago(30 * 60) },
];
