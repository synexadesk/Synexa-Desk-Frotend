import { SettingsPage, TemplateList } from "@/features/settings/components";

export default function TemplatesPage() {
  return (
    <SettingsPage title="Templates" description="WhatsApp message templates. Meta must approve each one before you use it to start or reopen a chat after 24 hours.">
      <TemplateList />
    </SettingsPage>
  );
}
