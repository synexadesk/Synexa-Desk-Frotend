import {
  CommentsHeader,
  AdminOnly,
  PageSection,
  RoutingRulesTable,
  AiSettingsPanel,
  AuditLogPanel,
  ModerationPanel,
  MetaSetupNotes,
} from "@/features/comment-review/components";

export default function RulesPage() {
  return (
    <div className="h-full flex flex-col">
      <CommentsHeader
        title="Rules"
        description="Admin only. Decide what the AI does for each kind of comment."
      />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-5 space-y-8">
          <AdminOnly>
            <PageSection
              title="Routing rules"
              subtitle="Turn a rule on/off, set its confidence threshold, edit or delete it. Below the threshold the AI stays silent and a human takes over."
            >
              <RoutingRulesTable canEdit />
            </PageSection>

            <PageSection title="Moderation" subtitle="Shadow mode, automatic deletion and the topics the AI tags comments with.">
              <ModerationPanel canEdit />
            </PageSection>

            <PageSection title="AI settings" subtitle="Global minimum confidence, blocked topics and reply tone.">
              <AiSettingsPanel canEdit />
            </PageSection>

            <PageSection title="Meta app setup" subtitle="Turn these on in your Facebook developer app so comments reach OmniDesk.">
              <MetaSetupNotes />
            </PageSection>

            <PageSection title="Audit log" subtitle="Who changed what and when.">
              <AuditLogPanel />
            </PageSection>
          </AdminOnly>
        </div>
      </div>
    </div>
  );
}
