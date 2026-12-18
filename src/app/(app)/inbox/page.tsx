import { redirect } from "next/navigation";

// The inbox is now the Tickets page. Old /inbox links still work.
export default function InboxPage() {
  redirect("/tickets");
}
