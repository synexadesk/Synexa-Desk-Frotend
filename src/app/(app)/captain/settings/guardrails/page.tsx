import { CaptainPage, SettingsTabs, RulesManager } from "@/features/captain/components";

export default function GuardrailsPage() {
  return (
    <CaptainPage title="Settings" width="narrow">
      <SettingsTabs />
      <RulesManager kind="guardrails" />
    </CaptainPage>
  );
}
